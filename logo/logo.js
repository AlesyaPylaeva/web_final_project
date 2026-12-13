const $=s=>document.querySelector(s);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const forms={full:['Полный логотип VIVAMORPHIA','Основная версия. Ставим её там, где знак и название хорошо читаются вместе.'],sign:['Хамелеон на цветке','Знак без надписи. Подходит для небольшой наклейки на обёртке.'],word:['Надпись Vivamorphia','Надпись без знака. Удобна на узкой длинной бирке.']};
function options(attr,fn){
 const buttons=[...document.querySelectorAll('[data-'+attr+']')].filter(el=>el.tagName==='BUTTON');
 buttons.forEach(b=>b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(b.getAttribute('data-'+attr));});
}
function flicker(el){if(!reduced.matches&&el.animate){el.getAnimations().forEach(x=>x.cancel());el.animate([{opacity:.55},{opacity:1}],{duration:280,easing:'ease-out'});}}
const art=$('#art'), board=$('#board');
function applyArt(el,form,ink){
 el.className='mark '+form;
 el.src='assets/marks/'+form+'-'+ink+'.png';
}
let form='full',mainInk='gold';
function renderMain(){
 applyArt(art,form,mainInk); art.alt=forms[form][0];board.dataset.ink=mainInk;
 $('#version-text').textContent=forms[form][1];flicker(art);
}
options('form',value=>{form=value;renderMain();});
options('ink',value=>{mainInk=value;renderMain();});
const pairChoices=[...document.querySelectorAll('[data-pair]')];
const samples=[...document.querySelectorAll('.pairings__swatch')];
options('pair',value=>{
 const i=Number(value), item=pairChoices[i];
 const colors=['--a','--b'].map(key=>item.style.getPropertyValue(key).trim());
 $('#pair-name').textContent=item.textContent.trim();
 $('#pair-use').textContent=item.dataset.use;
 $('#pair-index').textContent=String(i+1).padStart(2,'0')+' / 05';
 samples.forEach((card,j)=>{
   const bg=colors[j],fg=colors[1-j];
   card.style.setProperty('--surface',bg);card.style.setProperty('--print',fg);
   const img=card.querySelector('img');
   img.src='assets/marks/full-'+(i+1)+(j?'a':'b')+'.png';
   img.alt='Логотип '+fg+' на фоне '+bg;
   const [bgText,fgText]=card.querySelectorAll('figcaption span');
   bgText.textContent='ФОН '+bg;fgText.textContent='ЛОГОТИП '+fg;
 });
 flicker($('#pair-swatches'));
});
