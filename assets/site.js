(() => {
  'use strict';
  const config = { ...window.SITE_CONFIG, ...window.PREVIEW_CONFIG };
  const siteRoot = new URL('../', document.currentScript.src);
  const player = document.querySelector('#film-player');
  const localFilePreview = Boolean(config.localVideo) &&
    (config.preferLocalVideo === true || location.protocol === 'file:');
  if (/^[\w-]{11}$/.test(config.youtubeId || '') && !localFilePreview) {
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${config.youtubeId}?rel=0`;
    frame.title = 'Агитка — Дистрикты и Капитолий';
    frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.replaceChildren(frame);
  } else if (config.localVideo) {
    const video = document.createElement('video');
    video.src = config.localVideo;
    video.poster = document.querySelector('#film-player img').src;
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.setAttribute('aria-label', 'Агитка — Дистрикты и Капитолий');
    player.replaceChildren(video);
  }
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  for (const key of ['districts', 'capitol']) {
    const source = config[`${key}Loop`];
    if (!source) continue;
    const scene = document.querySelector(`#${key}-scene`);
    const poster = scene.querySelector('img');
    const video = document.createElement('video');
    video.src = new URL(source, siteRoot).href;
    video.poster = poster.src;
    video.setAttribute('aria-label', key === 'districts' ? 'Комическая сцена с Диктатором' : 'Комическая сцена с Политиком');
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.autoplay = !reduced.matches;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'loop-toggle';
    const update = () => { toggle.textContent = video.paused ? 'Включить анимацию' : 'Пауза'; };
    toggle.addEventListener('click', async () => {
      if (video.paused) { try { await video.play(); } catch { update(); } }
      else video.pause();
    });
    video.addEventListener('play', update);
    video.addEventListener('pause', update);
    video.addEventListener('error', () => scene.replaceChildren(poster));
    reduced.addEventListener('change', () => { if (reduced.matches) video.pause(); });
    scene.replaceChildren(video, toggle);
    update();
    if (!reduced.matches) video.play().catch(update);
  }
})();
