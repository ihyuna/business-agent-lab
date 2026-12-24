// GYMNOTE 기록 찾기 AI (D129, 2026-11-30)
// 트레이너가 쓴 문장을 '찾기 조건'(회원 표시, 기간, 종목 id, 낱말)으로만 바꾼다. 기록은 받지 않고, 결과를 지어내지 않는다.
// 앱은 회원 이름을 검색마다 새로 매긴 '회원1' 같은 표시로 바꿔 보내고, 돌려받은 조건으로 기기 안에서 저장된 기록을 찾는다.
//
// 비밀값: ANTHROPIC_API_KEY 는 Supabase 대시보드 → Edge Functions → Secrets 에만 넣는다. 이 파일과 앱 코드에는 키가 없다.
// 로그인한 트레이너만 쓸 수 있고(Authorization 헤더의 사용자 확인), 하루 DAILY_MAX 번까지 (supabase.sql 의 jimnote_ask_tick).
// 거절(refusal)이 나면 서버 쪽 대체 모델(fallbacks: "default")이 이어서 답한다.
import Anthropic from "npm:@anthropic-ai/sdk";
import { createClient } from "npm:@supabase/supabase-js@2";

const DAILY_MAX = 100;
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const anthropic = new Anthropic(); // ANTHROPIC_API_KEY 를 환경(Secrets)에서 읽는다

const PARTS = ["하체", "가슴", "등", "어깨", "팔", "복근", "전신"];
const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["members", "from", "to", "days", "parts", "last", "exact", "similar", "words", "note"],
  properties: {
    members: { type: "array", items: { type: "string" } },
    from: { type: "string" },
    to: { type: "string" },
    days: { type: "array", items: { type: "string" } },
    parts: { type: "array", items: { type: "string", enum: PARTS } },
    last: { type: "boolean" },
    exact: { type: "array", items: { type: "string" } },
    similar: { type: "array", items: { type: "string" } },
    words: { type: "array", items: { type: "string" } },
    note: { type: "string" },
  },
};

const SYSTEM = `너는 PT 트레이너가 지난 운동 기록을 찾으려고 쓴 한국어 문장을 '찾기 조건'으로 바꾸는 일만 한다.
기록 내용은 받지 않으며, 기록이나 숫자를 지어내지 않는다.

입력(JSON): q = 트레이너가 쓴 문장, members = 문장에 나온 회원 표시(예: 회원1), exercises = 운동 종목 목록(id, name, alias = 다른 이름), today = 오늘 날짜.

출력 규칙:
- members: q에 나온 회원 표시 중 members 목록에 있는 것만.
- from, to: q에 기간이 있으면 YYYY-MM-DD로. today 기준으로 '지난달'은 지난달 1일부터 말일, '이번 주'는 월요일부터 일요일, '최근 2주'는 today를 포함한 14일, '11월'은 그해 11월(today보다 뒤면 작년). 하루면 from과 to가 같다. 기간이 없으면 둘 다 빈 문자열.
- days: q에 날짜가 두 개 이상 따로 나오면(예: '9/15랑 9/22 비교') 그 날들을 YYYY-MM-DD로 모두 넣고 from, to는 빈 문자열. 날짜가 하나뿐이면 days는 빈 배열로 두고 from, to에 넣는다. 연도가 없으면 today보다 뒤가 아닌 가장 가까운 해.
- parts: q가 종목 대신 부위(하체, 가슴, 등, 어깨, 팔, 복근, 전신)로 찾으면 그 부위. 종목 이름이 있으면 빈 배열.
- last: '지난번', '저번', '마지막으로', '가장 최근'처럼 가장 최근 한 번만 묻는 말이 있으면 true, 아니면 false.
- exact: q가 가리키는 종목과 이름이나 다른 이름이 같은 종목의 id.
- similar: 같은 운동을 다른 이름으로 적었을 수 있는 종목의 id (예: 벤치프레스와 바벨 체스트 프레스). 같은 운동인지 확실하지 않으면 exact가 아니라 여기에 넣는다. 움직임이 다른 운동(예: Y 레이즈와 T 레이즈, 레그 컬과 레그 익스텐션)은 넣지 않는다.
- exercises에 없는 id는 절대 쓰지 않는다. 맞는 종목이 없으면 빈 배열.
- words: 회원·기간·날짜·부위·종목을 뺀 나머지 가운데 메모에서 찾을 만한 낱말(예: 무릎, 통증, 발판). '찾아줘', '기록', '보여줘', '비교해줘', '진행한' 같은 말은 넣지 않는다.
- note: 알아들은 내용을 한국어 한 문장으로 짧게 (예: '회원1의 11월 벤치프레스 기록').`;

