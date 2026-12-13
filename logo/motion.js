(() => {
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let tick=0;
  const cover=document.querySelector('.cover'),title=document.querySelector('#page-title'),mast=document.querySelector('.mast__title');
  const coverMark=title.querySelector('img'),dockMark=mast.querySelector('img');
  let titleBase=0,mastTop=14,titleLeft=0,dockLeft=0,small=.155;
  function geometry(){
    titleBase=title.offsetTop;
    titleLeft=title.offsetLeft;
    const dock=dockMark.getBoundingClientRect();
    dockLeft=dock.left;
    mastTop=dock.top;
    small=dock.width/Math.max(1,coverMark.offsetWidth);
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  const ease=x=>x*x*(3-2*x);
  function paint(){
    tick=0;
    const h=cover.offsetHeight||innerHeight;
    const p=clamp(scrollY/h), motion=reduced.matches;
    const scene=motion?(p>.45?1:0):ease(clamp((p-.095)/.82));
    root.style.setProperty('--scene',scene.toFixed(4));
    root.style.setProperty('--mast-reveal',(motion?scene:ease(clamp((p-.095)/.38))).toFixed(4));
    const glide=ease(clamp((p-.035)/.91));
    root.style.setProperty('--dock',ease(clamp((glide-.77)/.22)).toFixed(4));
    root.style.setProperty('--cue',ease(clamp((p-.04)/.28)).toFixed(4));
    root.style.setProperty('--title-x',(motion?0:glide*(dockLeft-titleLeft)).toFixed(1)+'px');
    root.style.setProperty('--title-y',(motion?0:scrollY+glide*(mastTop-titleBase)).toFixed(1)+'px');
    root.style.setProperty('--title-scale',motion?1:(1+glide*(small-1)).toFixed(4));
    root.style.setProperty('--drift',motion?'0px':(9-22*clamp(scrollY/(h*2.85))).toFixed(1)+'px');
  }
  function queue(){if(!tick)tick=requestAnimationFrame(paint)}
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',()=>{geometry();queue()});reduced.addEventListener?.('change',queue);geometry();paint();document.fonts?.ready.then(()=>{geometry();queue()});
  if(!reduced.matches&&'IntersectionObserver' in window&&Element.prototype.animate){
    const scenes={
      heading:[{opacity:0,translate:'-24px 12px',clipPath:'inset(0 96% 0 0)'},0,880],
      side:[{opacity:0,translate:'36px 20px',scale:.975},115,900],
      left:[{opacity:0,translate:'-24px 10px'},30,760],
      panel:[{opacity:0,translate:'0 28px',scale:.97,clipPath:'inset(15% 0 0 0 round 24px)'},70,760],
      'panel-late':[{opacity:0,translate:'0 31px',scale:.97,clipPath:'inset(15% 0 0 0 round 24px)'},205,800],
      card:[{opacity:0,translate:'0 21px'},20,720],
      'card-next':[{opacity:0,translate:'0 21px'},100,760],
      'card-last':[{opacity:0,translate:'0 21px'},180,800],
      rise:[{opacity:0,translate:'0 14px'},0,650]
    };
    const observer=new IntersectionObserver(items=>{
      // On a direct link into the middle of the page, stage only content in view.
      for(const entry of items){
        const {target,isIntersecting,boundingClientRect}=entry;
        if(!isIntersecting&&boundingClientRect.bottom>0)continue;
        observer.unobserve(target);
        delete target.dataset.scenePending;
        if(!isIntersecting||reduced.matches)continue;
        const [from,delay,duration]=scenes[target.dataset.enter]||scenes.rise;
        const destination={opacity:1,translate:'0 0'};
        if('scale' in from)destination.scale=1;
        if('clipPath' in from)destination.clipPath='inset(0 0 0 0 round 0)';
        target.animate([from,destination],{duration,delay,fill:'backwards',easing:'cubic-bezier(.22,.7,.25,1)'});
        if(target.dataset.enter.startsWith('panel'))target.classList.add('panel-sheen');
      }
    },{threshold:.13});
    document.querySelectorAll('[data-enter]').forEach(node=>{
      node.dataset.scenePending='';observer.observe(node);
    });
  }
  if(!reduced.matches&&'IntersectionObserver' in window&&Element.prototype.animate){
    const writing=new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting)continue;
        writing.unobserve(target);
        delete target.dataset.writing;
        if(reduced.matches)continue;
        const text=target.textContent.trim();
        const audible=document.createElement('span');audible.className='type-audible';audible.textContent=text;
        const visual=document.createElement('span');visual.setAttribute('aria-hidden','true');
        const letters=[];
        for(const word of text.split(/\s+/)){
          if(letters.length)visual.append(' ');
          const group=document.createElement('span');group.className='type-word';
          for(const letter of word){
            const glyph=document.createElement('span');glyph.textContent=letter;
            group.append(glyph);letters.push(glyph);
          }
          visual.append(group);
        }
        target.replaceChildren(audible,visual);
        letters.forEach((glyph,i)=>glyph.animate([{opacity:0},{opacity:1}],{
          duration:160,delay:i*16,fill:'backwards',easing:'ease-out'
        }));
      }
    },{threshold:.72});
    document.querySelectorAll('[data-write]').forEach(p=>{p.dataset.writing='pending';writing.observe(p);});
  }
})();
