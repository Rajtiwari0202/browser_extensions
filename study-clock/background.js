function getTodayKey() {
  return new Date().toISOString().split("T")[0]; // YYYY-MM-DD
}

function getYesterdayKey() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split("T")[0];
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(["streak"], (data) => {
    if (data.streak === undefined) {
      chrome.storage.local.set({
        isRunning: false,
        startTime: null,
        elapsedBeforePause: 0,
        mode: "stopwatch",
        showOverlay: true,
        dailyLog: {},
        streak: 0,
        lastStudyDate: null,
        playChimePending: false,
      });
    }
  });
});

// Helper to log elapsed study milliseconds into today's total & update streak
function logStudyTime(msToAdd, callback) {
  if (!msToAdd || msToAdd <= 0) {
    if (callback) callback();
    return;
  }

  chrome.storage.local.get(["dailyLog", "streak", "lastStudyDate"], (data) => {
    const today = getTodayKey();
    const yesterday = getYesterdayKey();
    const dailyLog = data.dailyLog || {};
    dailyLog[today] = (dailyLog[today] || 0) + msToAdd;

    let streak = data.streak || 0;
    const lastDate = data.lastStudyDate;

    if (lastDate !== today) {
      streak = lastDate === yesterday ? streak + 1 : 1;
    }

    chrome.storage.local.set(
      {
        dailyLog,
        streak,
        lastStudyDate: today,
      },
      callback,
    );
  });
}

// Listen for messages from popup or content script to commit time
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === "LOG_TIME") {
    logStudyTime(msg.ms, () => sendResponse({ ok: true }));
    return true;
  }
});

// Pomodoro completion alarm
chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "pomodoroDone") {
    chrome.storage.local.get(["startTime", "elapsedBeforePause"], (data) => {
      const sessionMs =
        (data.elapsedBeforePause || 0) +
        (data.startTime ? Date.now() - data.startTime : 0);

      logStudyTime(sessionMs, () => {
        chrome.storage.local.set({
          isRunning: false,
          startTime: null,
          elapsedBeforePause: 0,
          playChimePending: true,
        });

        chrome.notifications.create({
          type: "basic",
          iconUrl: "icons/icon128.png",
          title: "Pomodoro Complete!",
          message: "Great focus session! Time for a short break.",
          priority: 2,
        });
      });
    });
  }
});
