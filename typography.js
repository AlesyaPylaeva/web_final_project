(() => {
  const defaults = {scale:1, texts:{accent:'В деталях — жизнь',heading:'Искусство формы',body:'Откройте мир Vivamorphia: выразительные детали, неожиданные сочетания и пространство для вашего воображения.'}};
  const bases = {accent:64,heading:76,body:18};
  let state = structuredClone(defaults), level = 'heading';
  try { const saved=JSON.parse(localStorage.getItem('vivamorphia-type-v3')); if(saved && Number.isFinite(saved.scale)) {state.scale=Math.min(1.5,Math.max(.8,saved.scale)); for(const key of Object.keys(bases)) if(typeof saved.texts?.[key]==='string') state.texts[key]=saved.texts[key].slice(0,180);}} catch {}
  const select=document.querySelector('#type-level'), copy=document.querySelector('#type-copy'), size=document.querySelector('#type-size'), status=document.querySelector('#type-status');
  function render() {
    for(const key of Object.keys(bases)) {
      document.documentElement.style.setProperty('--type-'+key, bases[key]*state.scale+'px');
      document.querySelector('.sample-'+key).textContent=state.texts[key];
      document.querySelector('.paired-'+key).textContent=state.texts[key];
      document.querySelector('[data-size="'+key+'"]').textContent=(bases[key]*state.scale).toFixed(1)+' px';
    }
    document.documentElement.style.setProperty('--type-scale',state.scale);
    document.querySelectorAll('[data-level]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.level===level)));
    select.value=level; copy.value=state.texts[level]; size.min=bases[level]*.8;size.max=bases[level]*1.5;size.value=bases[level]*state.scale;
    document.querySelector('#type-size-value').textContent=(bases[level]*state.scale).toFixed(1)+' px';
  }
  function save() {try {localStorage.setItem('vivamorphia-type-v3',JSON.stringify(state));status.textContent='Настройки сохранены';} catch {status.textContent='Настройки действуют сейчас. Браузер не разрешил их сохранить.';}}
  document.querySelectorAll('[data-level]').forEach(button=>button.addEventListener('click',()=>{level=button.dataset.level;render();}));
  select.addEventListener('change',()=>{level=select.value;render();});
  copy.addEventListener('input',()=>{state.texts[level]=copy.value;document.querySelector('.sample-'+level).textContent=copy.value;document.querySelector('.paired-'+level).textContent=copy.value;save();});
  size.addEventListener('input',()=>{state.scale=Number(size.value)/bases[level];render();save();});
  document.querySelector('#type-reset').addEventListener('click',()=>{state=structuredClone(defaults);render();save();});
  render();
})();