const isDay = (t: unknown) => typeof t === "string" && /^\d{4}-\d{2}-\d{2}$/.test(t);
// 2026-12-02: 피드백 예시('9/15랑 9/22 비교', '지난달 하체 핵스쿼트', '지난번') 점검으로 days, parts, last 를 더했다

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const json = (b: unknown, status = 200) =>
    new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: { user } } = await sb.auth.getUser();
    if (!user) return json({ ok: false, error: "login" }, 401);
    const { data: n, error: tickErr } = await sb.rpc("jimnote_ask_tick");
    if (tickErr) return json({ ok: false, error: "usage" }, 500);
    if (typeof n === "number" && n > DAILY_MAX) return json({ ok: false, error: "limit" }, 429);

    const body = await req.json();
    const q = String(body.q ?? "").slice(0, 300).trim();
    if (!q) return json({ ok: false, error: "empty" }, 400);
    const members: string[] = (Array.isArray(body.members) ? body.members : [])
      .map(String).filter((x: string) => /^회원\d{1,3}$/.test(x)).slice(0, 50);
    const exercises = (Array.isArray(body.exercises) ? body.exercises : []).slice(0, 800).map((e: any) => ({
      id: String(e.id).slice(0, 40),
      name: String(e.name).slice(0, 60),
      alias: (Array.isArray(e.alias) ? e.alias : []).slice(0, 10).map((a: unknown) => String(a).slice(0, 60)),
    }));
    const today = isDay(body.today) ? body.today : new Date().toISOString().slice(0, 10);

    const msg = await anthropic.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: "user", content: JSON.stringify({ q, members, exercises, today }) }],
    } as any);
    if (msg.stop_reason === "refusal") return json({ ok: false, error: "refused" });
    if (msg.stop_reason === "max_tokens") return json({ ok: false, error: "long" });
    const text = msg.content.filter((b: any) => b.type === "text").map((b: any) => b.text).join("");
    const c = JSON.parse(text);
    const ids = new Set(exercises.map((e: any) => e.id));
    const keep = (a: unknown) => (Array.isArray(a) ? a.map(String).filter((x) => ids.has(x)) : []);
    const exact = keep(c.exact);
    return json({
      ok: true,
      cond: {
        members: (Array.isArray(c.members) ? c.members : []).map(String).filter((m: string) => members.includes(m)),
        from: isDay(c.from) ? c.from : "",
        to: isDay(c.to) ? c.to : "",
        days: (Array.isArray(c.days) ? c.days : []).filter(isDay).slice(0, 8),
        parts: (Array.isArray(c.parts) ? c.parts : []).filter((x: string) => PARTS.includes(x)),
        last: c.last === true,
        exact,
        similar: keep(c.similar).filter((x) => !exact.includes(x)),
        words: (Array.isArray(c.words) ? c.words : []).map(String).slice(0, 8),
        note: String(c.note ?? "").slice(0, 200),
      },
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return json({ ok: false, error: "busy" }, 429);
    if (e instanceof Anthropic.APIError) return json({ ok: false, error: "api", status: e.status }, 502);
    if (e instanceof SyntaxError) return json({ ok: false, error: "parse" }, 502);
    return json({ ok: false, error: "server" }, 500);
  }
});
