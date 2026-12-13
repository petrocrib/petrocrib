(() => {
  const key = "pc_music";
  let enabled = false;
  try { enabled = localStorage.getItem(key) === "1"; } catch {}
  const audio = document.createElement("audio");
  audio.src = "assets/audio/theme.mp3";
  audio.loop = true;
  audio.preload = "none";
  audio.volume = .55;
  audio.hidden = true;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "preview-music-toggle";
  button.setAttribute("aria-label", "Store music");
  button.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.5 8.5H3v7h3.5L11 19z"/><path d="M15 8.5a5 5 0 0 1 0 7m3-9a8 8 0 0 1 0 11"/><path class="muted-slash" d="M3 3l18 18"/></svg>';
  const paint = () => {
    const playing = !audio.paused;
    button.setAttribute("aria-pressed", String(playing));
    button.title = playing ? "Pause store music" : "Play store music";
  };
  let pending = null;
  const play = () => {
    if (!enabled || !audio.paused || pending) return;
    pending = audio.play().catch(() => {}).finally(() => { pending = null; paint(); });
  };
  audio.addEventListener("play", paint);
  audio.addEventListener("pause", paint);
  button.addEventListener("click", () => {
    enabled = audio.paused && !pending;
    try { localStorage.setItem(key, enabled ? "1" : "0"); } catch {}
    if (enabled) play(); else audio.pause();
    paint();
  });
  const resume = event => {
    if (event.target instanceof Node && button.contains(event.target)) return;
    play();
  };
  document.addEventListener("click", resume, true);
  document.addEventListener("keydown", resume, true);
  document.body.append(audio, button);
  paint();
  if (enabled) play();
})();
