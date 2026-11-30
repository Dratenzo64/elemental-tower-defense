const fs=require("fs");
const src=fs.readFileSync("/tmp/game_hooked.js","utf8");
fs.writeFileSync("/tmp/game_hooked.js","window.__noShrink=true;\n"+src);
const {runLevel, makeSandbox}=require("./bot_harness.js");
const sb=makeSandbox();
const dbg=sb.window.__dbg;
const out={};
for(let i=0;i<dbg.LEVELS.length;i++){
  const L=dbg.LEVELS[i];
  const orig=L.platforms.map(p=>({x:p.x,w:p.w}));
  const ok=()=>runLevel(i,sb,3000).ok;
  if(!ok()){console.log("BASE FAIL",L.name);out[L.name]=orig.map(p=>[p.x,p.w]);continue;}
  const cur=orig.map(p=>({...p}));
  L.platforms.forEach((p,k)=>{
    const o=orig[k]; let best=null;
    for(let w=Math.max(40,Math.round(o.w/2));w<=o.w&&!best;w+=10){
      if(w>o.w)w=o.w;
      for(const a of ["R","C","L"]){
        const x=a==="L"?o.x:a==="R"?o.x+o.w-w:o.x+Math.round((o.w-w)/2);
        p.x=x;p.w=w;
        if(ok()){best={x,w};break;}
      }
    }
    if(!best)best={x:o.x,w:o.w};
    p.x=best.x;p.w=best.w;cur[k]=best;
  });
  out[L.name]=cur.map(p=>[p.x,p.w]);
  const area=cur.reduce((s,p,k)=>s+p.w,0)/orig.reduce((s,p)=>s+p.w,0);
  console.log(L.name,"width kept",(area*100).toFixed(0)+"%");
}
fs.writeFileSync("overrides.json",JSON.stringify(out));
