const TEAMS = ["red", "blue", "green", "yellow"];

function logMessage(message) {
  console.log(message);
  const logEl = document.getElementById("eventLog");
  if (!logEl) return;

  if (logEl.dataset.fresh !== "true") {
    logEl.textContent = "";
    logEl.dataset.fresh = "true";
  }
  logEl.textContent += message + "\n";
  logEl.scrollTop = logEl.scrollHeight;
}

function renderScores(scores) {
  for (const color of TEAMS) {
    const el = document.getElementById(`score-${color}`);
    if (el) {
      el.textContent = scores[color];
    }
  }
}

function cloneScores(scores) {
  return { ...scores };
}

function OpeningCeremony(callback) {
  const scores = {
    red: 0,
    blue: 0,
    green: 0,
    yellow: 0,
  };
  renderScores(scores);

  let secondsElapsed = 0;
  const maxSeconds = 3;

  logMessage("Starting Sports Day Opening Ceremony...");

  const intervalId = setInterval(() => {
    secondsElapsed += 1;
    logMessage(`Opening Ceremony in progress... (${secondsElapsed}s)`);

    if (secondsElapsed >= maxSeconds) {
      clearInterval(intervalId);
      logMessage("Opening Ceremony complete! Initial scores set to 0.");
      callback(scores, LongJump);
    }
  }, 1000);
}

function Race100M(scores, nextCallback) {
  logMessage("\n--- 100M Race starting in 3 seconds ---");

  setTimeout(() => {
    const previousScores = cloneScores(scores);

    // Random completion times between 10.00s and 15.00s
    const times = {};
    for (const color of TEAMS) {
      times[color] = Number((10 + Math.random() * 5).toFixed(2));
    }

    const rankings = [...TEAMS].sort((a, b) => times[a] - times[b]);
    const [first, second, third] = rankings;

    scores[first] += 50;
    scores[second] += 25;
    scores[third] += 10;

    logMessage(
      `100M Results -> 1st: ${first.toUpperCase()} (${times[first]}s, +50), ` +
        `2nd: ${second.toUpperCase()} (${times[second]}s, +25), ` +
        `3rd: ${third.toUpperCase()} (${times[third]}s, +10)`,
    );
    logMessage(`Previous Scores: ${JSON.stringify(previousScores)}`);
    logMessage(`Updated Scores:  ${JSON.stringify(scores)}`);
    renderScores(scores);

    nextCallback(scores, HighJump);
  }, 3000);
}

function LongJump(scores, nextCallback) {
  logMessage("\n--- Long Jump starting in 2 seconds ---");

  setTimeout(() => {
    const previousScores = cloneScores(scores);
    const randomIndex = Math.floor(Math.random() * TEAMS.length);
    const winner = TEAMS[randomIndex];
    const pointsAwarded = 150;

    scores[winner] += pointsAwarded;

    logMessage(
      `Long Jump Winner: ${winner.toUpperCase()} (+${pointsAwarded} points)`,
    );
    logMessage(`Previous Scores: ${JSON.stringify(previousScores)}`);
    logMessage(`Updated Scores:  ${JSON.stringify(scores)}`);
    renderScores(scores);

    nextCallback(scores, AwardCeremony);
  }, 2000);
}

function HighJump(scores, nextCallback) {
  logMessage("\n--- High Jump Event ---");
  const rawInput = prompt(
    "High Jump: Which color had the highest jump? (Red, Blue, Green, or Yellow)",
  );

  const previousScores = cloneScores(scores);

  if (rawInput === null || rawInput.trim() === "") {
    logMessage(
      "High Jump skipped: No color entered or prompt cancelled. No points awarded.",
    );
    logMessage(`Scores unchanged: ${JSON.stringify(scores)}`);
    nextCallback(scores);
    return;
  }

  const normalizedColor = rawInput.trim().toLowerCase();

  if (!TEAMS.includes(normalizedColor)) {
    logMessage(
      `High Jump input "${rawInput.trim()}" is not a valid team color. No points awarded.`,
    );
    logMessage(`Scores unchanged: ${JSON.stringify(scores)}`);
    nextCallback(scores);
    return;
  }

  const bonusPoints = 100;
  scores[normalizedColor] += bonusPoints;

  logMessage(
    `High Jump Winner: ${normalizedColor.toUpperCase()} (+${bonusPoints} points)`,
  );
  logMessage(`Previous Scores: ${JSON.stringify(previousScores)}`);
  logMessage(`Updated Scores:  ${JSON.stringify(scores)}`);
  renderScores(scores);

  nextCallback(scores);
}

function AwardCeremony(scores) {
  logMessage("\n=== Award Ceremony & Final Standings ===");

  const sortedStandings = Object.entries(scores).sort(([, a], [, b]) => b - a);
  sortedStandings.forEach(([color, score], idx) => {
    logMessage(`${idx + 1}. ${color.toUpperCase()} — ${score} pts`);
  });

  const highestScore = sortedStandings[0][1];
  const champions = sortedStandings
    .filter(([, score]) => score === highestScore)
    .map(([color]) => color.toUpperCase());

  if (champions.length > 1) {
    logMessage(
      `It's a tie for 1st place between: ${champions.join(" & ")} with ${highestScore} points!`,
    );
  } else {
    logMessage(`Overall Winner: ${champions[0]} with ${highestScore} points!`);
  }

  const startBtn = document.getElementById("startBtn");
  if (startBtn) {
    startBtn.disabled = false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const startBtn = document.getElementById("startBtn");
  const clearBtn = document.getElementById("clearBtn");

  if (startBtn) {
    startBtn.addEventListener("click", () => {
      startBtn.disabled = true;
      const logEl = document.getElementById("eventLog");
      if (logEl) {
        logEl.textContent = "";
        logEl.dataset.fresh = "true";
      }
      OpeningCeremony(Race100M);
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      const logEl = document.getElementById("eventLog");
      if (logEl) {
        logEl.textContent = "";
        logEl.dataset.fresh = "true";
      }
    });
  }
});
