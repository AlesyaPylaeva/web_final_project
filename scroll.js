(() => {
  const story = document.querySelector('.story');
  const composition = document.querySelector('.composition');
  const video = document.querySelector('video');
  const hint = document.querySelector('.hint');
  const storefront = document.querySelector('.storefront');
  const storefrontImage = storefront.querySelector('img');
  const windowLife = document.querySelector('.window-life');
  const objects = document.querySelector('.brand-objects');
  const sectionDialog = document.querySelector('.brand-dialog');
  const sections = [
    ['О бренде и голос', 50, 9, 47, 15, 'Концепция сайта Vivamorphia, его аудитория и настроение. Характер бренда определяет тон заголовков, подсказок, кнопок и сообщений интерфейса.'],
    ['Логотип', 83, 39, 11, 18, 'Основная версия логотипа и фирменный знак. Правила размещения на сайте, размеры, охранное поле и примеры неправильного использования.'],
    ['Цвет', 50.5, 69, 10, 17, 'Цветовая система сайта: фон, текст и акценты. Сочетания палитр помогают менять настроение интерфейса, сохраняя читаемость и узнаваемость.'],
    ['Типографика', 19.5, 68, 15, 21, 'Фирменные шрифты сайта, иерархия заголовков, основного текста и подписей. Здесь можно будет попробовать собственную фразу и изменить её оформление.'],
    ['Графика и изображения', 30, 71, 7, 15, 'Фотографии, фактуры, паттерны, иконки и хамелеон как графический образ. Правила их выбора, обработки и сочетания в оформлении сайта.'],
    ['Интерфейс и движение', 18, 31, 12, 17, 'Сетка, навигация, кнопки и всплывающие окна. Состояния при наведении, переходы, анимация и звук, а также примеры интерфейса на компьютере и телефоне.']
  ];
  let sectionTransitioning = false;
  sections.forEach(([name, x, y, width, height, description], index) => {
    const opensGraphics = name === 'Графика и изображения';
    const button = document.createElement(opensGraphics ? 'a' : 'button');
    button.className = 'brand-object';
    if (opensGraphics) button.href = 'graphics/index.html';
    else button.type = 'button';
    button.style.cssText = `--x:${x}%;--y:${y}%;--w:${width}%;--h:${height}%;--delay:${index * .23}s`;
    button.setAttribute('aria-label', name);
    if (!opensGraphics) button.setAttribute('aria-haspopup', 'dialog');
    function highlightObject() {
      objects.style.setProperty('--spot-x', `${x}%`);
      objects.style.setProperty('--spot-y', `${y}%`);
      objects.style.setProperty('--spot-w', `${width * .68}%`);
      objects.style.setProperty('--spot-h', `${height * .68}%`);
      objects.classList.add('has-highlight');
    }
    function clearHighlight() { objects.classList.remove('has-highlight'); }
    button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') highlightObject(); });
    button.addEventListener('pointerleave', clearHighlight);
    button.addEventListener('focus', highlightObject);
    button.addEventListener('blur', clearHighlight);

    const point = document.createElement('span'); point.className = 'object-point'; point.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span'); label.className = 'object-label'; label.textContent = name;
    button.append(point, label);
    if (!opensGraphics) button.addEventListener('click', async () => {
      if (sectionTransitioning) return;
      sectionTransitioning = true;
      const titleText = document.createElement('span');
      titleText.textContent = name;
      sectionDialog.querySelector('h2').replaceChildren(titleText);
      sectionDialog.querySelector('.section-description').textContent = description;
      const isType = index === 3;
      sectionDialog.classList.toggle('is-type', isType);
      sectionDialog.querySelector('.typography').hidden = !isType;
      sectionDialog.querySelector('.section-description').hidden = isType;
      objects.classList.remove('has-highlight');
      document.body.classList.add('section-open');
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      const imageBounds = objects.getBoundingClientRect();
      const pointX = imageBounds.left + imageBounds.width * x / 100;
      const pointY = imageBounds.top + imageBounds.height * y / 100;
      const imageRect = storefrontImage.getBoundingClientRect();
      storefrontImage.style.transformOrigin = `${pointX - imageRect.left}px ${pointY - imageRect.top}px`;
      const curtain = document.createElement('div');
      curtain.className = 'section-transition';
      curtain.setAttribute('aria-hidden', 'true');
      document.body.append(curtain);
      objects.classList.add('is-entering');
      let zoom;
      try {
        const centerX = isType ? window.innerWidth / 2 - pointX : 0;
        const centerY = isType ? window.innerHeight / 2 - pointY : 0;
        if (!reduced) zoom = storefrontImage.animate([
          { transform:'translate3d(0,0,0) scale(1)' },
          { transform:`translate3d(${centerX}px,${centerY}px,0) scale(5.5)` }
        ], { duration:520, easing:'cubic-bezier(.3,0,.15,1)', fill:'forwards' });
        await curtain.animate([{opacity:0,offset:0},{opacity:.65,offset:.4},{opacity:1,offset:1}], {duration:reduced ? 180 : 520, easing:'ease-out',fill:'forwards'}).finished;
        sectionDialog.showModal();
        sectionDialog.scrollTop = 0;
      clearTimeout(introTimer); introTimer = 0; introStartScroll = null; introStartedAt = null; poemStartedAt = null;
        animateSectionHeading();
        const entrance = reduced ? null : titleText.animate([
          {translate:`${window.innerWidth}px 0`,opacity:0},
          {translate:'0px 0',opacity:1}
        ], {duration:1100,easing:'cubic-bezier(.22,.65,.25,1)'});
        await Promise.all([
          sectionDialog.animate([{opacity:0},{opacity:1}], {duration:reduced ? 180 : 300,easing:'ease-out'}).finished,
          entrance ? entrance.finished : Promise.resolve()
        ]);
      } finally {
        zoom?.cancel();
        storefrontImage.style.transformOrigin = '';
        objects.classList.remove('is-entering');
        curtain.remove();
        sectionTransitioning = false;
      }
    });
    objects.append(button);
  });
  sectionDialog.querySelectorAll('.font-card').forEach(card => {
    const example = card.querySelector('blockquote');
    const viewport = card.querySelector('.font-example-viewport');
    const fitExample = () => {
      // Reserve room for both sliders' maximum values, including italic overhang.
      const fit = Math.min(1, (viewport.clientWidth - 12) / (example.offsetWidth * 1.35),
        (viewport.clientHeight - 12) / (example.offsetHeight * 1.5));
      example.style.setProperty('--example-fit', Math.max(.1, fit));
    };
    new ResizeObserver(fitExample).observe(viewport);
    document.fonts.ready.then(fitExample);
    card.querySelectorAll('[data-shape]').forEach(input=>input.addEventListener('input',()=>{
      example.style.setProperty(`--example-${input.dataset.shape}`,Number(input.value)/100);
    }));
    card.querySelectorAll('[data-style]').forEach(button => button.addEventListener('click', () => {
      const active = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed',String(active));
      example.classList.toggle(`example-${button.dataset.style}`,active);
      fitExample();
    }));
  });
  const toTopButton = sectionDialog.querySelector('.section-to-top');
  toTopButton.addEventListener('click', () => sectionDialog.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  const catalogSurface = sectionDialog.querySelector('.font-catalog');
  catalogSurface.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    // Fixed panels must scroll the chapter rather than the locked document behind it.
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? sectionDialog.clientHeight : 1;
    sectionDialog.scrollTop += event.deltaY * unit;
  }, {passive:false});
  let catalogTouchY = null;
  catalogSurface.addEventListener('touchstart', event => { catalogTouchY = event.touches[0]?.clientY ?? null; }, {passive:true});
  catalogSurface.addEventListener('touchmove', event => {
    if (catalogTouchY === null || event.touches.length !== 1) return;
    const y = event.touches[0].clientY;
    event.preventDefault(); sectionDialog.scrollTop += catalogTouchY-y; catalogTouchY=y;
  }, {passive:false});
  catalogSurface.addEventListener('touchend', () => {catalogTouchY=null;}, {passive:true});
  const intro = sectionDialog.querySelector('.type-reveal-intro');
  const introWords = [];
  const introEffects = [];
  const wordInterval = 150;
  let timelineCursor = 0;
  intro.querySelectorAll('p').forEach((paragraph, paragraphIndex) => {
    paragraph.setAttribute('aria-label', paragraph.textContent);
    const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
    const textNodes = [];
    while (walker.nextNode()) if (!walker.currentNode.parentElement.closest('svg')) textNodes.push(walker.currentNode);
    textNodes.forEach(textNode => {
      const fragment = document.createDocumentFragment();
      textNode.textContent.split(/(\s+)/).forEach(word => {
        if (!word.trim()) { fragment.append(document.createTextNode(word)); return; }
        const span = document.createElement('span');
        span.className = 'intro-word'; span.textContent = word; span.setAttribute('aria-hidden', 'true');
        fragment.append(span);
        // Punctuation attached to a styled phrase should not consume another word beat.
        const duration = /^[,.—]+$/.test(word) ? 0 : 180;
        introWords.push({element:span, start:timelineCursor, end:timelineCursor + duration});
        timelineCursor += duration;
      });
      textNode.replaceWith(fragment);
    });
    paragraph.querySelectorAll('[data-demo]').forEach(element => {
      const members = introWords.filter(word => element.contains(word.element));
      const end = Math.max(...members.map(word => word.end));
      const kind = element.dataset.demo;
      const begin = Math.min(...members.map(word => word.start));
      introEffects.push({element, kind, start:kind === 'hint' ? end : begin, revealEnd:end});
    });
    timelineCursor += 550;
  });
  introEffects.forEach(effect => {
    if (effect.kind === 'hint') return;
    const original = document.createElement('span');
    original.className = 'demo-original';
    original.append(...effect.element.childNodes);
    const visual = document.createElement('span');
    visual.className = `demo-visual visual-${effect.kind}`;
    visual.textContent = original.textContent;
    visual.setAttribute('aria-hidden', 'true');
    effect.element.append(original, visual);
    effect.original = original;
    effect.visual = visual;
  });
  const introDuration = Math.max(timelineCursor, ...introEffects.map(effect => effect.start + 1500));
  const cutout = sectionDialog.querySelector('.type-cutout');
  const cutoutContext = cutout.getContext('2d');
  const poemControls = sectionDialog.querySelector('.type-poem-controls');
  const poemText = sectionDialog.querySelector('.type-poem-accessible p').textContent;
  let poemStartedAt = null, poemLayout = [], poemWidth = 0, poemHeight = 0;
  let poemPointer = null;
  let poemDrawSignature = '';
  const poemSliders = sectionDialog.querySelector('.poem-sliders');
  const poemSettings = {height:100,width:100,weight:0,slant:0,leading:110};
  poemSliders.addEventListener('submit',event=>event.preventDefault());
  poemSliders.querySelectorAll('input').forEach(input=>input.addEventListener('input',()=>{
    poemSettings[input.name]=Math.min(Number(input.max),Math.max(Number(input.min),Number(input.value)));
    input.parentElement.querySelector('output').textContent=input.value+(['height','width','leading'].includes(input.name)?'%':input.name==='slant'?'°':'');
    poemWidth=0;
    if (!titleFrame) titleFrame=requestAnimationFrame(animateSectionHeading);
  }));

  function poemLineMetrics(fontSize, metrics, settings) {
    const ascent = metrics.actualBoundingBoxAscent || fontSize * .78;
    const descent = metrics.actualBoundingBoxDescent || fontSize * .2;
    const inkHeight = (ascent + descent + settings.weight) * settings.height / 100;
    return {ascent, inkHeight, advance:Math.max(1,inkHeight * settings.leading / 100)};
  }
  function layoutPoem() {
    const width = sectionDialog.clientWidth, height = sectionDialog.clientHeight;
    if (width === poemWidth && height === poemHeight) return;
    poemWidth = width; poemHeight = height;
    poemDrawSignature = '';
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cutout.width = width * dpr; cutout.height = height * dpr;
    cutoutContext.setTransform(dpr,0,0,dpr,0,0);
    const fontSize = Math.max(44, Math.min(110, width * .075));
    cutoutContext.font = `400 ${fontSize}px "FE Hero Cyrillic"`;
    cutoutContext.textBaseline = 'alphabetic';
    const left = width * .045, right = width * .955;
    const top = 76 + poemSliders.getBoundingClientRect().height + 20, bottom = height - 86;
    const line = poemLineMetrics(fontSize,cutoutContext.measureText('Hg'),poemSettings);
    const lineHeight = line.advance;
    let x = left, y = top;
    poemLayout = [];
    const space = cutoutContext.measureText(' ').width * Math.min(1, poemSettings.width / 100);
    for (const word of poemText.split(/\s+/)) {
      const wordWidth = cutoutContext.measureText(word).width * poemSettings.width / 100;
      if (x > left && x + wordWidth > right) { x = left; y += lineHeight; }
      if (y > bottom) break;
      poemLayout.push({text:word,x,y,width:wordWidth,height:line.inkHeight,baseline:line.ascent * poemSettings.height / 100});
      x += wordWidth + space;
    }
  }
  function drawPoem(elapsed, reduced) {
    layoutPoem();
    const signature = [poemWidth,poemHeight,JSON.stringify(poemSettings),elapsed < 0 ? 'black' : elapsed > poemLayout.length*55+200 ? 'complete' : elapsed,poemPointer?.x,poemPointer?.y,reduced].join('|');
    if (signature === poemDrawSignature) return;
    poemDrawSignature = signature;
    const ctx = cutoutContext;
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#000'; ctx.fillRect(0,0,poemWidth,poemHeight);
    poemLayout.forEach((word,index) => {
      const reveal = reduced ? 1 : Math.min(1,Math.max(0,(elapsed-index*55)/170));
      if (!reveal) return;
      ctx.globalCompositeOperation = 'destination-out'; ctx.globalAlpha = reveal;
      ctx.save();
      ctx.translate(word.x,word.y + word.baseline);
      ctx.transform(poemSettings.width/100,0,-Math.tan(poemSettings.slant*Math.PI/180),poemSettings.height/100,0,0);
      ctx.fillStyle = '#fff'; ctx.fillText(word.text,0,0);
      if (poemSettings.weight > 0) { ctx.strokeStyle='#fff';ctx.lineJoin='round';ctx.lineWidth=poemSettings.weight;ctx.strokeText(word.text,0,0); }
      ctx.restore();
      if (poemPointer) {
        const distance = Math.hypot(word.x+word.width/2-poemPointer.x,word.y+word.height/2-poemPointer.y);
        if (distance < 150) {
          ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = reveal*(1-distance/150)*.8;
          ctx.save();
          ctx.translate(word.x,word.y + word.baseline);
          ctx.transform(poemSettings.width/100,0,-Math.tan(poemSettings.slant*Math.PI/180),poemSettings.height/100,0,0);
          ctx.strokeStyle = '#f6df9e'; ctx.lineWidth = .65; ctx.strokeText(word.text,0,0);
          ctx.restore();
        }
      }
    });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  cutout.addEventListener('pointermove', event => { poemPointer={x:event.clientX,y:event.clientY}; if (!titleFrame) titleFrame=requestAnimationFrame(animateSectionHeading); });
  cutout.addEventListener('pointerleave', () => { poemPointer=null; if (!titleFrame) titleFrame=requestAnimationFrame(animateSectionHeading); });
  sectionDialog.querySelector('.type-poem-next').addEventListener('click',()=>sectionDialog.scrollTo({top:window.innerHeight*4,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  document.fonts.load('48px "FE Hero Cyrillic"').then(()=>{poemWidth=0;if(sectionDialog.open) animateSectionHeading();});
  const sectionHeading = sectionDialog.querySelector('#section-title');
  let titleFrame = 0;
  let introTimer = 0, introStartScroll = null, introStartedAt = null;
  function animateSectionHeading() {
    titleFrame = 0;
    toTopButton.hidden = sectionDialog.scrollTop < window.innerHeight * .5;
    const introReduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const dockScroll = window.innerHeight * .85;
    const introThreshold = window.innerHeight * 4;
    if (sectionDialog.scrollTop < introThreshold) {
      clearTimeout(introTimer); introTimer = 0; introStartScroll = null; introStartedAt = null;
    } else if (introStartScroll === null && !introTimer && sectionDialog.open) {
      introTimer = setTimeout(() => {
        introTimer = 0;
        introStartScroll = Math.max(sectionDialog.scrollTop, introThreshold);
        introStartedAt = performance.now();
        animateSectionHeading();
      }, 60);
    }
    const introElapsed = introStartedAt === null ? -1 : performance.now() - introStartedAt - 500;
    const introProgress = introElapsed < 0 ? 0 : Math.min(1, introElapsed / Math.max(1,introDuration));
    const panelElapsed = introStartedAt === null ? -1 : performance.now() - introStartedAt;
    const panelEntry = introReduced ? 1 : Math.min(1, Math.max(0, panelElapsed / 500));
    const panelEase = panelEntry * panelEntry * (3 - 2 * panelEntry);
    intro.parentElement.style.transform = ''; 
    intro.style.opacity = String(panelEase);
    introWords.forEach(word => {
      const clarity = introReduced ? 1 : Math.min(1, Math.max(0, (introElapsed - word.start) / 240));
      word.element.style.opacity = String(.1 + clarity * .9);
      word.element.style.filter = `blur(${(1 - clarity) * 3}px)`;
    });
    introEffects.forEach(({element, kind, start, revealEnd}) => {
      const elapsed = introElapsed - start;
      if (kind !== 'hint') {
        const reveal = Math.min(1, Math.max(0, elapsed / 260));
        const settle = Math.min(1, Math.max(0, (introElapsed - revealEnd - 350) / 650));
        const strength = introReduced ? 0 : reveal * (1 - settle);
        element.style.setProperty('--demo-strength', strength);
        element.style.setProperty('--demo-original-opacity', introReduced ? 1 : settle);
        element.classList.toggle('is-pressed', kind === 'button' && elapsed >= 280 && introElapsed < revealEnd + 350);
      }
      if (kind === 'hint') {
        const oval = element.querySelector('ellipse');
        const draw = Math.min(1, Math.max(0, elapsed / 850));
        oval.style.strokeDashoffset = String(100 * (1 - draw));
        oval.style.opacity = String(introReduced || elapsed < 0 ? 0 : Math.min(1, Math.max(0, (1450 - elapsed) / 400)));
      }
    });
    let poemRunning = false;
    if (sectionDialog.classList.contains('is-type')) {
      let scroll = sectionDialog.scrollTop / window.innerHeight;
      if (scroll >= .85 && poemStartedAt === null) poemStartedAt = performance.now();
      layoutPoem();
      const revealComplete = introReduced || (poemStartedAt !== null && performance.now()-poemStartedAt >= poemLayout.length*55+200);
      if (!revealComplete && scroll > 3) { sectionDialog.scrollTop=window.innerHeight*3; scroll=3; }
      if (scroll < .85) poemStartedAt = null;
      else if (poemStartedAt === null) poemStartedAt = performance.now();
      const poemElapsed = poemStartedAt === null ? -10000 : performance.now()-poemStartedAt;
      const blackExit = Math.min(1,Math.max(0,(scroll-3)/1));
      cutout.style.opacity = '1';
      cutout.style.transform = `translate3d(0,${-blackExit*100}%,0)`;
      cutout.style.pointerEvents = scroll >= .85 && scroll < 3.8 ? 'auto' : 'none';
      const hideSliders = scroll < .85 || scroll >= 4;
      if (poemSliders.hidden !== hideSliders) poemWidth = 0;
      poemSliders.hidden = hideSliders;
      poemSliders.style.transform = `translate3d(0,${-blackExit*window.innerHeight}px,0)`;
      if (scroll < 4) drawPoem(poemElapsed,introReduced && scroll >= .85);
      poemRunning = scroll >= .85 && scroll < 4 && poemElapsed < poemLayout.length*55+200;
      poemControls.hidden = scroll < .85 || scroll >= 3 || (!introReduced && poemElapsed < poemLayout.length*55+200);
      const imageHeight = sectionDialog.clientWidth * 1490 / 1199;
      const imageTravel = Math.max(0,imageHeight-sectionDialog.clientHeight);
      const backgroundProgress = 0;
      sectionDialog.style.backgroundPosition = `center ${-backgroundProgress*imageTravel}px`;
      sectionDialog.style.setProperty('--type-page-height', `${window.innerHeight*5}px`);
      const catalogProgress = Math.min(1,Math.max(0,(scroll-3.65)/.35));
      const catalog = intro.parentElement;
      sectionDialog.querySelector('.catalog-dark-background').style.opacity = scroll > 3 ? '1' : '0';
      catalog.style.visibility = catalogProgress > 0 ? 'visible' : 'hidden';
      catalog.style.opacity = String(catalogProgress);
      catalog.style.setProperty('--catalog-offset', `${(1-catalogProgress)*24}px`);
      catalog.inert = catalogProgress < 1;
      intro.style.opacity = '1';
    } else {
      sectionDialog.style.backgroundPosition = '';
    }
    if (!sectionDialog.classList.contains('is-type') || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      sectionHeading.style.transform = '';
      sectionHeading.style.opacity = '';
      const span = sectionHeading.querySelector('span');
      if (span) { span.style.transform = ''; span.style.opacity = ''; }
      return;
    }
    const titleText = sectionHeading.querySelector('span');
    if (!titleText) return;
    const progress = Math.min(1, sectionDialog.scrollTop / (window.innerHeight * .85));
    const eased = progress * progress * (3 - 2 * progress);
    const headingStyle = getComputedStyle(sectionHeading);
    const baseTop = parseFloat(headingStyle.paddingTop);
    const baseLeft = parseFloat(headingStyle.paddingLeft);
    const smallSize = window.innerWidth < 650 ? 17 : 23;
    const scale = 1 + (smallSize / parseFloat(headingStyle.fontSize) - 1) * eased;
    titleText.style.left = `${baseLeft}px`;
    titleText.style.top = `${baseTop}px`;
    titleText.style.transformOrigin = 'top left';
    titleText.style.transform = `translate3d(0,${(10 - baseTop) * eased}px,0) scale(${scale})`;
    titleText.style.opacity = '1';
    if ((poemRunning || (introStartedAt !== null && (introProgress < 1 || panelElapsed < 500))) && sectionDialog.open && !titleFrame) titleFrame = requestAnimationFrame(animateSectionHeading);

  }
  sectionDialog.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? sectionDialog.clientHeight : 1;
    sectionDialog.scrollTop += event.deltaY * unit;
  }, {passive:false});
  sectionDialog.addEventListener('scroll', () => { if (!titleFrame) titleFrame = requestAnimationFrame(animateSectionHeading); }, { passive:true });
  window.addEventListener('resize', animateSectionHeading);
  sectionDialog.querySelector('.section-close').addEventListener('click', async () => {
    if (sectionTransitioning) return;
    sectionTransitioning = true;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const curtain = document.createElement('div');
    curtain.className = 'section-transition'; curtain.style.opacity = '1';
    curtain.setAttribute('aria-hidden','true'); document.body.append(curtain);
    try {
      await sectionDialog.animate([{opacity:1},{opacity:0}],{duration:reduced ? 150 : 350,easing:'ease-in',fill:'forwards'}).finished;
      sectionDialog.close();
      sectionDialog.getAnimations().forEach(animation => animation.cancel());
      await curtain.animate([{opacity:1},{opacity:0}],{duration:reduced ? 150 : 500,easing:'ease-out',fill:'forwards'}).finished;
    } finally { curtain.remove(); sectionTransitioning = false; }
  });
  sectionDialog.addEventListener('cancel', event => event.preventDefault());
  sectionDialog.addEventListener('close', () => { clearTimeout(introTimer); introTimer = 0; introStartScroll = null; introStartedAt = null; poemStartedAt = null; document.body.classList.remove('section-open'); });
  const audio = document.querySelector('#street-audio');
  const soundButton = document.querySelector('.sound-toggle');
  let soundEnabled = false, lightLevel = 0, currentVolume = 0, audioFrame = 0;
  audio.volume = 0;
  function fadeAudio() {
    const desired = soundEnabled ? lightLevel * .35 : 0;
    currentVolume += (desired - currentVolume) * .045;
    if (Math.abs(desired - currentVolume) < .001) currentVolume = desired;
    audio.volume = currentVolume;
    if (currentVolume !== desired) audioFrame = requestAnimationFrame(fadeAudio);
    else { audioFrame = 0; if (!soundEnabled) audio.pause(); }
  }
  function updateAudio() { if (!audioFrame) audioFrame = requestAnimationFrame(fadeAudio); }
  function setSoundLabel(label) {
    soundButton.setAttribute('aria-label', label);
    soundButton.title = label;
  }
  soundButton.addEventListener('click', async () => {
    if (soundEnabled) {
      soundEnabled = false;
      soundButton.setAttribute('aria-pressed', 'false');
      setSoundLabel('Включить звук улицы');
      updateAudio();
      return;
    }
    try {
      await audio.play();
      soundEnabled = true;
      soundButton.setAttribute('aria-pressed', 'true');
      setSoundLabel('Выключить звук улицы');
      updateAudio();
    } catch { setSoundLabel('Повторить включение звука'); }
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const PORTAL = { x: 0.5349, y: 0.4925 };
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => value * value * (3 - 2 * value);
  const phase = (value, start, end) => clamp((value - start) / (end - start));
  let target = 0, scheduled = false;

  function seek() {
    if (video.readyState < 2 || video.seeking || !Number.isFinite(target)) return;
    if (Math.abs(video.currentTime - target) > 0.018) video.currentTime = target;
  }
  function update() {
    scheduled = false;
    const w = window.innerWidth, h = window.innerHeight;
    const t = Math.max(0, -story.getBoundingClientRect().top / h);
    const reduced = reducedMotion.matches;
    // Preserve the previous intro's 5.5-screen scroll length and original scale.
    const progress = clamp(t / 5.5);
    const growth = phase(progress, 0, .62);
    const flight = smooth(phase(progress, .70, .98));
    const x = (.5 - PORTAL.x) * composition.offsetWidth * flight;
    const y = (.5 - PORTAL.y) * composition.offsetHeight * flight;
    composition.style.transformOrigin = `${PORTAL.x * 100}% ${PORTAL.y * 100}%`;
    composition.style.transform = `translate3d(${x}px,${y}px,0) scale(${Math.pow(240, flight)})`;
    composition.style.visibility = t > 5.55 || reduced ? 'hidden' : 'visible';
    hint.style.opacity = String(reduced ? 0 : 1 - smooth(phase(progress, 0, .12)));
    hint.setAttribute('aria-hidden', reduced || progress > .12 ? 'true' : 'false');
    target = growth * Math.max(0, (video.duration || 0) - .04);
    seek();

    const light = reduced ? 1 : smooth(phase(t, 5.05, 6.80));
    storefront.style.opacity = String(light);
    // Match the contained image, including the black bars on narrow screens.
    const ratio = (storefrontImage.naturalWidth || 1672) / (storefrontImage.naturalHeight || 941);
    const artWidth = Math.min(w, h * ratio);
    windowLife.style.width = `${artWidth}px`;
    windowLife.style.height = `${artWidth / ratio}px`;
    objects.style.width = `${artWidth}px`;
    objects.style.height = `${artWidth / ratio}px`;
    objects.inert = light < .85;
    if (objects.inert) objects.classList.remove('has-highlight');
    objects.classList.toggle('is-ready', light >= .85);
    storefront.classList.toggle('is-alive', light > .1 && !reduced && !document.hidden);
    const showSound = reduced || t >= 5.55;
    soundButton.hidden = !showSound;
    soundButton.disabled = !showSound;
    lightLevel = light;
    updateAudio();
    storefront.setAttribute('aria-hidden', light < .05 ? 'true' : 'false');

  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
  video.addEventListener('loadeddata', () => { video.pause(); schedule(); });
  video.addEventListener('loadedmetadata', schedule);
  storefrontImage.addEventListener('load', schedule);
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => { hint.textContent = 'Не удалось загрузить видео. Обновите страницу.'; });
  window.addEventListener('scroll', schedule, { passive:true });
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  // The return link lands at the already-lit storefront, not at the start of the intro.
  function showStorefrontFromLink() {
    if (location.hash !== '#storefront') return;
    if (!reducedMotion.matches) scrollTo({top:Math.ceil(innerHeight*6.8),behavior:'instant'});
    schedule();
  }
  window.addEventListener('hashchange', showStorefrontFromLink);
  if(location.hash==='#storefront') requestAnimationFrame(showStorefrontFromLink);
  schedule();
})();
