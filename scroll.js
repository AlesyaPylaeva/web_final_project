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
  const chapterPages = new Map([
    ['Графика и изображения', 'graphics/index.html'],
    ['О бренде и голос', 'brand-voice/index.html'],
    ['Логотип', 'logo/index.html']
  ]);
  let sectionTransitioning = false;
  sections.forEach(([name, x, y, width, height, description], index) => {
    const target = chapterPages.get(name);
    const button = document.createElement(target ? 'a' : 'button');
    button.className = 'brand-object';
    if (target) button.href = target;
    else button.type = 'button';
    button.style.cssText = `--x:${x}%;--y:${y}%;--w:${width}%;--h:${height}%;--delay:${index * .23}s`;
    button.setAttribute('aria-label', name);
    if (!target) button.setAttribute('aria-haspopup', 'dialog');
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
    if (!target) button.addEventListener('click', async () => {
      if (sectionTransitioning) return;
      sectionTransitioning = true;
      const titleText = document.createElement('span');
      titleText.textContent = name;
      sectionDialog.querySelector('h2').replaceChildren(titleText);
      sectionDialog.querySelector('.section-description').textContent = description;
      const isType = index === 3;
      sectionDialog.classList.toggle('is-type', isType);
      sectionDialog.classList.toggle('is-color', name === 'Цвет');
      sectionDialog.classList.toggle('is-motion', name === 'Интерфейс и движение');
      sectionDialog.querySelector('.motion-chapter').hidden = name !== 'Интерфейс и движение';
      combinationSettledAt=null;
      colorOpeningPlayed=false; colorCopy.classList.remove('is-revealing');
      sectionDialog.classList.remove('meadow-introducing');
      meadow.classList.remove('has-pointer','has-interacted');
      meadowUnlockAt=Infinity;cardStack.classList.remove('is-visible');
      clearTimeout(stackClearTimer);stackSessionActive=false;
      cardHistory.splice(0).forEach(entry=>entry.node?.remove());pinnedFlower=null;
      sectionDialog.classList.remove('is-color-docked'); lastColorWheelEvent=-Infinity;
      sectionDialog.querySelector('.typography').hidden = !isType;
      sectionDialog.querySelector('.color-chapter').hidden = name !== 'Цвет';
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
          {translate:`0 ${window.innerHeight*.55}px`,opacity:0},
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
  // Pantone FHI TCX screen approximations, in clockwise hue order.
  const wheelColors = [["Golden Palm", "#AA8805", "17-0839 TCX"], ["Cinnamon Stick", "#9B4722", "18-1345 TCX"], ["Red Dahlia", "#7D2027", "19-1555 TCX"], ["Sangria", "#982551", "19-2047 TCX"], ["Dark Purple", "#582147", "19-2524 TCX"], ["Royal Purple", "#603F83", "19-3642 TCX"], ["Deep Blue", "#44377D", "19-3847 TCX"], ["Classic Blue", "#0F4C81", "19-4052 TCX"], ["Deep Teal", "#18454B", "19-4914 TCX"], ["Evergreen", "#11574A", "19-5420 TCX"], ["Hunter Green", "#335749", "19-5511 TCX"], ["Martini Olive", "#716A4D", "18-0625 TCX"]];
  const wheelRing = sectionDialog.querySelector('.color-wheel-ring');
  const svgNS = 'http://www.w3.org/2000/svg';
  const wheelStep = 360 / wheelColors.length;
  const wheelPoint = (radius, degrees) => {
    const angle = (degrees - 90) * Math.PI / 180;
    return [310 + radius * Math.cos(angle), 310 + radius * Math.sin(angle)];
  };
  wheelColors.forEach(([name, hex], index) => {
    const start = index * wheelStep - wheelStep / 2 + .18;
    const end = start + wheelStep - .36;
    const a = wheelPoint(255,start), b = wheelPoint(255,end);
    const c = wheelPoint(104,end), d = wheelPoint(104,start);
    const wedge = document.createElementNS(svgNS,'path');
    wedge.setAttribute('d',`M${a} A255 255 0 0 1 ${b} L${c} A104 104 0 0 0 ${d} Z`);
    wedge.setAttribute('fill',hex);
    const title = document.createElementNS(svgNS,'title');
    title.textContent = `${name} ${hex}`;
    wedge.append(title); wheelRing.append(wedge);
  });
  let wheelTurns = 0, wheelBusy = false, colorOpeningPlayed = false;
  let wheelAnimation = null, lastColorWheelEvent = -Infinity;
  const colorCopy = sectionDialog.querySelector('.color-word-reveal');
  let colorWordIndex = 0;
  colorCopy.querySelectorAll('p').forEach(p=>{
    const words=p.textContent.split(/\s+/); p.replaceChildren();
    words.forEach((word,index)=>{
      const span=document.createElement('span');span.textContent=word;
      span.style.setProperty('--word-delay',`${colorWordIndex++ * 180}ms`);
      p.append(span);if(index<words.length-1)p.append(' ');
    });
  });
  function displayWheelColor(index) {
    const [name,hex,code]=wheelColors[index];
    const card=sectionDialog.querySelector('.wheel-current');
    card.style.backgroundColor=hex;
    sectionDialog.querySelector('.wheel-color-name').textContent=name;
    sectionDialog.querySelector('.wheel-color-code').textContent=code;
    sectionDialog.querySelector('.wheel-color-hex').textContent=hex;
  }
  async function spinColorWheel() {
    if(wheelBusy)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
    wheelBusy=true;
    const currentIndex=wheelTurns % wheelColors.length;
    // Always land on a different sector; avoid an apparently unchanged result.
    const randomIndex=(currentIndex+1+Math.floor(Math.random()*(wheelColors.length-1))) % wheelColors.length;
    const nextTurns=wheelTurns+wheelColors.length*2+(randomIndex-currentIndex+wheelColors.length)%wheelColors.length;
    try {
      if(!reduced) {
        wheelAnimation=wheelRing.animate([
          {transform:`rotate(${-wheelTurns * wheelStep}deg)`},
          {transform:`rotate(${-nextTurns * wheelStep}deg)`}
        ],{duration:1000,easing:'cubic-bezier(.12,.66,.16,1)',fill:'forwards'});
        await wheelAnimation.finished;
      }
      wheelTurns=nextTurns;
      wheelRing.style.transform=`rotate(${-wheelTurns * wheelStep}deg)`;
      wheelAnimation?.cancel();wheelAnimation=null;
      displayWheelColor(randomIndex);
    } catch {} finally {wheelBusy=false;}
  }
  displayWheelColor(0);
  sectionDialog.querySelector('.color-wheel-turn').addEventListener('click',spinColorWheel);
  const meadow=sectionDialog.querySelector('.flower-meadow');
  // Each SVG is a viewport onto one flower in the supplied transparent sheet.
  const meadowFlowers=[
    ['Гладиолус','Burgundy','#760E29','gladiolus'],
    ['Калла','Rose','#D48299','calla'],
    ['Коробочка лотоса','Olive','#87933D','lotus-pod'],
    ['Орхидея','Golden Yellow','#D9AF28','orchid'],
    ['Ирис','Deep Violet','#482052','iris'],
    ['Стрелиция','Amber','#D88617','strelitzia'],
    ['Гортензия','Indigo','#344F92','hydrangea'],
    ['Дельфиниум','Sky Blue','#8AB4CC','delphinium'],
    ['Георгин','Crimson','#9E1934','dahlia'],
    ['Брассика','Forest Green','#52683A','brassica']
  ];
  let combinationSettledAt=null, combinationFadeFrame=0;
  let pinnedFlower=null, meadowUnlockAt=0;
  const cardStack=document.createElement('div');cardStack.className='meadow-card-stack';
  const liveCard=sectionDialog.querySelector('.meadow-caption');
  liveCard.before(cardStack);cardStack.append(liveCard);
  const cardHistory=[];
  let stackSessionActive=false,stackClearTimer=0;
  function clearCardHistory(){
    cardHistory.splice(0).forEach(entry=>entry.node?.remove());
    liveCard.style.removeProperty('--card-angle');liveCard.style.removeProperty('--card-x');liveCard.style.removeProperty('--card-y');
  }
  function stackFlowerCard(index) {
    clearTimeout(stackClearTimer);
    if(!stackSessionActive){clearCardHistory();stackSessionActive=true;}
    cardStack.classList.add('is-visible');
    if(cardHistory.length && cardHistory[cardHistory.length-1].index===index)return;
    if(cardHistory.length) {
      const snapshot=liveCard.cloneNode(true);
      snapshot.removeAttribute('aria-live');snapshot.setAttribute('aria-hidden','true');
      snapshot.classList.add('meadow-card-snapshot');
      cardStack.insertBefore(snapshot,liveCard);
      cardHistory[cardHistory.length-1].node=snapshot;
    }
    cardHistory.push({index,node:null});
    const depth=cardHistory.length-1;
    liveCard.style.setProperty('--card-angle',`${[0,-2.5,2,-1.5,3,-2,1.5,-3,1,2.5][depth%10]}deg`);
    liveCard.style.setProperty('--card-x',`${[0,-15,18,-8,12,-18,7,20,-10,4][depth%10]}px`);
    liveCard.style.setProperty('--card-y',`${[0,8,-10,13,-6,4,-12,9,-3,6][depth%10]}px`);
    liveCard.style.zIndex=String(depth+1);
  }
  const flowerButtons=meadowFlowers.map(([name,shade,hex,asset],i)=>{
    const button=document.createElement('button');button.type='button';button.className='meadow-flower';
    button.style.setProperty('--flower-height',`${[39,29,32,29,27,37,36,34,29,30][i]}vh`);
    button.style.setProperty('--wave-delay',`${i*120}ms`);
    button.setAttribute('aria-label',`${name}, ${shade}, ${hex}`);button.setAttribute('aria-pressed','false');
    const longStem=document.createElement('img');
    longStem.className='long-stem-flower';longStem.src=`assets/meadow-long/${asset}.png?v=96`;
    longStem.alt='';longStem.draggable=false;button.append(longStem);
    const show=()=>{if(performance.now()<meadowUnlockAt)return;stackFlowerCard(i);const caption=liveCard;caption.classList.add('is-visible');const matches={gladiolus:['19-1555 TCX','Red Dahlia','#7D2027'],calla:['17-1930 TCX','Chateau Rose','#D2738F'],'lotus-pod':['18-0625 TCX','Martini Olive','#716A4D'],orchid:['17-0839 TCX','Golden Palm','#AA8805'],iris:['19-3642 TCX','Royal Purple','#603F83'],strelitzia:['18-1345 TCX','Cinnamon Stick','#9B4722'],hydrangea:['19-4052 TCX','Classic Blue','#0F4C81'],delphinium:['15-4030 TCX','Cerulean','#9BB7D4'],dahlia:['19-2047 TCX','Sangria','#982551'],brassica:['19-5511 TCX','Hunter Green','#335749']};
      const [code,colorName,colorHex]=matches[asset];
      liveCard.querySelector('.meadow-flower-name').textContent=code;liveCard.querySelector('.meadow-shade').textContent=colorName;liveCard.querySelector('.meadow-hex').textContent=colorHex;caption.style.setProperty('--flower-color',colorHex);};
    button.addEventListener('meadowselect',show);button.addEventListener('focus',()=>{if(performance.now()<meadowUnlockAt)return;show();waveFlowers(i);});
    button.addEventListener('click',()=>{if(performance.now()<meadowUnlockAt)return;pinnedFlower=pinnedFlower===i?null:i;flowerButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===pinnedFlower)));show();});
    meadow.append(button);return button;
  });
  function waveFlowers(index){flowerButtons.forEach((button,i)=>{const strength=Math.exp(-Math.pow((i-index)/1.3,2));button.style.setProperty('--flower-scale',1+strength*.23);button.style.setProperty('--flower-lift',`${-strength*38}px`);});}
  meadow.addEventListener('pointermove',event=>{
    if(performance.now()<meadowUnlockAt)return;
    meadow.classList.add('has-pointer','has-interacted');
    const bounds=meadow.getBoundingClientRect();
    const position=Math.max(0,Math.min(flowerButtons.length-1,(event.clientX-bounds.left)/bounds.width*flowerButtons.length-.5));
    waveFlowers(position);
    flowerButtons[Math.round(position)].dispatchEvent(new Event('meadowselect'));
  });
  meadow.addEventListener('pointerleave',()=>{
    meadow.classList.remove('has-pointer');
    waveFlowers(-100);pinnedFlower=null;
    flowerButtons.forEach(button=>button.setAttribute('aria-pressed','false'));
    stackSessionActive=false;
    cardStack.classList.remove('is-visible');
    clearTimeout(stackClearTimer);
    stackClearTimer=setTimeout(()=>{if(!stackSessionActive)clearCardHistory();},450);
  });

  const chameleonScene=sectionDialog.querySelector('.color-next-block');
  const chameleonBase=chameleonScene.querySelector('.color-chameleon');
  const pairings=[
    ['Розовый и лесной','#FEB6C6','#2B4321'],
    ['Жёлтый и фиолетовый','#FFEB55','#3C1950'],
    ['Оранжевый и индиго','#FC8C12','#1B1E76'],
    ['Голубой и гранатовый','#BDE0FF','#51000E'],
    ['Вишня и матча','#780F0F','#ACC048']
  ];
  const colorReflection=document.createElement('div');colorReflection.className='color-reflection';
  const reflectionParagraphs=[
    'Цвет говорит раньше слов. Ещё до того, как мы различим детали, он рождает первое чувство — и становится ключом ко всему, что откроется дальше.',
    'В глубоких оттенках мы видим не печаль, а внутреннюю полноту. Чувства, которым не всегда находится название. Тихое узнавание себя. Красоту, которая раскрывается, когда перестаёшь спешить.',
    'Эта глубина приглашает задержать взгляд — и почувствовать больше, чем видно с первого взгляда.'
  ];
  let reflectionWord=0;
  reflectionParagraphs.forEach(text=>{const p=document.createElement('p');text.split(/\s+/).forEach((word,i)=>{if(i)p.append(' ');const span=document.createElement('span');span.textContent=word;span.style.setProperty('--reveal-delay',`${reflectionWord++*110}ms`);p.append(span);});colorReflection.append(p);});
  chameleonScene.append(colorReflection);
  const bouquetCard=document.createElement('figure');bouquetCard.className='pairing-bouquet-card';
  bouquetCard.style.setProperty('--pair-glass',pairings[0][1]);
  const bouquetPhoto=document.createElement('video');bouquetPhoto.src='assets/pairing-bouquet-animation.mp4';bouquetPhoto.autoplay=true;bouquetPhoto.loop=true;bouquetPhoto.muted=true;bouquetPhoto.playsInline=true;bouquetPhoto.setAttribute('aria-label','Анимация букета');
  bouquetCard.append(bouquetPhoto);chameleonScene.append(bouquetCard);
  const pairingControls=document.createElement('div');pairingControls.className='chameleon-pairings';
  pairingControls.setAttribute('role','group');pairingControls.setAttribute('aria-label','Сочетания цветов хамелеона');
  const coloredChameleon=chameleonBase.cloneNode();coloredChameleon.classList.add('chameleon-recolored');coloredChameleon.alt='';chameleonScene.append(coloredChameleon);
  let pairingRequest=0;
  const rgb=hex=>hex.slice(1).match(/../g).map(value=>parseInt(value,16));
  async function recolorChameleon(pair,index){
    const request=++pairingRequest;
    await chameleonBase.decode();if(request!==pairingRequest)return;
    if(index<5){
      const next=chameleonBase.cloneNode();next.classList.add('chameleon-recolored');next.alt='';
      next.src=['assets/color-chameleon.png','assets/color-chameleon-purple-yellow.png','assets/color-chameleon-orange-indigo.png','assets/color-chameleon-blue-garnet.png','assets/color-chameleon-cherry-matcha.png'][index];next.style.opacity='0';
      chameleonScene.insertBefore(next,pairingControls);await next.decode();
      if(request!==pairingRequest){next.remove();return;}
      const old=[...chameleonScene.querySelectorAll('.chameleon-recolored')].filter(el=>el!==next);
      const previous=old.length?old:[chameleonBase];
      await Promise.all([
        next.animate([{opacity:0},{opacity:1}],{duration:650,fill:'forwards',easing:'ease-in-out'}).finished,
        ...previous.map(el=>el.animate([{opacity:getComputedStyle(el).opacity},{opacity:0}],{duration:650,fill:'forwards',easing:'ease-in-out'}).finished)
      ]);
      next.style.opacity='1';chameleonBase.style.opacity='0';old.forEach(el=>el.remove());return;
    }

    const canvas=document.createElement('canvas');canvas.width=chameleonBase.naturalWidth;canvas.height=chameleonBase.naturalHeight;
    const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(chameleonBase,0,0);
    const pixels=ctx.getImageData(0,0,canvas.width,canvas.height),a=rgb(pair[1]),b=rgb(pair[2]);
    for(let i=0;i<pixels.data.length;i+=4){
      const r=pixels.data[i],g=pixels.data[i+1],bl=pixels.data[i+2];
      if(!pixels.data[i+3])continue;
      const pink=r>g*1.22 && bl>g*.93;
      const green=g>r*.93 && g>bl*1.18;
      if(!pink&&!green)continue;
      const target=pink?a:b;
      const light=(r*.2126+g*.7152+bl*.0722)/255;
      const targetLight=(target[0]*.2126+target[1]*.7152+target[2]*.0722)/255;
      const factor=.45+light*.9;
      for(let c=0;c<3;c++)pixels.data[i+c]=Math.min(255,target[c]*factor+Math.max(0,light-.65)*75);
    }
    ctx.putImageData(pixels,0,0);
    const next=coloredChameleon.cloneNode();next.src=canvas.toDataURL();next.style.opacity='0';chameleonScene.insertBefore(next,pairingControls);
    await next.decode();if(request!==pairingRequest){next.remove();return;}
    const old=[...chameleonScene.querySelectorAll('.chameleon-recolored')].filter(el=>el!==next);
    const duration=matchMedia('(prefers-reduced-motion: reduce)').matches?0:650;
    await next.animate([{opacity:0},{opacity:1}],{duration,fill:'forwards',easing:'ease-in-out'}).finished;
    next.style.opacity='1';old.forEach(el=>el.remove());
  }
  coloredChameleon.remove();
  pairings.forEach((pair,index)=>{
    const button=document.createElement('button');button.type='button';button.className='chameleon-pair';button.style.background='transparent';
    const swatch=document.createElementNS(svgNS,'svg');swatch.setAttribute('viewBox','0 0 100 100');swatch.setAttribute('aria-hidden','true');
    const leftHalf=document.createElementNS(svgNS,'path');leftHalf.setAttribute('d','M50 1 A49 49 0 0 0 50 99 Z');leftHalf.setAttribute('fill',pair[1]);
    const rightHalf=document.createElementNS(svgNS,'path');rightHalf.setAttribute('d','M50 1 A49 49 0 0 1 50 99 Z');rightHalf.setAttribute('fill',pair[2]);
    swatch.append(leftHalf,rightHalf);button.append(swatch);
    button.setAttribute('aria-label',`${pair[0]}: ${pair[1]} и ${pair[2]}`);button.title=pair[0];button.setAttribute('aria-pressed',String(index===0));
    button.addEventListener('click',()=>{bouquetCard.style.setProperty('--pair-glass',pair[1]);pairingControls.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));recolorChameleon(pair,index);});
    pairingControls.append(button);
  });
  chameleonScene.append(pairingControls);
  const surfaces=sectionDialog.querySelector('.color-surfaces');
  const surfacePicker=surfaces.querySelector('.surfaces-picker');
  const surfaceImages=['assets/pairing-bouquet-preview.jpg','assets/bouquet-yellow-purple.png','assets/bouquet-orange-indigo.png','assets/bouquet-blue-garnet.png','assets/bouquet-cherry-matcha.png'];
  function selectSurfacePair(index){
    const pair=pairings[index];
    surfaces.style.setProperty('--surface-accent',pair[1]);
    surfaces.style.setProperty('--surface-secondary',pair[2]);
    surfaces.querySelectorAll('.surfaces-grid img').forEach(img=>{img.src=surfaceImages[index];img.alt=`Применение сочетания: ${pair[0]}`;});
    surfacePicker.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  pairings.forEach((pair,i)=>{
    const b=document.createElement('button');
    b.className='surface-palette-pair';
    b.style.setProperty('--angle',`${i*72}deg`);
    const pairSvg=document.createElementNS(svgNS,'svg');pairSvg.setAttribute('viewBox','0 0 100 100');pairSvg.setAttribute('aria-hidden','true');
    const first=document.createElementNS(svgNS,'path');first.setAttribute('d','M50 1 A49 49 0 0 0 50 99 Z');first.setAttribute('fill',pair[1]);
    const second=document.createElementNS(svgNS,'path');second.setAttribute('d','M50 1 A49 49 0 0 1 50 99 Z');second.setAttribute('fill',pair[2]);
    pairSvg.append(first,second);b.append(pairSvg);
    b.setAttribute('aria-label',pair[0]);b.title=pair[0];
    b.addEventListener('click',()=>selectSurfacePair(i));surfacePicker.append(b);
  });
  selectSurfacePair(0);
  const toTopButton = sectionDialog.querySelector('.section-to-top');
  toTopButton.addEventListener('click', () => sectionDialog.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}));
  const catalogSurface = sectionDialog.querySelector('.font-catalog');
  catalogSurface.addEventListener('wheel', event => {
    if (event.ctrlKey) return;
    // Fixed panels must scroll the chapter rather than the locked document behind it.
    event.preventDefault();
    if(false && sectionDialog.classList.contains('is-color-docked') && event.deltaY>0) {
      const now=performance.now(),newGesture=now-lastColorWheelEvent>220;
      lastColorWheelEvent=now;
      if(newGesture)spinColorWheel();
      return;
    }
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
  const typingAudio=new Audio('assets/typography-typewriter.mp3');
  typingAudio.loop=true;typingAudio.volume=0;
  let typingTarget=0,typingFrame=0;
  function fadeTyping(){
    typingFrame=0;
    typingAudio.volume+=(typingTarget-typingAudio.volume)*.07;
    if(Math.abs(typingTarget-typingAudio.volume)<.002)typingAudio.volume=typingTarget;
    if(typingAudio.volume!==typingTarget)typingFrame=requestAnimationFrame(fadeTyping);
    else if(!typingTarget)typingAudio.pause();
  }
  function setTyping(active){
    const next=active?.32:0;if(next===typingTarget)return;
    typingTarget=next;
    if(active){typingAudio.currentTime=0;typingAudio.play().catch(()=>{});}
    if(!typingFrame)typingFrame=requestAnimationFrame(fadeTyping);
  }
  sectionDialog.addEventListener('close',()=>setTyping(false));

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
    ctx.fillStyle = '#121111'; ctx.fillRect(0,0,poemWidth,poemHeight);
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
    const surfacesUnlocked=combinationSettledAt!==null && performance.now()-combinationSettledAt>=1300;
    if(sectionDialog.classList.contains('is-color') && !surfacesUnlocked && sectionDialog.scrollTop>window.innerHeight*2.6)sectionDialog.scrollTop=window.innerHeight*2.6;
    const surfacesProgress=Math.min(1,Math.max(0,(sectionDialog.scrollTop/window.innerHeight-2.6)/.8));
    surfaces.classList.toggle('is-visible',sectionDialog.classList.contains('is-color') && surfacesProgress>0);
    surfaces.style.setProperty('--surfaces-y',`${(1-surfacesProgress)*100}vh`);
    surfaces.inert=surfacesProgress<.99;
    chameleonScene.style.opacity=String(1-surfacesProgress);

    if(sectionDialog.classList.contains('is-color') && performance.now()<meadowUnlockAt && sectionDialog.scrollTop>window.innerHeight) {
      sectionDialog.scrollTop=window.innerHeight;
    }
    if(sectionDialog.classList.contains('is-color') && sectionDialog.scrollTop < dockScroll * .8 && colorOpeningPlayed) {
      colorOpeningPlayed=false;
      sectionDialog.classList.remove('meadow-introducing');
      meadow.classList.remove('has-pointer');
      meadowUnlockAt=Infinity;
      cardStack.classList.remove('is-visible');
      clearTimeout(stackClearTimer);stackSessionActive=false;clearCardHistory();
      pinnedFlower=null;waveFlowers(-100);
      flowerButtons.forEach(button=>button.setAttribute('aria-pressed','false'));
    }

    const skyProgress = Math.min(1,Math.max(0,sectionDialog.scrollTop / dockScroll));
    const skyEase = skyProgress * skyProgress * (3 - 2 * skyProgress);
    const meadowExit = Math.min(1,Math.max(0,(sectionDialog.scrollTop/window.innerHeight-1.12)/1.05));
    const meadowExitEase = meadowExit*meadowExit*(3-2*meadowExit);
    const combinationScroll=sectionDialog.scrollTop/window.innerHeight;
    if(combinationScroll<2.45)combinationSettledAt=null;
    else if(combinationSettledAt===null)combinationSettledAt=performance.now();
    const combinationElapsed=combinationSettledAt===null?0:performance.now()-combinationSettledAt;
    const combinationOpacity=Math.min(1,Math.max(0,(combinationScroll-1.8)/.12))*Math.max(0,1-Math.max(0,combinationElapsed-1000)/300);
    if(sectionDialog.open && sectionDialog.classList.contains('is-color') && combinationSettledAt!==null && combinationElapsed<1300 && !combinationFadeFrame) {
      combinationFadeFrame=requestAnimationFrame(()=>{combinationFadeFrame=0;animateSectionHeading();});
    }
    sectionDialog.style.setProperty('--combinations-intro-opacity',combinationOpacity);
    pairingControls.classList.toggle('is-ready',sectionDialog.classList.contains('is-color') && combinationSettledAt!==null && combinationElapsed>=1300);
    pairingControls.inert=!(sectionDialog.classList.contains('is-color') && combinationSettledAt!==null && combinationElapsed>=1300);
    bouquetCard.classList.toggle('is-ready',pairingControls.classList.contains('is-ready'));
    colorReflection.classList.toggle('is-ready',pairingControls.classList.contains('is-ready'));
    const chameleonProgress=Math.min(1,Math.max(0,(sectionDialog.scrollTop/window.innerHeight-1.8)/.65));
    const chameleonEase=chameleonProgress*chameleonProgress*(3-2*chameleonProgress);
    sectionDialog.classList.toggle('color-next-visible',sectionDialog.classList.contains('is-color') && chameleonProgress>0);
    sectionDialog.style.setProperty('--chameleon-rise',`${(1-chameleonEase)*105}%`);
    sectionDialog.style.setProperty('--chameleon-scroll-y',`${Math.max(0,2.45*window.innerHeight-sectionDialog.scrollTop)}px`);
    sectionDialog.style.setProperty('--meadow-exit-x',`${meadowExitEase*110}vw`);
    sectionDialog.style.setProperty('--meadow-exit-y',`${meadowExitEase*16}vh`);
    sectionDialog.style.setProperty('--meadow-exit-opacity',1-meadowExitEase);
    sectionDialog.classList.toggle('meadow-is-leaving',sectionDialog.classList.contains('is-color') && meadowExit>0);
    const skyOverflow=Math.max(0,window.innerWidth*(1672/941)-window.innerHeight);
    const skyTravel=Math.max(0,sectionDialog.scrollTop-window.innerHeight)*.65;
    sectionDialog.style.setProperty('--sky-pan-y',`${Math.max(-skyOverflow,-skyOverflow*.58-skyTravel)}px`);
    const groundFade=Math.min(1,Math.max(0,(sectionDialog.scrollTop/window.innerHeight-1.12)/.5));
    sectionDialog.style.setProperty('--ground-opacity',1-groundFade);
    if(sectionDialog.classList.contains('is-color') && meadowExit>0)cardStack.classList.remove('is-visible');

    sectionDialog.style.setProperty('--sky-reveal',skyEase);
    sectionDialog.style.setProperty('--sky-offset',`${(1-skyEase)*36}px`);
    sectionDialog.style.setProperty('--sky-position',`${45+skyEase*13}%`);
    sectionDialog.style.setProperty('--sky-scale',1+(1-skyEase)*.045);
    sectionDialog.classList.toggle('is-color-docked',sectionDialog.classList.contains('is-color') && sectionDialog.scrollTop >= dockScroll * .94);
    if(sectionDialog.classList.contains('is-color') && sectionDialog.scrollTop >= dockScroll * .94 && !colorOpeningPlayed) {
      colorOpeningPlayed=true;
      colorCopy.classList.add('is-revealing');
      meadowUnlockAt=performance.now()+2500;
      sectionDialog.classList.add('meadow-introducing');
    }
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
    if(!sectionDialog.classList.contains('is-type'))setTyping(false);
    if (sectionDialog.classList.contains('is-type')) {
      let scroll = sectionDialog.scrollTop / window.innerHeight;
      if (scroll >= .85 && poemStartedAt === null) poemStartedAt = performance.now();
      layoutPoem();
      const revealComplete = introReduced || (poemStartedAt !== null && performance.now()-poemStartedAt >= poemLayout.length*55+200);
      if (!revealComplete && scroll > 3) { sectionDialog.scrollTop=window.innerHeight*3; scroll=3; }
      if (scroll < .85) poemStartedAt = null;
      else if (poemStartedAt === null) poemStartedAt = performance.now();
      const poemElapsed = poemStartedAt === null ? -10000 : performance.now()-poemStartedAt;
      setTyping(sectionDialog.open && !introReduced && scroll>=.85 && scroll<4 && poemElapsed>=0 && poemElapsed<poemLayout.length*55+200);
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
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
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
    const baseLeft = Math.max(window.innerWidth * .06,(window.innerWidth - titleText.offsetWidth) / 2);
    const baseTop = (window.innerHeight - titleText.offsetHeight) / 2;
    const smallSize = window.innerWidth < 650 ? 30 : 38;
    const scale = 1 + (smallSize / parseFloat(headingStyle.fontSize) - 1) * eased;
    titleText.style.left = `${baseLeft}px`;
    titleText.style.top = `${baseTop}px`;
    titleText.style.transformOrigin = 'top left';
    titleText.style.transform = `translate3d(${(window.innerWidth*.06-baseLeft)*eased}px,${(15-baseTop)*eased}px,0) scale(${scale})`;
    titleText.style.opacity = '1';
    if ((poemRunning || (introStartedAt !== null && (introProgress < 1 || panelElapsed < 500))) && sectionDialog.open && !titleFrame) titleFrame = requestAnimationFrame(animateSectionHeading);

  }
  sectionDialog.addEventListener('wheel', event => {
    if (event.defaultPrevented || event.ctrlKey) return;
    event.preventDefault();
    if(false && sectionDialog.classList.contains('is-color-docked') && event.deltaY>0) {
      const now=performance.now(),newGesture=now-lastColorWheelEvent>220;
      lastColorWheelEvent=now;
      if(newGesture)spinColorWheel();
      return;
    }
    const unit = event.deltaMode === 1 ? 18 : event.deltaMode === 2 ? sectionDialog.clientHeight : 1;
    sectionDialog.scrollTop += event.deltaY * unit;
  }, {passive:false});
  sectionDialog.addEventListener('scroll', () => { if (!titleFrame) titleFrame = requestAnimationFrame(animateSectionHeading); }, { passive:true });
  window.addEventListener('resize', animateSectionHeading);
  document.fonts.ready.then(animateSectionHeading);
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
    const desired = soundEnabled && !document.body.classList.contains('section-open') ? lightLevel * .35 : 0;
    currentVolume += (desired - currentVolume) * .045;
    if (Math.abs(desired - currentVolume) < .001) currentVolume = desired;
    audio.volume = currentVolume;
    if (currentVolume !== desired) audioFrame = requestAnimationFrame(fadeAudio);
    else { audioFrame = 0; if (!soundEnabled || document.body.classList.contains('section-open')) audio.pause(); }
  }
  function updateAudio() { if (!audioFrame) audioFrame = requestAnimationFrame(fadeAudio); }
  function syncSectionAudio() {
    if(document.body.classList.contains('section-open')) {
      updateAudio();
    } else if(soundEnabled) {
      audio.play().then(updateAudio).catch(()=>{});
    }
  }
  new MutationObserver(syncSectionAudio).observe(document.body,{attributes:true,attributeFilter:['class']});
  // Preserve the listening position when visiting the separate graphics page.
  document.querySelector('a[href="graphics/index.html"]')?.addEventListener('click',()=>{
    sessionStorage.setItem('vivamorphia-street-return',JSON.stringify({enabled:soundEnabled,time:audio.currentTime}));audio.pause();
  });
  const savedStreet=sessionStorage.getItem('vivamorphia-street-return');
  if(savedStreet){
    sessionStorage.removeItem('vivamorphia-street-return');
    try{const saved=JSON.parse(savedStreet);soundEnabled=!!saved.enabled;audio.currentTime=saved.time||0;
      soundButton.setAttribute('aria-pressed',String(soundEnabled));
      setSoundLabel(soundEnabled?'Выключить звук улицы':'Включить звук улицы');
      if(soundEnabled)audio.play().then(updateAudio).catch(()=>{});
    }catch{}
  }
  window.addEventListener('pageshow',syncSectionAudio);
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
