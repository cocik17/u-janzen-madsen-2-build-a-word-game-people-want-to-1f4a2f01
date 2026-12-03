// input.js — keyboard and mouse input. Every control the start screen lists
// is bound here: click an option card or press 1 / 2 / 3 to pick it,
// Enter or Space to start and to continue, R to restart, M to mute.

export function bindInput(game, actions) {
  const startBtn = document.getElementById('start-btn');
  const againBtn = document.getElementById('again-btn');
  const titleBtn = document.getElementById('title-btn');
  const continueBtn = document.getElementById('continue-btn');
  const muteBtn = document.getElementById('mute-btn');
  const optionsEl = document.getElementById('options');

  startBtn.addEventListener('click', () => actions.start());
  againBtn.addEventListener('click', () => actions.start());
  titleBtn.addEventListener('click', () => actions.toTitle());
  continueBtn.addEventListener('click', () => actions.continue());
  muteBtn.addEventListener('click', () => actions.toggleMute());

  optionsEl.addEventListener('click', (event) => {
    const card = event.target.closest('.option');
    if (!card || card.disabled) return;
    actions.pick(Number(card.dataset.index));
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key;
    if (key === '1' || key === '2' || key === '3') {
      if (game.screen === 'playing') {
        event.preventDefault();
        actions.pick(Number(key) - 1);
      }
      return;
    }
    if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      if (game.screen === 'start') actions.start();
      else if (game.screen === 'feedback') actions.continue();
      else if (game.screen === 'end') actions.start();
      return;
    }
    if (key === 'r' || key === 'R') {
      actions.start();
      return;
    }
    if (key === 'm' || key === 'M') {
      actions.toggleMute();
    }
  });
}
