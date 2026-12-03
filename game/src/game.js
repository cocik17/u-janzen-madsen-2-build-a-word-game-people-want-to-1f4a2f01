// game.js — the state machine: rounds, timer, score, lives and streaks.
// It knows nothing about the DOM; render.js draws whatever state this holds.

import { HOMOPHONE_SETS } from './words.js';
import { makeRng } from './rng.js';

export const TOTAL_ROUNDS = 10;
export const START_LIVES = 3;
export const ROUND_SECONDS = 20;
export const BOSS_SECONDS = 12;
export const BOSS_ROUNDS = [5, 10];

export function isBossRound(round) {
  return BOSS_ROUNDS.includes(round);
}

export function roundSeconds(round) {
  return isBossRound(round) ? BOSS_SECONDS : ROUND_SECONDS;
}

/** Streak multiplier: streak 0–1 ×1, 2–3 ×2, 4+ ×3. */
export function streakMultiplier(streak) {
  if (streak >= 4) return 3;
  if (streak >= 2) return 2;
  return 1;
}

/**
 * Points for a correct pick: (100 + time bonus up to 100) × streak multiplier,
 * doubled on boss rounds. The streak passed in is the streak AFTER this pick.
 */
export function scoreForPick({ timeLeft, timeLimit, streak, boss }) {
  const timeBonus = Math.round((100 * Math.max(0, timeLeft)) / timeLimit);
  const points = (100 + timeBonus) * streakMultiplier(streak) * (boss ? 2 : 1);
  return { points, timeBonus, multiplier: streakMultiplier(streak) };
}

export class HeistGame {
  constructor(sounds) {
    this.sounds = sounds;
    this.screen = 'start'; // 'start' | 'playing' | 'feedback' | 'end'
    this.round = 1;
    this.lives = START_LIVES;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.caught = 0;
    this.timeLeft = ROUND_SECONDS;
    this.timeLimit = ROUND_SECONDS;
    this.deck = [];
    this.options = [];
    this.target = null;
    this.feedback = null;
    this.won = false;
    this.rng = makeRng((Date.now() % 2147483647) || 1);
    this.timerId = null;
    this.onTick = null; // called on every timer tick so the view can redraw
    this.onChange = null; // called on every state change so the view can redraw
  }

  emit() {
    if (this.onChange) this.onChange(this);
  }

  emitTick() {
    if (this.onTick) this.onTick(this);
  }

  stopTimer() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  startTimer() {
    this.stopTimer();
    let lastWhole = Math.ceil(this.timeLeft);
    this.timerId = setInterval(() => {
      this.timeLeft = Math.max(0, this.timeLeft - 0.1);
      const whole = Math.ceil(this.timeLeft);
      if (whole !== lastWhole) {
        lastWhole = whole;
        if (whole <= 5 && whole > 0) this.sounds.tick();
      }
      this.emitTick();
      if (this.timeLeft <= 0) this.timeout();
    }, 100);
  }

  /** Begin a fresh case: 10 rounds dealt from a shuffled deck of the 21 sets. */
  startGame(seed) {
    this.rng = makeRng(seed ?? ((Date.now() % 2147483647) || 1));
    this.deck = this.rng.shuffle(HOMOPHONE_SETS.map((_, i) => i));
    this.round = 1;
    this.lives = START_LIVES;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.caught = 0;
    this.won = false;
    this.feedback = null;
    this.dealRound();
    this.screen = 'playing';
    this.startTimer();
    this.sounds.knock();
    this.emit();
  }

  dealRound() {
    const set = HOMOPHONE_SETS[this.deck[this.round - 1]];
    this.target = set[this.rng.int(3)];
    this.options = this.rng.shuffle(set);
    this.timeLimit = roundSeconds(this.round);
    this.timeLeft = this.timeLimit;
    this.feedback = null;
  }

  /** Index of the correct option card (0, 1 or 2). */
  correctIndex() {
    return this.options.findIndex((entry) => entry.word === this.target.word);
  }

  /** The player picks option `index`. Returns the feedback record. */
  pick(index) {
    if (this.screen !== 'playing') return null;
    this.stopTimer();
    const picked = this.options[index];
    const correct = picked.word === this.target.word;
    if (correct) {
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.caught += 1;
      const { points, timeBonus, multiplier } = scoreForPick({
        timeLeft: this.timeLeft,
        timeLimit: this.timeLimit,
        streak: this.streak,
        boss: isBossRound(this.round),
      });
      this.score += points;
      this.feedback = {
        kind: 'correct',
        pickedWord: picked.word,
        correctWord: this.target.word,
        correctDef: this.target.def,
        points,
        timeBonus,
        multiplier,
        boss: isBossRound(this.round),
      };
      this.sounds.correct();
    } else {
      this.streak = 0;
      this.lives -= 1;
      this.feedback = {
        kind: 'wrong',
        pickedWord: picked.word,
        correctWord: this.target.word,
        correctDef: this.target.def,
        points: 0,
        timeBonus: 0,
        multiplier: 1,
        boss: isBossRound(this.round),
      };
      this.sounds.wrong();
    }
    this.screen = 'feedback';
    this.emit();
    return this.feedback;
  }

  /** The round timer ran out: counts as a wrong pick, the answer is shown. */
  timeout() {
    if (this.screen !== 'playing') return null;
    this.stopTimer();
    this.streak = 0;
    this.lives -= 1;
    this.feedback = {
      kind: 'timeout',
      pickedWord: null,
      correctWord: this.target.word,
      correctDef: this.target.def,
      points: 0,
      timeBonus: 0,
      multiplier: 1,
      boss: isBossRound(this.round),
    };
    this.sounds.wrong();
    this.screen = 'feedback';
    this.emit();
    return this.feedback;
  }

  /** Move on after feedback: next round, or the end screen when the case ends. */
  continueAfterFeedback() {
    if (this.screen !== 'feedback') return;
    if (this.lives <= 0) {
      this.endGame(false);
      return;
    }
    if (this.round >= TOTAL_ROUNDS) {
      this.endGame(true);
      return;
    }
    this.round += 1;
    this.dealRound();
    this.screen = 'playing';
    this.startTimer();
    this.sounds.knock();
    this.emit();
  }

  endGame(won) {
    this.stopTimer();
    this.won = won;
    this.screen = 'end';
    if (won) this.sounds.fanfare();
    this.emit();
  }

  /** Back to the title screen without starting a new case. */
  toTitle() {
    this.stopTimer();
    this.screen = 'start';
    this.feedback = null;
    this.emit();
  }
}
