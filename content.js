(() => {
  const DEFAULT = {
    enabled: true,
    threshold: 30,
    hideShorts: true,
    hideMixes: true,
    hidePosts: true
  };
  let config = { ...DEFAULT };
  let hiddenCount = 0;
  let observer = null;

  function loadConfig() {
    return new Promise((resolve) => {
      chrome.storage.sync.get(DEFAULT, (data) => {
        config = data;
        resolve();
      });
    });
  }

  chrome.storage.onChanged.addListener((changes) => {
    for (const key of Object.keys(changes)) {
      config[key] = changes[key].newValue;
    }
    refilterAll();
  });

  function isAd(el) {
    return !!el.closest("ytd-ad-slot-renderer");
  }

  function isShorts(el) {
    return (
      el.hasAttribute("is-shorts") ||
      !!el.querySelector("[is-shorts]") ||
      !!el.querySelector('a[href*="/shorts/"]')
    );
  }

  function isMix(el) {
    return !!(
      el.querySelector('a[href*="start_radio=1"]') ||
      el.querySelector('a[href*="list=RD"]')
    );
  }

  function isPost(el) {
    return !!(
      el.querySelector("ytd-post-renderer") ||
      el.querySelector('a[href*="/post/"]')
    );
  }

  function getTimeText(card) {
    const spans = card.querySelectorAll(
      "#metadata-line span.inline-metadata-item, " +
      "span.yt-content-metadata-view-model__metadata-text"
    );
    for (const span of spans) {
      const txt = span.textContent.trim();
      if (
        txt &&
        (/ago/i.test(txt) ||
          /前/.test(txt) ||
          /hace/i.test(txt) ||
          /il y a/i.test(txt) ||
          /vor/i.test(txt) ||
          /назад/i.test(txt) ||
          /fa$/i.test(txt) ||
          /há/i.test(txt))
      ) {
        return txt;
      }
    }
    return null;
  }

  function applyToggle(card, shouldHide) {
    if (shouldHide) {
      if (!card.classList.contains("ytf-hidden")) {
        card.classList.add("ytf-hidden");
        hiddenCount++;
        updateBadge();
      }
    } else {
      if (card.classList.contains("ytf-hidden")) {
        card.classList.remove("ytf-hidden");
        hiddenCount--;
        updateBadge();
      }
    }
  }

  function processCard(card, retries = 0) {
    if (isAd(card)) return;

    if (isShorts(card)) {
      applyToggle(card, config.hideShorts);
      return;
    }

    if (isMix(card)) {
      applyToggle(card, config.hideMixes);
      return;
    }

    if (isPost(card)) {
      applyToggle(card, config.hidePosts);
      return;
    }

    const timeText = getTimeText(card);

    if (!timeText) {
      if (retries < 5) {
        setTimeout(
          () => processCard(card, retries + 1),
          500 * (retries + 1)
        );
      }
      return;
    }

    const days = YTF_DateParser.parse(timeText);

    if (days === -1) return;

    if (!config.enabled) {
      card.classList.remove("ytf-hidden");
      return;
    }

    if (days > config.threshold) {
      if (!card.classList.contains("ytf-hidden")) {
        card.classList.add("ytf-hidden");
        hiddenCount++;
        updateBadge();
      }
    } else {
      if (card.classList.contains("ytf-hidden")) {
        card.classList.remove("ytf-hidden");
        hiddenCount--;
        updateBadge();
      }
    }
  }

  function isPostShelf(shelf) {
    const title = shelf.querySelector("#title")
      ?.textContent?.trim() ?? "";
    return /post|貼文/i.test(title);
  }

  function hideShortsShelf() {
    const shelves = document.querySelectorAll(
      "ytd-rich-shelf-renderer[is-shorts]"
    );
    shelves.forEach((shelf) => {
      if (config.hideShorts) {
        shelf.classList.add("ytf-hidden");
      } else {
        shelf.classList.remove("ytf-hidden");
      }
    });
  }

  function hidePostsShelf() {
    const shelves = document.querySelectorAll(
      "ytd-rich-shelf-renderer:not([is-shorts])"
    );
    shelves.forEach((shelf) => {
      if (config.hidePosts && isPostShelf(shelf)) {
        shelf.classList.add("ytf-hidden");
      } else {
        shelf.classList.remove("ytf-hidden");
      }
    });
  }

  function refilterAll() {
    hiddenCount = 0;
    hideShortsShelf();
    hidePostsShelf();
    const cards = document.querySelectorAll(
      "ytd-rich-item-renderer"
    );
    cards.forEach((card) => {
      card.classList.remove("ytf-hidden");
      processCard(card);
    });
    updateBadge();
  }

  function updateBadge() {
    if (!chrome.runtime?.id) return;
    chrome.runtime
      .sendMessage({
        type: "updateBadge",
        count: hiddenCount,
        enabled: config.enabled
      })
      .catch(() => {});
  }

  function observeGrid() {
    const grid = document.querySelector(
      "ytd-rich-grid-renderer"
    );
    if (!grid) {
      setTimeout(observeGrid, 1000);
      return;
    }

    if (observer) observer.disconnect();

    observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (
            node.matches?.(
              "ytd-rich-shelf-renderer[is-shorts]"
            )
          ) {
            if (config.hideShorts) {
              node.classList.add("ytf-hidden");
            }
          }
          if (
            node.matches?.(
              "ytd-rich-shelf-renderer:not([is-shorts])"
            ) &&
            config.hidePosts &&
            isPostShelf(node)
          ) {
            node.classList.add("ytf-hidden");
          }
          if (node.matches?.("ytd-rich-item-renderer")) {
            processCard(node);
          }
          const inner = node.querySelectorAll?.(
            "ytd-rich-item-renderer"
          );
          if (inner) inner.forEach((c) => processCard(c));
        }
      }
    });

    observer.observe(grid, {
      childList: true,
      subtree: true
    });

    refilterAll();
  }

  function onNavigate() {
    hiddenCount = 0;
    updateBadge();
    setTimeout(observeGrid, 500);
  }

  chrome.runtime.onMessage.addListener(
    (message, _sender, sendResponse) => {
      if (message.type === "getCount") {
        sendResponse({ count: hiddenCount });
      }
    }
  );

  async function init() {
    await loadConfig();

    window.addEventListener(
      "yt-navigate-finish",
      onNavigate
    );
    window.addEventListener("popstate", onNavigate);

    observeGrid();
  }

  init();
})();
