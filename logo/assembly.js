(() => {
 const scene=document.querySelector('#logo-motion');
 const picture=scene.querySelector('.logo-motion__picture');
 const video=scene.querySelector('video'),img=scene.querySelector('.logo-film__fallback'),still=scene.querySelector('.logo-film__still');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const onIOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 let usingImage=onIOS||navigator.vendor==='Apple Computer, Inc.'||!video.canPlayType('video/webm; codecs="vp9"');
 let visible=false,started=false,ready=video.readyState>=2,finishTimer=0,finished=false;
 function showOriginal(){
  clearTimeout(finishTimer);
  finished=true;
  if(still.complete&&still.naturalWidth>0){
   scene.classList.remove('is-ready','is-fallback');
   scene.classList.add('is-settled');
  }
 }
 function imagePlay(){
  img.onload=()=>{
   if(reduced.matches||finished)return;
   scene.classList.add('is-fallback');
   finishTimer=setTimeout(showOriginal,5000);
  };
  img.onerror=showOriginal;
  img.src='assets/logo-gold-wide-matched.webp';
 }
 function useImage(){
  if(usingImage)return;
  usingImage=true;
  if(started&&!finished){scene.classList.remove('is-ready');imagePlay();}
  else enable();
 }
 function enable(){
  if(!visible||started||finished)return;
  if(reduced.matches){showOriginal();return;}
  if(!usingImage&&!ready)return;
  started=true;
  if(usingImage){imagePlay();return;}
  video.play().then(()=>{
   if(!finished&&!reduced.matches)scene.classList.add('is-ready');
  }).catch(useImage);
 }
 if(usingImage)video.preload='none';
 still.addEventListener('load',()=>{if(finished)showOriginal();});
 video.addEventListener('ended',showOriginal);
 video.addEventListener('loadeddata',()=>{ready=true;enable();});
 video.addEventListener('error',useImage);
 reduced.addEventListener?.('change',()=>{
  if(reduced.matches&&started&&!finished){video.pause();showOriginal();}
  else enable();
 });
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting&&entry.intersectionRatio>=.94;
   enable();
  },{threshold:[0,.94]});
  observer.observe(picture);
 }else{visible=true;enable();}
})();
