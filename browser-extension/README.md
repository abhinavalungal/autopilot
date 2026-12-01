# GeoEmissions Autopilot Loader

## Why this extension is needed

The GeoEmissions page's Content Security Policy blocks both external script elements and cross-origin fetches from the page. A bookmarklet cannot download the live engine under that policy.

This extension downloads the engine in its own service worker (with explicit permission for jsDelivr), then injects it into the active tab using the browser's scripting API. The extension is invoked only when the user clicks one of its buttons.

## Install in Microsoft Edge

1. Download the repository ZIP from GitHub and extract it.
2. Open `edge://extensions`.
3. Turn on **Developer mode**.
4. Click **Load unpacked**.
5. Select the extracted `browser-extension` folder (the one containing `manifest.json`).
6. Open GeoEmissions and navigate to a report.
7. Click the Extensions icon, open **GeoEmissions Autopilot**, and choose **Emission Autopilot**.

## Live engine updates

Every run downloads the current engine from the repository's `main` branch through jsDelivr. Updating the engine JavaScript does not require reinstalling the extension.

- Emission: `emission_autopilot.js`
- Classic: `autopilot.js`

The repository currently does not contain `performance_autopilot.js`, so the second option is labelled Classic rather than Performance.

## Permissions

- `activeTab`: temporary access to the tab in which the user invokes the extension.
- `scripting`: inject the selected engine into that tab.
- `https://cdn.jsdelivr.net/*`: fetch the latest engine files.

The extension checks that the active page is on a `geoserves.com` domain before running. If your GeoEmissions application uses a different hostname, update `isAllowedHost()` in `service-worker.js` and reload the extension.
