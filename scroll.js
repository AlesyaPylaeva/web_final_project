(() => {
  const story = document.querySelector('.story');
  const video = document.querySelector('video');
  const hint = document.querySelector('.hint');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let ready = false, target = 0, scheduled = false;

  // Playback stays paused. Scrolling selects the timestamp, including backwards.
  function seek() {
    scheduled = false;
    if ((!ready && video.readyState < 2) || video.seeking) return;
    if (Math.abs(video.currentTime - target) > 0.018) video.currentTime = target;
  }
  function update() {
    const rect = story.getBoundingClientRect();
    const distance = story.offsetHeight - window.innerHeight;
    const progress = reducedMotion.matches ? 1 : Math.min(1, Math.max(0, -rect.top / Math.max(1, distance)));
    target = progress * Math.max(0, (video.duration || 0) - 0.04);
    if (ready) hint.style.opacity = progress > 0.97 ? '0' : '1';
    if (!scheduled) { scheduled = true; requestAnimationFrame(seek); }
  }
  video.addEventListener('loadeddata', () => { ready = true; video.pause(); update(); });
  video.addEventListener('seeked', () => { if (Math.abs(video.currentTime - target) > 0.018) requestAnimationFrame(seek); });
  video.addEventListener('error', () => { hint.textContent = 'Не удалось загрузить видео. Обновите страницу.'; });
  window.addEventListener('scroll', update, { passive:true });
  window.addEventListener('resize', update);
  reducedMotion.addEventListener('change', update);
  if (video.readyState >= 2) { ready = true; video.pause(); }
  update();
})();
