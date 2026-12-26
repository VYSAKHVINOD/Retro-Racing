import { Game } from './core/Game.js';

async function boot() {
  const rootEl = document.getElementById('game-root');
  const loadingEl = document.getElementById('loading');
  const loadBar = document.getElementById('load-bar');
  const loadSub = document.getElementById('load-sub');

  const setProgress = (pct, text) => {
    if (loadBar) loadBar.style.width = `${pct}%`;
    if (loadSub && text) loadSub.textContent = text;
  };

  setProgress(15, 'Initializing systems…');
  const game = new Game(rootEl);

  try {
    await game.init(setProgress);
    setProgress(100, 'Let’s race!');
    setTimeout(() => {
      if (loadingEl) loadingEl.classList.add('fade-out');
      setTimeout(() => loadingEl?.remove(), 350);
    }, 200);
    game.start();
  } catch (err) {
    console.error('Failed to initialize Retro Racing:', err);
    if (loadSub) loadSub.textContent = 'Boot failed: ' + err.message;
  }
}

boot();
