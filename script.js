const TEAMS = ["red", "blue", "green", "yellow"];
const STAGE_ORDER = ["opening", "race", "longjump", "highjump", "awards"];

let latestScores = { red: 0, blue: 0, green: 0, yellow: 0 };
let latestDeltas = { red: 0, blue: 0, green: 0, yellow: 0 };

function cloneScores(scores) {
  return { ...scores };
}

function logEvent(message) {
  console.log(message);
  const logEl = document.getElementById("eventLog");
  if (!logEl) return;

  const placeholder = logEl.querySelector(".log-placeholder");
  if (placeholder) {
    placeholder.remove();
  }

  const entry = document.createElement("div");
  entry.className = "log-entry";
  entry.textContent = message;
  logEl.appendChild(entry);
  logEl.scrollTop = logEl.scrollHeight;
}

function setStage(stageKey, title, hint) {
  const stageText = document.getElementById("currentStageText");
  const hintText = document.getElementById("stageHintText");
  if (stageText) stageText.textContent = title;
  if (hintText && hint) hintText.textContent = hint;

  const activeIdx = STAGE_ORDER.indexOf(stageKey);
  document.querySelectorAll(".step-pill").forEach((pill, idx) => {
    pill.classList.remove("active", "done");
    if (idx < activeIdx) {
      pill.classList.add("done");
    } else if (idx === activeIdx) {
      pill.classList.add("active");
    }
  });
}

function updateScoreboard(scores, previousScores = null) {
  latestScores = cloneScores(scores);

  if (previousScores) {
    for (const color of TEAMS) {
      latestDeltas[color] = scores[color] - previousScores[color];
    }
  }

  const ranked = [...TEAMS].sort((a, b) => scores[b] - scores[a]);
  let currentRank = 1;

  ranked.forEach((color, idx) => {
    if (idx > 0 && scores[color] < scores[ranked[idx - 1]]) {
      currentRank = idx + 1;
    }
    const rankEl = document.getElementById(`rank-${color}`);
    if (rankEl) rankEl.textContent = `#${currentRank}`;
  });

  for (const color of TEAMS) {
    const scoreEl = document.getElementById(`score-${color}`);
    const deltaEl = document.getElementById(`delta-${color}`);
    if (scoreEl) scoreEl.textContent = scores[color];

    if (deltaEl) {
      const diff = latestDeltas[color];
      deltaEl.textContent = diff > 0 ? `+${diff}` : `+${diff}`;
      deltaEl.classList.toggle("positive", diff > 0);
    }
  }
}

function highlightWinners(winners = []) {
  const winningSet = new Set(winners.map((w) => w.toLowerCase()));

  for (const color of TEAMS) {
    const isWinner = winningSet.has(color);
    const cardEl = document.querySelector(`.team-card[data-team="${color}"]`);
    const crownEl = document.getElementById(`crown-${color}`);

    if (cardEl) cardEl.classList.toggle("winner", isWinner);
    if (crownEl) crownEl.classList.toggle("hidden", !isWinner);
  }
}

function showWinnerBanner(text) {
  const banner = document.getElementById("winnerBanner");
  if (!banner) return;
  banner.textContent = text;
  banner.classList.remove("hidden");
}

function hideWinnerBanner() {
  const banner = document.getElementById("winnerBanner");
  if (!banner) return;
  banner.textContent = "";
  banner.classList.add("hidden");
}

