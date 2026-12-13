(() => {
  const root=document.documentElement;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let tick=0;
  const cover=document.querySelector('.cover'),title=document.querySelector('#page-title'),mast=document.querySelector('.mast__title');
  const coverMark=title.querySelector('img'),dockMark=mast.querySelector('img');
  const film=document.querySelector('.landscape__video');
  const story=document.querySelector('.brand-story');
  const chapters=['about','character','voice'].map(id=>document.getElementById(id));
  const markers=story?[...story.querySelectorAll('[data-story-marker]')]:[];
  function paintStory(motion){
    if(!story||markers.length!==2||chapters.some(c=>!c))return;
    const enabled=!motion&&globalThis.CSS?.supports('position','sticky');
    story.toggleAttribute('data-layered',!!enabled);
    if(!enabled)return;
    const vh=innerHeight,mastH=mast.closest('.mast').offsetHeight;
    const cues=markers.map(m=>{
      const y=m.getBoundingClientRect().top/vh;
      return {entry:ease(clamp((.96-y)/.58)),depth:ease(clamp((.88-y)/.41)),fade:ease(clamp((.84-y)/.25))};
    });
    const heights=[chapters[0].offsetHeight,chapters[1].offsetHeight];
    const tops=heights.map(h=>Math.min(mastH+12,vh-h-16));
    chapters.forEach((chapter,i)=>{
      const coming=i?cues[i-1].entry:1;
      const leaving=i<2?cues[i]:{depth:0,fade:0};
      const s=chapter.style;
      if(i<2)s.setProperty('--story-pin',tops[i]+'px');
      s.setProperty('--story-y',(44*(1-coming)-32*leaving.depth).toFixed(2)+'px');
      s.setProperty('--story-scale',(1-.105*leaving.depth).toFixed(4));
      s.setProperty('--story-opacity',(1-leaving.fade).toFixed(4));
      chapter.toggleAttribute('data-story-hidden',leaving.fade===1);
    });
  }
  let titleBase=0,mastTop=14,titleLeft=0,dockLeft=0,small=.155,filmWanted=false;
  function geometry(){
    titleBase=title.offsetTop;
    titleLeft=title.offsetLeft;
    const dock=dockMark.getBoundingClientRect();
    mastTop=dock.top;dockLeft=dock.left;
    small=dock.width/Math.max(1,coverMark.offsetWidth);
  }
  film.muted=true;
  film.addEventListener('playing',()=>film.classList.add('is-playing'));
  film.addEventListener('error',()=>film.classList.remove('is-playing'));
  function updateFilm(p){
    const shouldPlay=!reduced.matches&&!document.hidden&&p>.12;
    if(shouldPlay===filmWanted)return;
    filmWanted=shouldPlay;
    if(shouldPlay)film.play().catch(()=>{film.classList.remove('is-playing');});
    else film.pause();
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
    paintStory(motion);
    updateFilm(p);
  }
  function queue(){if(!tick)tick=requestAnimationFrame(paint)}
  document.addEventListener('visibilitychange',queue);
  addEventListener('scroll',queue,{passive:true});addEventListener('resize',()=>{geometry();queue()});reduced.addEventListener?.('change',queue);geometry();paint();
  if(story&&'ResizeObserver' in window)new ResizeObserver(queue).observe(story);
  if(!coverMark.complete)coverMark.addEventListener('load',()=>{geometry();queue()},{once:true});
  document.fonts?.ready.then(()=>{geometry();queue()});
  const data={
    strict:[['Без повода.','Со вкусом.'],'Две строки. Пауза между ними тоже работает.'],
    tender:[['Увидела эти цветы','и подумала о тебе.'],'Фраза, которую можно сказать тихо и прямо.'],
    gothic:[['Даже у тишины','есть цвет.'],'Оставляем место додумать, что имелось в виду.'],
    bold:[['Повода нет.','Зато теперь есть цветы!'],'Можно начать почти всерьёз, а закончить шуткой.']
  };
  const buttons=[...document.querySelectorAll('[data-voice-key]')],note=document.querySelector('.note');
  const message=note.querySelector('.note__message'),detail=note.querySelector('.note__detail');
  const stack=note.closest('.note-stack');
  let effects=[];
  function fill(heading,description,key){
    const [words,why]=data[key];
    heading.replaceChildren(document.createTextNode(words[0]),document.createElement('br'),document.createTextNode(words[1]));
    description.textContent=why;
  }
  // Each hidden copy shares the visible grid cell, reserving room for the longest text.
  for(const key of Object.keys(data)){
    const sample=note.cloneNode(true);
    sample.classList.add('note--measure');
    sample.removeAttribute('aria-live');
    sample.setAttribute('aria-hidden','true');
    sample.inert=true;
    fill(sample.querySelector('.note__message'),sample.querySelector('.note__detail'),key);
    stack.append(sample);
  }
  function show(button){
    const key=button.dataset.voiceKey;
    if(document.body.dataset.voice===key)return;
    document.body.dataset.voice=key;
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    fill(message,detail,key);
    effects.forEach(effect=>effect.cancel());
    effects=[];
    if(!reduced.matches&&message.animate){
      effects=[message,detail].map(el=>el.animate([{opacity:.42,translate:'0 6px'},{opacity:1,translate:'0 0'}],{duration:380,easing:'cubic-bezier(.2,.7,.25,1)'}));
    }
  }
  buttons.forEach((b,i)=>{
    b.addEventListener('click',()=>show(b));
    b.addEventListener('keydown',e=>{const step=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(!step)return;e.preventDefault();const n=buttons[(i+step+buttons.length)%buttons.length];n.focus();show(n)});
  });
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
