const statusBox = document.getElementById("status");
const buttons = Array.from(document.querySelectorAll("button[data-track]"));

function showStatus(message, kind = "") {
  statusBox.textContent = message;
  statusBox.className = kind;
}

for (const button of buttons) {
  button.addEventListener("click", async () => {
    const track = button.dataset.track;
    buttons.forEach((item) => { item.disabled = true; });
    showStatus("Downloading the latest engine and injecting it into the active tab…");

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      if (!tab || !Number.isInteger(tab.id)) throw new Error("No active browser tab was found.");

      const result = await chrome.runtime.sendMessage({
        type: "RUN_AUTOPILOT_ENGINE",
        track,
        tabId: tab.id
      });

      if (!result || !result.ok) throw new Error(result?.message || "The engine could not be started.");
      showStatus(result.message, "success");
    } catch (error) {
      showStatus(error?.message || String(error), "error");
    } finally {
      buttons.forEach((item) => { item.disabled = false; });
    }
  });
}
