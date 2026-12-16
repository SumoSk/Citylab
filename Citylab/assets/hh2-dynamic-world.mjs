// Citylab dynamic extents v1. Sparse road data; no terrain chunk streaming yet.
export const CHUNK=256, MARGIN=128, MAX_SPAN=8192;
export function expandPlot(plot,minX,minY,maxX=minX,maxY=minY,margin=MARGIN){
  if(![plot.x,plot.y,plot.w,plot.h,minX,minY,maxX,maxY,margin].every(Number.isFinite)||minX>maxX||minY>maxY||margin<0||plot.w<=0||plot.h<=0||plot.w>MAX_SPAN||plot.h>MAX_SPAN)return null;
  function axis(start,size,min,max){
    const end=start+size,room=Math.floor((MAX_SPAN-size)/CHUNK);
    let lo=Math.max(0,Math.ceil((start-min)/CHUNK)),hi=Math.max(0,Math.ceil((max-end)/CHUNK));
    if(lo+hi>room)return null;
    const wantLo=Math.max(lo,Math.ceil((start-min+margin)/CHUNK)),wantHi=Math.max(hi,Math.ceil((max-end+margin)/CHUNK));
    lo+=Math.min(wantLo-lo,room-lo-hi);hi+=Math.min(wantHi-hi,room-lo-hi);
    return [start-lo*CHUNK,size+(lo+hi)*CHUNK];
  }
  const x=axis(plot.x,plot.w,minX,maxX),y=axis(plot.y,plot.h,minY,maxY);
  if(!x||!y)return null;
  return x[0]===plot.x&&y[0]===plot.y&&x[1]===plot.w&&y[1]===plot.h?plot:{x:x[0],y:y[0],w:x[1],h:y[1]};
}
export function networkExtents(network){
  let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
  for(const road of network?.strokes instanceof Map?network.strokes.values():network?.strokes??[]){
    for(const p of road.points??[]){
      if(!Number.isFinite(p.x)||!Number.isFinite(p.y))continue;
      minX=Math.min(minX,p.x);minY=Math.min(minY,p.y);maxX=Math.max(maxX,p.x);maxY=Math.max(maxY,p.y);
    }
  }
  return minX===Infinity?null:{minX,minY,maxX,maxY};
}
export function mapExtents(network,base,legacy,preserveLegacy=false){
  const box=networkExtents(network),p=base.plot;
  if(!box)return {plot:{...p},mapBounds:{...base.mapBounds}};
  const inside=(r)=>box.minX>=r.x&&box.minY>=r.y&&box.maxX<=r.x+r.w&&box.maxY<=r.y+r.h;
  if(preserveLegacy){
    if(inside(p))return {plot:{...p},mapBounds:{...base.mapBounds}};
    if(inside(legacy.plot))return {plot:{...legacy.plot},mapBounds:{...legacy.mapBounds}};
  }
  const plot=expandPlot(p,box.minX,box.minY,box.maxX,box.maxY);
  if(!plot)throw Error('แผนที่เกินขนาดที่รองรับในรุ่นทดลอง');
  return {plot:{...plot},mapBounds:{x:plot.x-300,y:plot.y-300,w:plot.w+600,h:plot.h+600}};
}
