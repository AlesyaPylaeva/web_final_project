(() => {
  const block = document.querySelector('#use');
  if (!block || !('IntersectionObserver' in window) || !('animate' in Element.prototype)) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches) return;
  const wide = matchMedia('(min-width: 761px)');
  const stages = new Map([
    [block.querySelector('.manual'), {delay: 0, depth: 23, side:-23, time: 880}],
    [block.querySelector('.display'), {delay: 150, depth: 39, side:35, time: 1030}],
    [block.querySelector('#rules-title'), {delay: 0, depth: 20, side:-14, time: 780}],
    ...[...block.querySelectorAll('.principles article')].map((card,i) =>
      [card,{delay: i*155, depth: 26+i*3, side:(i-1)*17, time: 810+i*40}])
  ].filter(([node]) => node));
  const pending = new Map();
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      show(target, true);
    }
  }, {threshold: .10, rootMargin: '0px 0px -7% 0px'});
  function show(node, animate) {
    if (node.dataset.shown) {
      if (!animate) pending.get(node)?.cancel();
      return;
    }
    node.dataset.shown = 'true';
    if (!animate || motion.matches) return;
    const {delay,depth,time,side} = stages.get(node);
    const from = {opacity:0,translate:(wide.matches?side:0)+'px '+depth+'px',scale:.972};
    const to = {opacity:1,translate:'0 0',scale:1};
    if(node.id==='rules-title'){
      from.clipPath='inset(0 100% 0 0)';
      to.clipPath='inset(0 0 0 0)';
    }
    const animation=node.animate([from,to],{
      duration:time,delay:wide.matches?delay:0,easing:'cubic-bezier(.22,.74,.24,1)',fill:'backwards'
    });
    pending.set(node,animation);
    animation.onfinish = animation.oncancel = () => pending.delete(node);
  }
  stages.forEach((mode,node) => {
    node.dataset.arrival = 'true';
    observer.observe(node);
    node.addEventListener('focusin', () => { observer.unobserve(node); show(node, false); });
  });
  motion.addEventListener?.('change', ({matches}) => {
    if (!matches) return;
    observer.disconnect();
    for (const node of stages.keys()) show(node,false);
  });
})();
