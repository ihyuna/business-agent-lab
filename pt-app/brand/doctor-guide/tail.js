const KB_SPR={};
function kbFrame(s){let r='';s.split('/').forEach((row,y)=>{const t=row.replace(/(\d+)(.)/g,(m,n,c)=>c.repeat(+n));let x=0;
  while(x<t.length){const c=t[x];let e=x+1;while(e<t.length&&t[e]===c)e++;if(c!=='.')r+=`<rect x="${x}" y="${y}" width="${e-x}" height="1.04" fill="${KB_PAL[c]}"/>`;x=e}});return r}
/* 동작 하나 = 겹친 그림들. cls: 'still'(첫 장만) 등 */
function kbSprite(pose,cls){const k=pose;if(!KB_SPR[k])KB_SPR[k]=KB_FR[pose].map((f,i)=>`<g class="f f${i}">${kbFrame(f)}</g>`).join('');
  return `<svg class="kbs kb-${pose} n${KB_FR[pose].length}${cls?' '+cls:''}" viewBox="0 0 ${KB_N} ${KB_N}" shape-rendering="crispEdges" aria-hidden="true">${KB_SPR[k]}</svg>`}
function petSprite(){if(!KB_SPR._pet)KB_SPR._pet=PET_FR.map((f,i)=>`<g class="f f${i}">${kbFrame(f)}</g>`).join('');
  return `<svg class="kbs kb-pet n14" viewBox="0 0 11 13" shape-rendering="crispEdges" aria-hidden="true">${KB_SPR._pet}</svg>`}
