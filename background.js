chrome.runtime.onMessage.addListener(
  (message, sender) => {
    if (message.type !== "updateBadge") return;

    const tabId = sender.tab?.id;
    if (!tabId) return;

    if (!message.enabled) {
      chrome.action.setBadgeText({
        text: "OFF",
        tabId
      });
      chrome.action.setBadgeBackgroundColor({
        color: "#888",
        tabId
      });
      return;
    }

    const count = message.count || 0;
    chrome.action.setBadgeText({
      text: count > 0 ? String(count) : "",
      tabId
    });
    chrome.action.setBadgeBackgroundColor({
      color: "#cc0000",
      tabId
    });
  }
);

chrome.runtime.onInstalled.addListener(async () => {
  const tabs = await chrome.tabs.query({
    url: "https://www.youtube.com/*"
  });
  for (const tab of tabs) {
    chrome.scripting
      .executeScript({
        target: { tabId: tab.id },
        files: ["date-parser.js", "content.js"]
      })
      .catch(() => {});
    chrome.scripting
      .insertCSS({
        target: { tabId: tab.id },
        files: ["styles.css"]
      })
      .catch(() => {});
  }
});