function OpeningCeremony(callback) {
  hideWinnerBanner();
  highlightWinners([]);
  latestDeltas = { red: 0, blue: 0, green: 0, yellow: 0 };

  const scores = {
    red: 0,
    blue: 0,
    green: 0,
    yellow: 0,
  };
  updateScoreboard(scores, scores);

  let secondsElapsed = 0;
  const maxSeconds = 3;

  setStage(
    "opening",
    "Opening Ceremony",
    "Initializing scores and kicking off Sports Day with 1-second announcements...",
  );
  logEvent("Starting Sports Day Opening Ceremony...");

  const intervalId = setInterval(() => {
    secondsElapsed += 1;
    logEvent(
      `Opening Ceremony running... (${secondsElapsed}s / ${maxSeconds}s)`,
    );

    if (secondsElapsed >= maxSeconds) {
      clearInterval(intervalId);
      logEvent("Opening Ceremony complete! All teams start with 0 points.");
      callback(scores, LongJump);
    }
  }, 1000);
}

function Race100M(scores, nextCallback) {
  setStage(
    "race",
    "100M Sprint (3s Simulation)",
    "Simulating race times for Red, Blue, Green, and Yellow...",
  );
  logEvent("100M Race started — results in 3 seconds...");

  setTimeout(() => {
    const previousScores = cloneScores(scores);
    const times = {};

    for (const color of TEAMS) {
      times[color] = Number((10 + Math.random() * 5).toFixed(2));
    }

    const rankings = [...TEAMS].sort((a, b) => times[a] - times[b]);
    const [first, second, third] = rankings;

    scores[first] += 50;
    scores[second] += 25;
    scores[third] += 10;

    logEvent(
      `100M Race finished: 1st ${first.toUpperCase()} (${times[first]}s, +50), ` +
        `2nd ${second.toUpperCase()} (${times[second]}s, +25), ` +
        `3rd ${third.toUpperCase()} (${times[third]}s, +10)`,
    );
    logEvent(
      `Scores updated: Prev ${JSON.stringify(previousScores)} -> Now ${JSON.stringify(scores)}`,
    );
    updateScoreboard(scores, previousScores);

    nextCallback(scores, HighJump);
  }, 3000);
}

function LongJump(scores, nextCallback) {
  setStage(
    "longjump",
    "Long Jump (2s Simulation)",
    "Selecting a random Long Jump winner to award +150 points...",
  );
  logEvent("Long Jump event started — winner announced in 2 seconds...");

  setTimeout(() => {
    const previousScores = cloneScores(scores);
    const winner = TEAMS[Math.floor(Math.random() * TEAMS.length)];
    const points = 150;

    scores[winner] += points;

    logEvent(`Long Jump winner: ${winner.toUpperCase()} (+${points} points)`);
    logEvent(
      `Scores updated: Prev ${JSON.stringify(previousScores)} -> Now ${JSON.stringify(scores)}`,
    );
    updateScoreboard(scores, previousScores);

    nextCallback(scores, AwardCeremony);
  }, 2000);
}

function requestHighJumpChoice(onResolve) {
  const modal = document.getElementById("highJumpModal");
  const input = document.getElementById("highJumpInput");
  const submitBtn = document.getElementById("hjSubmitBtn");
  const skipBtn = document.getElementById("hjSkipBtn");
  const pickButtons = document.querySelectorAll(".pick-btn");

  if (!modal || !input || !submitBtn || !skipBtn) {
    onResolve(prompt("High Jump: Which color had the highest jump?"));
    return;
  }

  let settled = false;
  input.value = "";
  modal.classList.remove("hidden");
  input.focus();

  const cleanup = (value) => {
    if (settled) return;
    settled = true;
    modal.classList.add("hidden");

    submitBtn.removeEventListener("click", handleSubmit);
    skipBtn.removeEventListener("click", handleSkip);
    input.removeEventListener("keydown", handleKey);
    pickButtons.forEach((btn) => btn.removeEventListener("click", handlePick));

    onResolve(value);
  };

  const handlePick = (e) => cleanup(e.currentTarget.dataset.pick);
  const handleSubmit = () => cleanup(input.value);
  const handleSkip = () => cleanup(null);
  const handleKey = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      handleSkip();
    }
  };

  pickButtons.forEach((btn) => btn.addEventListener("click", handlePick));
  submitBtn.addEventListener("click", handleSubmit);
  skipBtn.addEventListener("click", handleSkip);
  input.addEventListener("keydown", handleKey);
}

