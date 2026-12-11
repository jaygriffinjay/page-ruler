// The extension's background worker: the shortcut (or the toolbar button) injects the ruler's script
// into the tab in front, which turns the ruler on or off there. activeTab grants that tab, and only
// at that moment, so the extension needs no standing access to any site.

/** Runs the ruler's script in a tab; pages extensions can't touch (brave://, the Web Store) are skipped. */
function toggle(tab) {
  if (!tab?.id) return;
  chrome.scripting
    .executeScript({ target: { tabId: tab.id }, files: ["content.js"] })
    .catch(() => {});
}

chrome.commands.onCommand.addListener((command, tab) => {
  if (command === "toggle-ruler") toggle(tab);
});

chrome.action.onClicked.addListener(toggle);
