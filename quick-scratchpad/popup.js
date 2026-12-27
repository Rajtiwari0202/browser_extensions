const pad = document.getElementById("pad");
const statusEl = document.getElementById("status");
const snippetTitle = document.getElementById("snippetTitle");
const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const snippetList = document.getElementById("snippetList");

function renderSnippets(snippets) {
  snippetList.innerHTML = "";
  if (!snippets.length) {
    snippetList.innerHTML = `<div style="color:#71717a;font-size:11px;">No pinned snippets yet.</div>`;
    return;
  }

  snippets.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "snippet-item";

    const name = document.createElement("span");
    name.className = "snippet-name";
    name.textContent = item.title;
    name.title = item.code;

    const btns = document.createElement("div");
    btns.className = "snippet-btns";

    const copyBtn = document.createElement("button");
    copyBtn.className = "sec";
    copyBtn.textContent = "Copy";
    copyBtn.onclick = () => {
      navigator.clipboard.writeText(item.code);
      copyBtn.textContent = "Copied!";
      setTimeout(() => (copyBtn.textContent = "Copy"), 1000);
    };

    const delBtn = document.createElement("button");
    delBtn.className = "del";
    delBtn.textContent = "×";
    delBtn.onclick = () => {
      snippets.splice(index, 1);
      chrome.storage.local.set({ snippets }, () => renderSnippets(snippets));
    };

    btns.append(copyBtn, delBtn);
    row.append(name, btns);
    snippetList.appendChild(row);
  });
}

// Load saved scratchpad and pinned snippets
chrome.storage.local.get(["scratchpadText", "snippets"], (data) => {
  pad.value = data.scratchpadText || "";
  renderSnippets(data.snippets || []);
});

// Auto-save scratchpad on typing
pad.addEventListener("input", () => {
  statusEl.textContent = "Saving...";
  chrome.storage.local.set({ scratchpadText: pad.value }, () => {
    statusEl.textContent = "Saved";
  });
});

// Pin current scratchpad content as a named snippet
saveBtn.addEventListener("click", () => {
  const code = pad.value.trim();
  if (!code) return;
  const title = snippetTitle.value.trim() || code.slice(0, 24);

  chrome.storage.local.get(["snippets"], (data) => {
    const snippets = data.snippets || [];
    snippets.unshift({ title, code });
    chrome.storage.local.set({ snippets }, () => {
      snippetTitle.value = "";
      renderSnippets(snippets);
    });
  });
});

clearBtn.addEventListener("click", () => {
  pad.value = "";
  chrome.storage.local.set({ scratchpadText: "" }, () => {
    statusEl.textContent = "Cleared";
  });
});
