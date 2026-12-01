const ENGINE_URLS = Object.freeze({
  emission: "https://cdn.jsdelivr.net/gh/abhinavalungal/autopilot@main/emission_autopilot.js",
  classic: "https://cdn.jsdelivr.net/gh/abhinavalungal/autopilot@main/autopilot.js"
});

function isAllowedHost(urlValue) {
  try {
    const url = new URL(urlValue);
    return url.protocol === "https:" &&
      (url.hostname === "geoserves.com" || url.hostname.endsWith(".geoserves.com"));
  } catch {
    return false;
  }
}

async function runEngine(track, tabId) {
  const scriptUrl = ENGINE_URLS[track];
  if (!scriptUrl) throw new Error("Unknown Autopilot engine selected.");
  if (!Number.isInteger(tabId)) throw new Error("Could not identify the active tab. Reopen the extension and try again.");

  const tab = await chrome.tabs.get(tabId);
  if (!tab.url || !isAllowedHost(tab.url)) {
    throw new Error("Open your GeoEmissions application first, then run Autopilot from that tab.");
  }

  const response = await fetch(scriptUrl + "?t=" + Date.now(), {
    cache: "no-store",
    redirect: "follow"
  });
  if (!response.ok) throw new Error("Could not download the latest engine (HTTP " + response.status + ").");

  const source = await response.text();
  if (source.length < 1000 || !/injectControlPanel\s*\(\s*\)\s*;?/.test(source)) {
    throw new Error("The CDN response did not look like a valid Autopilot engine. Try again after the repository update finishes.");
  }

  await chrome.scripting.executeScript({
    target: { tabId },
    world: "MAIN",
    func: (scriptText) => {
      // The target app's current CSP explicitly permits eval(). The extension
      // injects this function through chrome.scripting in the MAIN world.
      (0, eval)(scriptText);
    },
    args: [source]
  });

  return {
    ok: true,
    message: track === "emission"
      ? "Latest Emission Autopilot loaded in GeoEmissions."
      : "Latest classic Autopilot loaded in GeoEmissions."
  };
}

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "RUN_AUTOPILOT_ENGINE") return false;

  runEngine(message.track, message.tabId)
    .then(sendResponse)
    .catch((error) => sendResponse({
      ok: false,
      message: error && error.message ? error.message : String(error)
    }));

  return true;
});
