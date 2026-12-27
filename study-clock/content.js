(() => {
  if (document.getElementById("study-clock-host")) return;

  const POMODORO_MS = 25 * 60 * 1000;
  const host = document.createElement("div");
  host.id = "study-clock-host";
  host.style.cssText =
    "position: fixed; bottom: 20px; right: 20px; z-index: 2147483647;";
  document.documentElement.appendChild(host);

  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>
      .pill {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(24, 24, 27, 0.92);
        backdrop-filter: blur(8px);
        color: #f4f4f5;
        border: 1px solid #3f3f46;
        border-radius: 999px;
        padding: 6px 12px;
        font-family: system-ui, -apple-system, sans-serif;
        font-size: 13px;
        font-weight: 600;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.4);
        cursor: grab;
        user-select: none;
      }
      .pill:active { cursor: grabbing; }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #71717a;
      }
      .dot.active {
        background: #3b82f6;
        box-shadow: 0 0 8px #3b82f6;
      }
      #time { font-variant-numeric: tabular-nums; letter-spacing: 0.5px; }
      button {
        background: #27272a;
        color: #e4e4e7;
        border: 1px solid #3f3f46;
        border-radius: 50%;
        width: 22px;
        height: 22px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        font-size: 10px;
        padding: 0;
      }
      button:hover { background: #3b82f6; border-color: #3b82f6; color: white; }
    </style>
    <div class="pill" id="pill">
      <div class="dot" id="dot"></div>
      <span id="time">00:00:00</span>
      <button id="btn" title="Start / Pause">▶</button>
    </div>
  `;

  const pill = shadow.getElementById("pill");
  const dot = shadow.getElementById("dot");
  const timeEl = shadow.getElementById("time");
  const btn = shadow.getElementById("btn");

  // Draggable logic
  let isDragging = false,
    offsetX = 0,
    offsetY = 0;
  pill.addEventListener("mousedown", (e) => {
    if (e.target === btn) return;
    isDragging = true;
    const rect = host.getBoundingClientRect();
    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
  });
  window.addEventListener("mousemove", (e) => {
    if (!isDragging) return;
    host.style.left = `${e.clientX - offsetX}px`;
    host.style.top = `${e.clientY - offsetY}px`;
    host.style.right = "auto";
    host.style.bottom = "auto";
  });
  window.addEventListener("mouseup", () => {
    isDragging = false;
  });

  // Synthesize gentle chime using Web Audio API
  function playChime() {
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.15);
        gain.gain.exponentialRampToValueAtTime(
          0.001,
          ctx.currentTime + i * 0.15 + 0.6,
        );
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(ctx.currentTime + i * 0.15);
        osc.stop(ctx.currentTime + i * 0.15 + 0.6);
      });
    } catch (e) {}
  }

  function formatTime(ms) {
    const totalSec = Math.max(0, Math.floor(ms / 1000));
    const h = String(Math.floor(totalSec / 3600)).padStart(2, "0");
    const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, "0");
    const s = String(totalSec % 60).padStart(2, "0");
    return `${h}:${m}:${s}`;
  }

  btn.addEventListener("click", () => {
    chrome.storage.local.get(
      ["isRunning", "startTime", "elapsedBeforePause", "mode"],
      (data) => {
        if (data.isRunning) {
          const sessionDelta = Date.now() - data.startTime;
          const elapsed = (data.elapsedBeforePause || 0) + sessionDelta;
          chrome.runtime.sendMessage({ type: "LOG_TIME", ms: sessionDelta });
          chrome.storage.local.set({
            isRunning: false,
            startTime: null,
            elapsedBeforePause: elapsed,
          });
        } else {
          chrome.storage.local.set({ isRunning: true, startTime: Date.now() });
        }
      },
    );
  });

  setInterval(() => {
    chrome.storage.local.get(
      [
        "isRunning",
        "startTime",
        "elapsedBeforePause",
        "mode",
        "showOverlay",
        "playChimePending",
      ],
      (data) => {
        host.style.display = data.showOverlay === false ? "none" : "block";

        if (data.playChimePending) {
          chrome.storage.local.set({ playChimePending: false });
          playChime();
        }

        dot.classList.toggle("active", !!data.isRunning);
        btn.textContent = data.isRunning ? "⏸" : "▶";

        let totalElapsed = data.elapsedBeforePause || 0;
        if (data.isRunning && data.startTime) {
          totalElapsed += Date.now() - data.startTime;
        }

        if (data.mode === "pomodoro") {
          timeEl.textContent = formatTime(POMODORO_MS - totalElapsed);
        } else {
          timeEl.textContent = formatTime(totalElapsed);
        }
      },
    );
  }, 500);
})();