function HighJump(scores, nextCallback) {
  setStage(
    "highjump",
    "High Jump (User Selection)",
    "Choose the team color with the highest jump (+100 points) or skip.",
  );
  logEvent("High Jump awaiting color selection...");

  requestHighJumpChoice((rawInput) => {
    const previousScores = cloneScores(scores);

    if (rawInput === null || rawInput.trim() === "") {
      logEvent("High Jump skipped or cancelled — no points awarded.");
      updateScoreboard(scores, previousScores);
      nextCallback(scores);
      return;
    }

    const color = rawInput.trim().toLowerCase();

    if (!TEAMS.includes(color)) {
      logEvent(
        `High Jump ignored "${rawInput.trim()}" (not a valid color) — no points awarded.`,
      );
      updateScoreboard(scores, previousScores);
      nextCallback(scores);
      return;
    }

    const bonus = 100;
    scores[color] += bonus;

    logEvent(`High Jump winner: ${color.toUpperCase()} (+${bonus} points)`);
    logEvent(
      `Scores updated: Prev ${JSON.stringify(previousScores)} -> Now ${JSON.stringify(scores)}`,
    );
    updateScoreboard(scores, previousScores);

    nextCallback(scores);
  });
}

function AwardCeremony(scores) {
  setStage(
    "awards",
    "Award Ceremony Complete",
    "Final rankings and champion(s) calculated from cumulative event scores.",
  );
  logEvent("=== Award Ceremony: Final Standings ===");

  const standings = Object.entries(scores).sort(([, a], [, b]) => b - a);
  standings.forEach(([color, score], idx) => {
    logEvent(`${idx + 1}. ${color.toUpperCase()} — ${score} pts`);
  });

  const topScore = standings[0][1];
  const winners = standings
    .filter(([, score]) => score === topScore)
    .map(([color]) => color.toUpperCase());

  highlightWinners(winners);

  const winnerMessage =
    winners.length > 1
      ? `Tie for 1st Place: ${winners.join(" & ")} with ${topScore} points!`
      : `Champion: ${winners[0]} wins Sports Day with ${topScore} points!`;

  logEvent(winnerMessage);
  showWinnerBanner(winnerMessage);

  const startBtn = document.getElementById("startBtn");
  if (startBtn) startBtn.disabled = false;
}

function resetUI() {
  const startBtn = document.getElementById("startBtn");
  if (startBtn) startBtn.disabled = false;

  latestScores = { red: 0, blue: 0, green: 0, yellow: 0 };
  latestDeltas = { red: 0, blue: 0, green: 0, yellow: 0 };
  updateScoreboard(latestScores);
  highlightWinners([]);
  hideWinnerBanner();

  document.querySelectorAll(".step-pill").forEach((pill) => {
    pill.classList.remove("active", "done");
  });

  setStage(
    "opening",
    "Ready to begin",
    'Click "Start Sports Day" to run Opening Ceremony, 100M Race, Long Jump, High Jump, and Award Ceremony.',
  );
  document
    .querySelectorAll(".step-pill")
    .forEach((pill) => pill.classList.remove("active"));
}

document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("startBtn");
  const resetBtn = document.getElementById("resetBtn");
  const clearLogBtn = document.getElementById("clearLogBtn");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      startBtn.disabled = true;
      const logEl = document.getElementById("eventLog");
      if (logEl) {
        logEl.innerHTML = "";
      }
      OpeningCeremony(Race100M);
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener("click", resetUI);
  }

  if (clearLogBtn) {
    clearLogBtn.addEventListener("click", () => {
      const logEl = document.getElementById("eventLog");
      if (logEl) {
        logEl.innerHTML = '<p class="log-placeholder">Log cleared.</p>';
      }
    });
  }
});
