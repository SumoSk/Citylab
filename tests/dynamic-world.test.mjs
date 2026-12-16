import {expandPlot,mapExtents,MAX_SPAN} from '../Citylab/assets/hh2-dynamic-world.mjs';
function runTests(){
  const base={plot:{x:-1462.5,y:-1375,w:2975,h:2850},mapBounds:{x:-1762.5,y:-1675,w:3575,h:3450}},legacy={plot:{x:-2950,y:-2800,w:5950,h:5700},mapBounds:{x:-3550,y:-3400,w:7150,h:6900}},p=base.plot;
  const tests=[];
  const check=(name,ok)=>{if(!ok)throw Error("FAIL: "+name);tests.push(name);};
  const net=(...points)=>({strokes:[{points}]});
  check("empty unchanged",JSON.stringify(mapExtents(net(),base,legacy).plot)===JSON.stringify(p));
  check("central pan no allocation",expandPlot(p,0,0)===p);
  const east=expandPlot(p,p.x+p.w-50,0);
  check("east grows exactly one chunk",east.w===p.w+256&&east.x===p.x&&east.h===p.h);
  const west=expandPlot(p,p.x+50,0);
  check("west grows without moving old coordinates",west.x===p.x-256&&west.w===p.w+256&&west.x+west.w===p.x+p.w);
  const north=expandPlot(p,0,p.y+50),south=expandPlot(p,0,p.y+p.h-50);
  check("both vertical directions",north.y===p.y-256&&south.y===p.y&&north.h===p.h+256&&south.h===p.h+256);
  check("no repeated growth at same location",expandPlot(east,p.x+p.w-50,0)===east);
  const points=[{x:-3500,y:0},{x:3600,y:1800}],newNet=net(...points);
  const before=JSON.stringify(newNet),res=mapExtents(newNet,base,legacy);
  check("reopen roads beyond old limits",res.plot.x<=-3500&&res.plot.x+res.plot.w>=3600&&res.plot.y+res.plot.h>=1800);
  check("road data unchanged",before===JSON.stringify(newNet));
  check("saved normal legacy bounds preserved",JSON.stringify(mapExtents(net({x:2000,y:0}),base,legacy,true).plot)===JSON.stringify(legacy.plot));
  check("normal beyond legacy derives extent",mapExtents(newNet,base,legacy,true).plot.w===res.plot.w);
  check("cap rejects distant requests",expandPlot(p,1e7,0)===null);
  check("non-finite rejected",expandPlot(p,NaN,0)===null);
  check("runtime Map strokes supported",mapExtents({strokes:new Map([[1,{points:[{x:3100,y:0}]}]])},base,legacy).plot.w>p.w);
  let a=p;for(let i=0;i<30;i++){const next=expandPlot(a,a.x+a.w-1,0);if(next)a=next;}
  check("repeated expansion stays within ceiling",a.w<=MAX_SPAN&&a.w>legacy.plot.w);
  return tests;
}
console.log(runTests().join('\n'));
