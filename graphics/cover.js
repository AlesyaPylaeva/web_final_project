(()=>{
 const root=document.documentElement;
 const cover=document.querySelector('.cover');
 const title=document.querySelector('.section-title-mark'),flight=document.querySelector('.section-title-flight');
 const measureMark=document.querySelector('.cover-measure img');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*(3-2*x);
 let start=[0,0],end=[0,0],size=1,frame=0,distance=1;
 function paint(){
  frame=0;
  const raw=clamp(scrollY/Math.max(1,distance-2));
  const settled=raw>=(reduced.matches?.45:1);
  const p=reduced.matches?(settled?1:0):ease(raw);
  root.dataset.galleryReady=String(settled);
  root.style.setProperty('--intro-progress',p.toFixed(4));
  root.style.setProperty('--mast-reveal',(reduced.matches?p:ease(clamp((raw-.095)/.38))).toFixed(4));
  root.style.setProperty('--logo-progress',Math.max(.82,p).toFixed(4));
  root.style.setProperty('--flight-opacity',settled?'0':'1');
  root.style.setProperty('--mast-title-opacity',settled?'1':'0');
  const x=start[0]+(end[0]-start[0])*p, y=start[1]+(end[1]-start[1])*p;
  flight.style.transform=`translate(${x}px,${y}px) scale(${1+(size-1)*p})`;
 }
 function measure(){
  flight.style.transform='none';
  const base=flight.getBoundingClientRect(),dock=title.getBoundingClientRect(),hero=measureMark.getBoundingClientRect();
  start=[hero.left-base.left,hero.top+scrollY-base.top];
  end=[dock.left-base.left,dock.top-base.top];
  size=Math.min(1,dock.width/Math.max(1,base.width));
  distance=Math.round(cover.getBoundingClientRect().bottom+scrollY);
  paint();
 }
 function queue(){if(!frame)frame=requestAnimationFrame(paint)}
 window.galleryMayScroll=()=>scrollY>=distance*(reduced.matches?.45:1)-2&&root.dataset.galleryReady==='true';
 addEventListener('scroll',queue,{passive:true});
 addEventListener('resize',measure);
 reduced.addEventListener?.('change',measure);
 document.fonts?.ready.then(measure);
 if(!flight.complete)flight.addEventListener('load',measure,{once:true});
 if(!measureMark.complete)measureMark.addEventListener('load',measure,{once:true});
 measure();root.dataset.coverReady='true';
})();
