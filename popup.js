const enabledEl = document.getElementById("enabled");
const thresholdRow = document.getElementById("thresholdRow");
const thresholdEl = document.getElementById("threshold");
const hideShortsEl = document.getElementById("hideShorts");
const hideMixesEl = document.getElementById("hideMixes");
const hidePostsEl = document.getElementById("hidePosts");
const countEl = document.getElementById("count");

const DEFAULT = {
  enabled: true,
  threshold: 30,
  hideShorts: true,
  hideMixes: true,
  hidePosts: true
};

function syncThresholdVisibility(enabled) {
  thresholdRow.style.display = enabled ? "" : "none";
}

chrome.storage.sync.get(DEFAULT, (data) => {
  enabledEl.checked = data.enabled;
  thresholdEl.value = String(data.threshold);
  hideShortsEl.checked = data.hideShorts;
  hideMixesEl.checked = data.hideMixes;
  hidePostsEl.checked = data.hidePosts;
  syncThresholdVisibility(data.enabled);
});

enabledEl.addEventListener("change", () => {
  chrome.storage.sync.set({ enabled: enabledEl.checked });
  syncThresholdVisibility(enabledEl.checked);
});

thresholdEl.addEventListener("change", () => {
  chrome.storage.sync.set({
    threshold: parseInt(thresholdEl.value, 10)
  });
});

hideShortsEl.addEventListener("change", () => {
  chrome.storage.sync.set({
    hideShorts: hideShortsEl.checked
  });
});

hideMixesEl.addEventListener("change", () => {
  chrome.storage.sync.set({
    hideMixes: hideMixesEl.checked
  });
});

hidePostsEl.addEventListener("change", () => {
  chrome.storage.sync.set({
    hidePosts: hidePostsEl.checked
  });
});

chrome.tabs.query(
  { active: true, currentWindow: true },
  (tabs) => {
    if (!tabs[0]) return;
    chrome.tabs
      .sendMessage(tabs[0].id, { type: "getCount" })
      .then((resp) => {
        if (resp?.count != null) {
          countEl.textContent = resp.count;
        }
      })
      .catch(() => {});
  }
);
