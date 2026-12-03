// shots.js — deterministic states for the screenshots. Each shot starts a game
// from a fixed seed, freezes the timer, and poses one screen: the title, a
// round in progress, a correct pick with its feedback, and the closed case.
// Nothing here runs during normal play.

import { TOTAL_ROUNDS } from './game.js';

/** Freeze the round timer and pose the clock at a fixed reading. */
function freezeClock(game, secondsLeft) {
  game.stopTimer();
  game.timeLeft = secondsLeft;
}

function playCorrectRound(game) {
  game.pick(game.correctIndex());
  game.stopTimer();
}

/** Play a whole case correctly from the current game, posing the win screen. */
function playWinningCase(game) {
  while (game.screen !== 'end') {
    if (game.screen === 'playing') {
      game.timeLeft = game.timeLimit * 0.75;
      playCorrectRound(game);
    } else if (game.screen === 'feedback') {
      game.continueAfterFeedback();
    } else {
      break;
    }
  }
}

export function applyShot(game, shot, seed) {
  const safeSeed = Number.isInteger(seed) && seed > 0 ? seed : 1;
  if (shot === 'start') {
    game.toTitle();
    return;
  }
  game.startGame(safeSeed);
  freezeClock(game, game.timeLimit * 0.7);
  if (shot === 'play') return;
  if (shot === 'feedback') {
    playCorrectRound(game);
    return;
  }
  if (shot === 'end') {
    playWinningCase(game);
  }
}

export { TOTAL_ROUNDS };
