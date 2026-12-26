# LeetCode Local Time Converter

A lightweight Chrome Extension (Manifest V3) that automatically detects `UTC` timestamps across LeetCode and appends your local timezone equivalent inline—plus a live countdown to the daily `00:00 UTC` challenge reset.

## Features

- **Instant Inline Conversion:** Converts both standalone times (`03:29 UTC`) and full date-times (`2026-12-26 03:29:00 UTC`) into your local system timezone.
- **Dynamic Page Support:** Uses `MutationObserver` and `TreeWalker` to catch timestamps loaded dynamically by React.
- **Live Daily Reset Timer:** Displays a live ticking countdown to `00:00 UTC` and your local reset time in the extension popup.
- **One-Click Toggle:** Easily enable or disable inline conversion from the toolbar popup.

## Installation (Developer Mode)

1. Clone or download this repository.
2. Open Chrome and navigate to `chrome://extensions/`.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the `leetcode-local-time` folder.
