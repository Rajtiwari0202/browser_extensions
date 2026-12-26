let isEnabled = true;

chrome.storage.sync.get(["enabled"], (result) => {
  isEnabled = result.enabled !== undefined ? result.enabled : true;
  if (isEnabled) {
    scanAndConvert(document.body);
  }
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.enabled) {
    isEnabled = changes.enabled.newValue;
    if (isEnabled) {
      scanAndConvert(document.body);
    } else {
      location.reload();
    }
  }
});

// Matches: "2026-12-26 03:29:00 UTC", "2026-12-26 03:29 UTC", or "03:29 UTC"
const utcRegex =
  /(?:(\d{4})-(\d{2})-(\d{2})[\sT]+)?([01]?\d|2[0-3]):([0-5]\d)(?::([0-5]\d))?\s*UTC\b/g;

function convertUtcToLocal(match, year, month, day, hours, minutes, seconds) {
  const now = new Date();
  const hasDate = Boolean(year && month && day);

  const utcDate = new Date(
    Date.UTC(
      hasDate ? parseInt(year, 10) : now.getUTCFullYear(),
      hasDate ? parseInt(month, 10) - 1 : now.getUTCMonth(),
      hasDate ? parseInt(day, 10) : now.getUTCDate(),
      parseInt(hours, 10),
      parseInt(minutes, 10),
      seconds ? parseInt(seconds, 10) : 0,
    ),
  );

  const timeOptions = {
    hour: "2-digit",
    minute: "2-digit",
    timeZoneName: "short",
  };

  if (hasDate) {
    const localDateTime = utcDate.toLocaleString([], {
      month: "short",
      day: "numeric",
      ...timeOptions,
    });
    return `${match} (${localDateTime})`;
  }

  const localTime = utcDate.toLocaleTimeString([], timeOptions);
  return `${match} (${localTime})`;
}

function scanAndConvert(rootNode) {
  if (!isEnabled || !rootNode) return;

  const walker = document.createTreeWalker(
    rootNode,
    NodeFilter.SHOW_TEXT,
    null,
    false,
  );

  let node;
  while ((node = walker.nextNode())) {
    const parentTag = node.parentElement?.tagName;
    if (parentTag === "SCRIPT" || parentTag === "STYLE") continue;
    if (node.nodeValue.includes("(") && node.nodeValue.includes("UTC"))
      continue;

    if (utcRegex.test(node.nodeValue)) {
      utcRegex.lastIndex = 0;
      node.nodeValue = node.nodeValue.replace(utcRegex, convertUtcToLocal);
    }
  }
}

const observer = new MutationObserver((mutations) => {
  if (!isEnabled) return;
  for (const mutation of mutations) {
    for (const addedNode of mutation.addedNodes) {
      if (addedNode.nodeType === Node.ELEMENT_NODE) {
        scanAndConvert(addedNode);
      }
    }
  }
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});
