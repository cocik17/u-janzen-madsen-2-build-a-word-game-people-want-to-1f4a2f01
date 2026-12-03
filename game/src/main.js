// main.js — bootstrap: wires the state machine, the renderer and the input
// together, reads the ?shot= and ?playtest= modes, and advances past feedback
// on its own a few seconds after a pick (Enter, Space or a click skips ahead).

import { HeistGame } from './game.js';
import { Renderer } from './render.js';
import { SoundBank } from './audio.js';
import { bindInput } from './input.js';
import { applyShot } from './shots.js';

const FEEDBACK_AUTO_ADVANCE_MS = 2600;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || '1');
const playtest = params.get('playtest') === '1';

const sounds = new SoundBank();
const game = new HeistGame(sounds);
const renderer = new Renderer();

let advanceTimer = null;

function clearAdvanceTimer() {
  if (advanceTimer !== null) {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }
}

function scheduleAdvance() {
  clearAdvanceTimer();
  if (shot || playtest) return;
  advanceTimer = setTimeout(() => {
    if (game.screen === 'feedback') game.continueAfterFeedback();
  }, FEEDBACK_AUTO_ADVANCE_MS);
}

function updateMuteLabel() {
  const btn = document.getElementById('mute-btn');
  btn.textContent = sounds.muted ? 'SOUND: OFF (M)' : 'SOUND: ON (M)';
}

const actions = {
  start() {
    sounds.unlock();
    clearAdvanceTimer();
    game.startGame();
  },
  pick(index) {
    sounds.unlock();
    const fb = game.pick(index);
    if (fb) scheduleAdvance();
  },
  continue() {
    clearAdvanceTimer();
    game.continueAfterFeedback();
  },
  toTitle() {
    clearAdvanceTimer();
    game.toTitle();
  },
  toggleMute() {
    sounds.unlock();
    sounds.toggleMute();
    updateMuteLabel();
  },
};

game.onChange = () => renderer.render(game);
game.onTick = () => renderer.renderTimer(game);

bindInput(game, actions);
renderer.render(game);
updateMuteLabel();

/** A small handle for automated playtests (and nothing else). */
window.__heist = { game, sounds, actions };

// Deterministic screenshot poses: ?shot=start|play|feedback|end&seed=N.
if (shot) {
  // Freeze the timer bar's CSS transition so the posed clock renders at its
  // final width immediately, never mid-animation at capture time.
  document.body.classList.add('shot-mode');
  applyShot(game, shot, seed);
  renderer.render(game);
}

// Autopilot: ?playtest=1 plays a whole case through the real buttons.
if (playtest) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  (async () => {
    await wait(150);
    document.getElementById('start-btn').click();
    while (game.screen !== 'end') {
      await wait(250);
      if (game.screen === 'playing') {
        const card = document.querySelector(`.option[data-index="${game.correctIndex()}"]`);
        if (card) card.click();
      } else if (game.screen === 'feedback') {
        document.getElementById('continue-btn').click();
      }
      await wait(150);
    }
    document.title = `PLAYTEST DONE score=${game.score} caught=${game.caught}`;
  })();
}
