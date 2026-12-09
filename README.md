# Sports Day — Asynchronous JavaScript Callback Simulator

An interactive Sports Day event simulator built with vanilla HTML, CSS, and JavaScript to demonstrate **asynchronous JavaScript using callback chains**, timers (`setInterval` / `setTimeout`), score state tracking, input validation, and live UI updates.

**Live Deployment:** [https://sports-day-winner.netlify.app/](https://sports-day-winner.netlify.app/)

## Features

- **Callback Execution Chain:** Runs events sequentially via callbacks (`OpeningCeremony` → `Race100M` → `LongJump` → `HighJump` → `AwardCeremony`).
- **Timed Event Simulations:**
  - **Opening Ceremony:** Initializes team scores (`red`, `blue`, `green`, `yellow`) to `0` and logs 1-second progress updates.
  - **100M Race (`3000 ms` delay):** Generates random completion times with a live countdown, ranks top finishers (`+50`, `+25`, `+10`), logs previous and updated scores, and triggers the next callback.
  - **Long Jump (`2000 ms` delay):** Randomly picks a winner (`+150` points) with a live countdown, logs score changes, and passes control forward.
  - **High Jump:** Lets the user pick a winning color (`+100` points) via quick-pick buttons or text input, safely handling empty, cancelled, or invalid inputs without breaking the chain.
  - **Award Ceremony:** Sorts final standings, supports 1st-place ties, highlights the winner card(s) with a crown (`👑`), and displays the final champion banner.
- **Live Scoreboard & Event Log:** Shows current scores, latest point deltas, rankings, stage progress, countdown badges, and both on-screen and `console.log` entries.

## Project Structure

```text
sports-day-callbacks/
├── index.html
├── styles.css
├── script.js
└── README.md
