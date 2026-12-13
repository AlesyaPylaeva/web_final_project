(()=>{
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const available='IntersectionObserver' in window&&'animate' in Element.prototype;
 const active=new Map(), first=new WeakSet();
 function stop(node){
  const motions=active.get(node);
  if(motions){motions.forEach(a=>a.cancel());active.delete(node);}
  delete node.dataset.writing;
 }
 function play(node,{delay=40,duration=950,script=false}={}){
  if(!node)return;
  stop(node);
  first.add(node);
  if(!available||reduce.matches)return;
  if(script){
   const a=node.animate([{clipPath:'inset(-.35em 100% -.35em -.16em)',opacity:.25},
                         {clipPath:'inset(-.35em -.16em -.35em -.16em)',opacity:1}],
       {duration:640,delay,fill:'backwards',easing:'cubic-bezier(.25,.68,.26,1)'});
   active.set(node,[a]);return;
  }
  const text=(node.querySelector(':scope > .type-audible')?.textContent??node.textContent).trim();
  if(!text)return;
  const audible=document.createElement('span');audible.className='type-audible';audible.textContent=text;
  const visual=document.createElement('span');visual.setAttribute('aria-hidden','true');
  const chunks=[];
  const stride=text.length<64?1:text.length<130?2:3;
  for(const token of text.split(/\s+/)){
   if(chunks.length)visual.append(' ');
   const word=document.createElement('span');word.className='type-word';
   const letters=Array.from(token);
   for(let i=0;i<letters.length;i+=stride){
    const c=document.createElement('span');c.textContent=letters.slice(i,i+stride).join('');
    word.append(c);chunks.push(c);
   }
   visual.append(word);
  }
  node.replaceChildren(audible,visual);
  active.set(node,chunks.map((c,i)=>c.animate([{opacity:0},{opacity:1}],{
   duration:155,delay:delay+(i/Math.max(1,chunks.length-1))*duration,fill:'backwards',easing:'ease-out'
  })));
 }
 const flowerSpec=[['#flower',0,300,false],['#palette',35,450,true],['#story',90,890,false],['#field-note',210,930,false]];
 function flower(){
  flowerSpec.forEach(([selector,delay,duration,script])=>play(document.querySelector(selector),{delay,duration,script}));
 }
 window.graphicsWriting={play,flower};
 if(!available||reduce.matches)return;
 const targets=new Map();
 function observe(node,fn){
  if(node){targets.set(node,fn);observer.observe(node);}
 }
 const observer=new IntersectionObserver(entries=>{
   for(const e of entries){
    if(!e.isIntersecting)continue;
    observer.unobserve(e.target);
    targets.get(e.target)?.();
    targets.delete(e.target);
   }
 },{threshold:.18});
 for(const node of document.querySelectorAll('[data-write]')){
   node.dataset.writing='pending';
   observe(node,()=>{if(!first.has(node))play(node);});
 }
 const card=document.querySelector('.flower-card');
 observe(card,()=>{if(!first.has(document.querySelector('#story')))flower();});
 const bench=document.querySelector('.workbench');
 observe(bench,()=>{
   for(const node of bench.querySelectorAll('.format-slot > .is-current')){
    if(!first.has(node))play(node,{delay:node.tagName==='H3'?220:380,duration:780});
   }
 });
 reduce.addEventListener?.('change',({matches})=>{
  if(matches){
   observer.disconnect();
   for(const node of [...active.keys()])stop(node);
   for(const node of document.querySelectorAll('[data-writing]'))delete node.dataset.writing;
  }
 });
})();
