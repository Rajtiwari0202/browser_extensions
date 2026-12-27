const clockEl = document.getElementById("clock");
const toggleBtn = document.getElementById("toggleBtn");
const resetBtn = document.getElementById("resetBtn");
const modeSelect = document.getElementById("modeSelect");
const overlayToggle = document.getElementById("overlayToggle");
const streakVal = document.getElementById("streakVal");
const todayVal = document.getElementById("todayVal");

const POMODORO_MS = 25 * 60 * 1000;

function getTodayKey() {
  return new Date().toISOString().split("T")[0];
}

function formatTime(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${h}:${m}:${s}`;
}

function formatHoursMins(ms) {
  const totalMin = Math.floor(ms / 60000);
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  return `${h}h ${m}m`;
}

function updateUI() {
  chrome.storage.local.get(
    [
      "isRunning",
      "startTime",
      "elapsedBeforePause",
      "mode",
      "showOverlay",
      "dailyLog",
      "streak",
    ],
    (data) => {
      modeSelect.value = data.mode || "stopwatch";
      toggleBtn.textContent = data.isRunning ? "Pause" : "Start";
      overlayToggle.checked = data.showOverlay !== false;

      let activeDelta = 0;
      if (data.isRunning && data.startTime) {
        activeDelta = Date.now() - data.startTime;
      }
      const totalElapsed = (data.elapsedBeforePause || 0) + activeDelta;

      if (data.mode === "pomodoro") {
        clockEl.textContent = formatTime(POMODORO_MS - totalElapsed);
      } else {
        clockEl.textContent = formatTime(totalElapsed);
      }

      // Update Streak & Today's total (including live running time)
      const streak = data.streak || 0;
      streakVal.textContent = `${streak} ${streak === 1 ? "day" : "days"}`;

      const todaySaved = (data.dailyLog && data.dailyLog[getTodayKey()]) || 0;
      todayVal.textContent = formatHoursMins(todaySaved + activeDelta);
    },
  );
}

toggleBtn.addEventListener("click", () => {
  chrome.storage.local.get(
    ["isRunning", "startTime", "elapsedBeforePause", "mode"],
    (data) => {
      if (data.isRunning) {
        const activeDelta = Date.now() - data.startTime;
        const elapsed = (data.elapsedBeforePause || 0) + activeDelta;
        chrome.alarms.clear("pomodoroDone");
        chrome.runtime.sendMessage(
          { type: "LOG_TIME", ms: activeDelta },
          () => {
            chrome.storage.local.set(
              {
                isRunning: false,
                startTime: null,
                elapsedBeforePause: elapsed,
              },
              updateUI,
            );
          },
        );
      } else {
        const elapsed = data.elapsedBeforePause || 0;
        if (data.mode === "pomodoro") {
          const remainingMin = (POMODORO_MS - elapsed) / 60000;
          if (remainingMin > 0)
            chrome.alarms.create("pomodoroDone", {
              delayInMinutes: remainingMin,
            });
        }
        chrome.storage.local.set(
          { isRunning: true, startTime: Date.now() },
          updateUI,
        );
      }
    },
  );
});

resetBtn.addEventListener("click", () => {
  chrome.storage.local.get(["isRunning", "startTime"], (data) => {
    const activeDelta =
      data.isRunning && data.startTime ? Date.now() - data.startTime : 0;
    chrome.alarms.clear("pomodoroDone");
    chrome.runtime.sendMessage({ type: "LOG_TIME", ms: activeDelta }, () => {
      chrome.storage.local.set(
        { isRunning: false, startTime: null, elapsedBeforePause: 0 },
        updateUI,
      );
    });
  });
});

modeSelect.addEventListener("change", () => {
  chrome.alarms.clear("pomodoroDone");
  chrome.storage.local.set(
    {
      mode: modeSelect.value,
      isRunning: false,
      startTime: null,
      elapsedBeforePause: 0,
    },
    updateUI,
  );
});

overlayToggle.addEventListener("change", () => {
  chrome.storage.local.set({ showOverlay: overlayToggle.checked });
});

setInterval(updateUI, 500);
updateUI();
