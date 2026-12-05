(() => {
  const story = document.querySelector('.story');
  const composition = document.querySelector('.composition');
  const video = document.querySelector('video');
  const hint = document.querySelector('.hint');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  // Fractions of the pinned scroll scene. The full composition is held before flying in.
  const GROW_END = 0.62;
  const FLIGHT_START = 0.70;
  const FLIGHT_END = 0.98;
  // Centre of the black opening inside the script o, in normalized video coordinates.
  const PORTAL = { x: 0.5349, y: 0.4925 };
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => value * value * (3 - 2 * value);
  let target = 0, scheduled = false;

  function seek() {
    if (video.readyState < 2 || video.seeking || !Number.isFinite(target)) return;
    if (Math.abs(video.currentTime - target) > 0.018) video.currentTime = target;
  }
  function update() {
    scheduled = false;
    const distance = story.offsetHeight - window.innerHeight;
    const progress = clamp(-story.getBoundingClientRect().top / Math.max(1, distance));
    const reduced = reducedMotion.matches;
    const growth = reduced ? 1 : clamp(progress / GROW_END);
    const flight = reduced ? 0 : smooth(clamp((progress - FLIGHT_START) / (FLIGHT_END - FLIGHT_START)));
    const baseScale = 0.55 + 0.45 * smooth(growth);
    const scale = baseScale * Math.pow(240, flight);
    const x = (0.5 - PORTAL.x) * composition.offsetWidth * flight;
    const y = (0.5 - PORTAL.y) * composition.offsetHeight * flight;
    composition.style.transformOrigin = `${PORTAL.x * 100}% ${PORTAL.y * 100}%`;
    composition.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`;
    hint.style.opacity = reduced ? '0' : String(1 - smooth(clamp(progress / 0.12)));
    hint.setAttribute('aria-hidden', progress > 0.12 ? 'true' : 'false');
    target = growth * Math.max(0, (video.duration || 0) - 0.04);
    seek();
  }
  function schedule() {
    if (!scheduled) { scheduled = true; requestAnimationFrame(update); }
  }
  video.addEventListener('loadeddata', () => { video.pause(); schedule(); });
  video.addEventListener('loadedmetadata', schedule);
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => { hint.textContent = 'Не удалось загрузить видео. Обновите страницу.'; });
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  reducedMotion.addEventListener('change', schedule);
  schedule();
})();
