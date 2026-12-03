// render.js — draws the game state into the DOM. It reads the HeistGame state
// and updates screens, HUD, timer bar, option cards and feedback; it never
// changes the state itself.

import { TOTAL_ROUNDS, isBossRound, roundSeconds } from './game.js';

const $ = (id) => document.getElementById(id);

function hearts(lives) {
  return '♥'.repeat(Math.max(0, lives)) + '♡'.repeat(Math.max(0, 3 - lives));
}

export class Renderer {
  constructor() {
    this.elements = {
      hud: $('hud'),
      hudRound: $('hud-round'),
      hudScore: $('hud-score'),
      hudStreak: $('hud-streak'),
      hudLives: $('hud-lives'),
      timerWrap: $('timer-wrap'),
      timerBar: $('timer-bar'),
      timerText: $('timer-text'),
      startScreen: $('screen-start'),
      playScreen: $('screen-play'),
      endScreen: $('screen-end'),
      bossBadge: $('boss-badge'),
      clue: $('clue'),
      options: $('options'),
      feedback: $('feedback'),
      feedbackTitle: $('feedback-title'),
      feedbackLine: $('feedback-line'),
      feedbackPoints: $('feedback-points'),
      continueBtn: $('continue-btn'),
      endTitle: $('end-title'),
      endSubtitle: $('end-subtitle'),
      endScore: $('end-score'),
      endBest: $('end-best'),
      endCaught: $('end-caught'),
      endMessage: $('end-message'),
    };
    this.buildOptionCards();
  }

  /** The three option cards are built once; only their labels and classes change. */
  buildOptionCards() {
    this.elements.options.innerHTML = '';
    for (let i = 0; i < 3; i += 1) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'option';
      button.dataset.index = String(i);
      button.innerHTML = `<span class="opt-key">${i + 1}</span><span class="opt-word"></span>`;
      this.elements.options.appendChild(button);
    }
  }

  showScreen(name) {
    this.elements.startScreen.hidden = name !== 'start';
    this.elements.playScreen.hidden = name !== 'playing' && name !== 'feedback';
    this.elements.endScreen.hidden = name !== 'end';
    const inGame = name === 'playing' || name === 'feedback';
    this.elements.hud.hidden = !inGame;
    this.elements.timerWrap.hidden = !inGame;
  }

  render(game) {
    this.showScreen(game.screen);
    if (game.screen === 'playing' || game.screen === 'feedback') {
      this.renderPlay(game);
    }
    if (game.screen === 'end') this.renderEnd(game);
  }

  renderHud(game) {
    this.elements.hudRound.textContent = `ROUND ${game.round}/${TOTAL_ROUNDS}`;
    this.elements.hudScore.textContent = `SCORE ${game.score.toLocaleString('en-US')}`;
    this.elements.hudStreak.textContent = `STREAK ×${game.streak}`;
    this.elements.hudLives.textContent = hearts(game.lives);
    this.elements.hudLives.classList.toggle('low', game.lives === 1);
  }

  renderTimer(game) {
    const limit = game.timeLimit;
    const left = Math.max(0, game.timeLeft);
    const pct = (left / limit) * 100;
    this.elements.timerBar.style.width = `${pct}%`;
    this.elements.timerBar.classList.toggle('low', left <= 5);
    this.elements.timerText.textContent = `${Math.ceil(left)}s`;
  }

  renderPlay(game) {
    this.renderHud(game);
    this.renderTimer(game);
    const boss = isBossRound(game.round);
    this.elements.bossBadge.hidden = !boss;
    this.elements.bossBadge.textContent = boss
      ? '★ BOSS ROUND — 12 SECONDS, DOUBLE POINTS ★'
      : '';
    this.elements.clue.textContent = `“${game.target.def}”`;

    const cards = this.elements.options.querySelectorAll('.option');
    cards.forEach((card, i) => {
      const wordEl = card.querySelector('.opt-word');
      wordEl.textContent = game.options[i].word;
      card.classList.remove('correct', 'wrong-pick', 'dimmed');
      card.disabled = game.screen !== 'playing';
    });

    if (game.screen === 'feedback' && game.feedback) {
      const fb = game.feedback;
      const correctIdx = game.correctIndex();
      cards.forEach((card, i) => {
        if (i === correctIdx) card.classList.add('correct');
        else card.classList.add('dimmed');
      });
      if (fb.kind === 'wrong' && fb.pickedWord) {
        const pickedIdx = game.options.findIndex((o) => o.word === fb.pickedWord);
        if (pickedIdx >= 0) {
          cards[pickedIdx].classList.remove('dimmed');
          cards[pickedIdx].classList.add('wrong-pick');
        }
      }
      this.renderFeedback(fb);
    } else {
      this.elements.feedback.hidden = true;
      this.elements.continueBtn.hidden = true;
    }
  }

  renderFeedback(fb) {
    const box = this.elements.feedback;
    box.hidden = false;
    box.classList.remove('good', 'bad');
    if (fb.kind === 'correct') {
      box.classList.add('good');
      this.elements.feedbackTitle.textContent = 'CAUGHT!';
      this.elements.feedbackLine.innerHTML =
        `<strong>${fb.correctWord}</strong> means “${fb.correctDef}”. The impostors scatter!`;
      const parts = [`+${fb.points.toLocaleString('en-US')} points`];
      if (fb.timeBonus > 0) parts.push(`speed bonus +${fb.timeBonus}`);
      if (fb.multiplier > 1) parts.push(`streak ×${fb.multiplier}`);
      if (fb.boss) parts.push('boss ×2');
      this.elements.feedbackPoints.textContent = parts.join('  •  ');
    } else {
      box.classList.add('bad');
      this.elements.feedbackTitle.textContent = fb.kind === 'timeout'
        ? 'TOO SLOW — IT ESCAPED!'
        : 'WRONG — THE IMPOSTOR ESCAPED!';
      this.elements.feedbackLine.innerHTML =
        `The right spelling is <strong>${fb.correctWord}</strong>, which means “${fb.correctDef}”.`;
      this.elements.feedbackPoints.textContent = 'You lose a life. Watch the meaning, not the sound.';
    }
    this.elements.continueBtn.hidden = false;
  }

  renderEnd(game) {
    const won = game.won;
    this.elements.endTitle.textContent = won ? 'CASE CLOSED' : 'THE THIEF ESCAPED';
    this.elements.endTitle.classList.toggle('lost', !won);
    this.elements.endSubtitle.textContent = won
      ? 'Every impostor caught. The city’s words are safe tonight.'
      : 'Three lives gone — the impostor slipped into the night.';
    this.elements.endScore.textContent = game.score.toLocaleString('en-US');
    this.elements.endBest.textContent = String(game.bestStreak);
    this.elements.endCaught.textContent = `${game.caught}/${TOTAL_ROUNDS}`;
    this.elements.endMessage.textContent = won
      ? 'A perfect detective never trusts a sound alone — only the meaning.'
      : 'Tip: read the definition first, then pick the spelling that owns it.';
  }
}
