(() => {
 const dialog=document.querySelector('.brand-dialog'), chapter=document.querySelector('.motion-chapter');
 dialog.classList.add('motion-disabled');
 const cta=chapter.querySelector('.motion-cta');
 cta.addEventListener('click',()=>{chapter.querySelector('.motion-feedback').textContent='Красота начинается с твоего выбора.';cta.classList.remove('is-pressed');void cta.offsetWidth;cta.classList.add('is-pressed');});
 const bouquet=chapter.querySelector('.motion-bouquet');
 const overlay=document.createElement('div');
 overlay.className='motion-bouquet-overlay';overlay.hidden=true;
 overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');overlay.setAttribute('aria-label','Тихое признание');
 overlay.innerHTML='<div class="motion-bouquet-window"><button class="motion-window-close" type="button" aria-label="Закрыть букет">×</button><img src="assets/pairing-bouquet-preview.jpg" alt="Розовые пионы и орхидеи"><div><span class="motion-eyebrow">VIVAMORPHIA</span><h3>Тихое признание</h3><p>Пионы и орхидеи.<br>Для чувств, которым тесно в словах.</p></div></div>';
 dialog.append(overlay);
 const close=()=>{overlay.hidden=true;bouquet.setAttribute('aria-expanded','false');chapter.inert=false;bouquet.focus({preventScroll:true});};
 bouquet.addEventListener('click',()=>{overlay.hidden=false;bouquet.setAttribute('aria-expanded','true');chapter.inert=true;overlay.querySelector('button').focus({preventScroll:true});});
 overlay.querySelector('button').addEventListener('click',close);
 overlay.addEventListener('click',e=>{if(e.target===overlay)close();});
 overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close();}if(e.key==='Tab'){e.preventDefault();overlay.querySelector('button').focus();}});
 dialog.addEventListener('cancel',e=>{if(!overlay.hidden){e.preventDefault();close();}});
 dialog.addEventListener('close',()=>{overlay.hidden=true;chapter.inert=false;});
 dialog.querySelectorAll('[data-motion]').forEach(button=>button.addEventListener('click',()=>{
   const off=button.dataset.motion==='off';dialog.classList.toggle('motion-disabled',off);
   dialog.querySelectorAll('[data-motion]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.motion===button.dataset.motion)));
   if(button.closest('.motion-mode-end'))dialog.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
   const video=chapter.querySelector('video');if(off)video.pause();else video.play().catch(()=>{});
 }));
 const toggle=chapter.querySelector('.motion-menu-toggle'),menu=chapter.querySelector('.motion-menu');
 toggle.addEventListener('click',()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));menu.inert=!open;});
 const notes=['Каждый букет — отдельная история.','Ручная работа. Внимание к каждой детали.','Моменты, которые хочется сохранить.'];
 menu.querySelectorAll('button').forEach((button,i)=>button.addEventListener('click',()=>{menu.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));chapter.querySelector('.motion-menu-note').textContent=notes[i];}));
 const copy=chapter.querySelector('.motion-word-copy');copy.innerHTML=copy.textContent.split(' ').map(w=>`<span>${w}</span>`).join(' ');
 const finale=chapter.querySelector('.motion-finale');
 const words=[...copy.querySelectorAll('span')];
 words.forEach((word,i)=>word.style.setProperty('--word-delay',`${.4+i*.13}s`));
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
   entry.target.classList.toggle('is-revealed',entry.isIntersecting);
 }),{root:dialog,threshold:.15});
 chapter.querySelectorAll('.motion-example').forEach(el=>observer.observe(el));
 // Start a complete reveal once the image enters view, even if scrolling stops.
 const finaleObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{
   finale.classList.toggle('is-revealed',entry.isIntersecting);
   const video=finale.querySelector('video');
   if(video){video.muted=true;if(entry.isIntersecting && !dialog.classList.contains('motion-disabled'))video.play().catch(()=>{});else video.pause();}
 }),{root:dialog,threshold:.25});
 finaleObserver.observe(finale);
 const starter=dialog.querySelector('.motion-mode-start');
 new MutationObserver(()=>{if(dialog.open && dialog.classList.contains('is-motion')){starter.classList.remove('is-entering');void starter.offsetWidth;starter.classList.add('is-entering');}else starter.classList.remove('is-entering');}).observe(dialog,{attributes:true,attributeFilter:['open']});
 const lead=chapter.querySelector('.motion-lead');
 const heading=lead.querySelector('h3');
 heading.innerHTML=heading.textContent.split(' ').map((word,i)=>`<span style="--delay:${i*.23}s">${word}</span>`).join(' ');
 let held=false,releaseAt=0;
 const revealLead=()=>{
   if(!dialog.classList.contains('is-motion')){held=false;releaseAt=0;lead.classList.remove('is-revealed');return;}
   starter.style.setProperty('--start-scroll',`${dialog.scrollTop}px`);
   starter.style.setProperty('--start-opacity',String(Math.max(0,1-dialog.scrollTop/(innerHeight*.3))));
   starter.style.pointerEvents=dialog.scrollTop>innerHeight*.2?'none':'auto';
   chapter.style.setProperty('--motion-mask-y',`${dialog.scrollTop-chapter.offsetTop}px`);
   const stop=innerHeight;
   if(dialog.scrollTop<innerHeight*.5){held=false;releaseAt=0;lead.classList.remove('is-revealed');}
   if(!held && dialog.scrollTop>=stop){held=true;releaseAt=performance.now()+(dialog.classList.contains('motion-disabled')?0:1500);dialog.scrollTop=stop;lead.classList.add('is-revealed');}
   if(held && performance.now()<releaseAt && dialog.scrollTop>stop)dialog.scrollTop=stop;
 };
 dialog.addEventListener('scroll',revealLead,{passive:true});
 dialog.addEventListener('wheel',event=>{if(dialog.classList.contains('is-motion') && held && performance.now()<releaseAt && event.deltaY>0){event.preventDefault();event.stopImmediatePropagation();}},{passive:false,capture:true});
 new MutationObserver(revealLead).observe(dialog,{attributes:true,attributeFilter:['class','open']});
 revealLead();
})();
