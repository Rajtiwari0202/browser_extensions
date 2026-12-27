# Study Clock

A lightweight, distraction-free Chrome/Edge extension that keeps a draggable floating timer on your screen while you study, tracks your daily study hours and consecutive streak, and alerts you when Pomodoro sessions finish.

## Features

* **Dual Timer Modes:** Switch seamlessly between a count-up **Stopwatch** and a 25-minute **Pomodoro** countdown.
* **Draggable Floating Overlay:** A sleek, unobtrusive mini-timer pill stays visible in the corner of your browser tabs (built with Shadow DOM so webpage CSS never interferes with it).
* **Daily Study Streak & Hours Log:** Automatically saves your studied time per day (`YYYY-MM-DD`) and tracks your consecutive daily study streak.
* **Audio Chime & Desktop Notifications:** Plays a synthesized Web Audio API chime (zero external audio files required) and sends a native browser notification when a Pomodoro session ends.
* **Accurate Background Timing:** Uses timestamp deltas (`Date.now()`) and `chrome.alarms` so your clock stays accurate even when the popup is closed or Chrome puts the service worker to sleep.

## Project Structure

```text
study-clock/
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── manifest.json
├── background.js
├── content.js
├── popup.html
└── popup.js
```

## Installation

1. Open Chrome (or Edge / Brave) and go to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked** and select the `study-clock` folder.
4. Pin **Study Clock** to your toolbar for quick access.

## Usage

* **Start / Pause / Reset:** Control the timer either from the toolbar popup or directly from the floating pill on any webpage.
* **Move the Overlay:** Click and drag the floating pill anywhere on your screen.
* **Toggle Overlay Visibility:** Uncheck **Floating On-Page Timer** inside the extension popup whenever you want to hide the pill.
