const toggle = document.getElementById("toggle");
const tzInfo = document.getElementById("tz-info");
const countdownEl = document.getElementById("countdown");
const resetLocalEl = document.getElementById("reset-local-time");

const userTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
tzInfo.textContent = `Timezone: ${userTimeZone}`;

chrome.storage.sync.get(["enabled"], (result) => {
  toggle.checked = result.enabled !== undefined ? result.enabled : true;
});

toggle.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: toggle.checked });
});

function getNextUtcMidnight() {
  const now = new Date();
  return new Date(
    Date.UTC(
      now.getUTCFullYear(),
      now.getUTCMonth(),
      now.getUTCDate() + 1,
      0,
      0,
      0,
    ),
  );
}

const nextReset = getNextUtcMidnight();
const localResetStr = nextReset.toLocaleTimeString([], {
  hour: "2-digit",
  minute: "2-digit",
  timeZoneName: "short",
});
resetLocalEl.textContent = `Resets at ${localResetStr} daily`;

function updateCountdown() {
  const now = new Date();
  const diff = getNextUtcMidnight() - now;

  const hrs = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, "0");
  const mins = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, "0");
  const secs = String(Math.floor((diff / 1000) % 60)).padStart(2, "0");

  countdownEl.textContent = `${hrs}h ${mins}m ${secs}s`;
}

updateCountdown();
setInterval(updateCountdown, 1000);
