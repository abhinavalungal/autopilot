# Maritime Report Autopilot

**Vessel reports checked and approved, automatically.**

Ships send a report every day with their position, fuel and hours at sea, and each one has to be checked before it is approved. Autopilot does that checking in the browser, inside the GeoEmissions reporting platform: it approves the clean reports and hands the rest back with the problem named.

![Autopilot checking and approving a noon report](docs/screens/autopilot-1-running.png)

*Sensitive values are masked.*

## My role

I built it: the report checks, the control panel and the installer.

### Skills used in this project

| Area | Skills and where they show |
|---|---|
| **Automation** | ![JavaScript](https://img.shields.io/badge/JavaScript-1f6feb?style=flat-square) ![Browser Automation](https://img.shields.io/badge/Browser_Automation-1f6feb?style=flat-square) ![Workflow Automation](https://img.shields.io/badge/Workflow_Automation-1f6feb?style=flat-square) ![Data Validation](https://img.shields.io/badge/Data_Validation-1f6feb?style=flat-square)<br>Checks and approves reports, and stops when a data-quality rule fails |
| **Delivery** | ![Testing & Debugging](https://img.shields.io/badge/Testing_%26_Debugging-475569?style=flat-square) ![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-475569?style=flat-square) ![Git / GitHub](https://img.shields.io/badge/Git_%2F_GitHub-475569?style=flat-square)<br>17 mock scenarios for the Emission tool; a workflow refreshes the copy users load |

## The problem

- Pending reports had to be opened, read and approved one at a time.
- Checking one properly means comparing it with the report before: fuel on board, hours at sea, position and events.
- Small slips are easy to approve by mistake: a fuel figure a few thousandths out, a missing end time, a duplicate report.

## What is now automatic

| Job | How Autopilot handles it |
|---|---|
| Finding the next report | Walks the Report List and passes over reports already approved or rejected |
| Removing duplicates | Same report name, date and exact time: rejected with the comment "Duplicate Report" |
| Checking fuel on board | The opening fuel figure must match the last recorded one, nothing may be negative and no manual adjustment is allowed |
| Checking the timeline | Each report must be later than the one before, by 1 to 26 hours |
| Checking steaming hours | At sea, they must match the time elapsed since the previous report |
| Checking events | Events need a type and an end time, a departure report must end with the shift to sea, and one event cannot appear in both an arrival and an at-sea report |
| Checking position | Estimates where the ship should be from its last position and flags a large gap |
| Approving | Submits the report, handles the confirmation and checks that it turned approved |

## You stay in control

- Every problem on a report is listed at once and highlighted on the form, with a one-click fix where the right value is known.
- It re-checks after each correction, and never skips a report on its own.
- It will not validate without the Report List, and waits for the form to stop changing first.
- At approval, the reported distance is compared with ship tracking (AIS): a gap under 30 nautical miles is accepted, 30 to 50 waits for your confirmation and more than 50 is blocked. Known harmless warnings are accepted; unrecognised ones stop the run.

| Errors caught before approval | A warning held for confirmation |
|---|---|
| ![Four issues found on one report, each with a fix](docs/screens/autopilot-2-issues.png) | ![An AIS distance warning waiting for the user](docs/screens/autopilot-3-warning.png) |

*These two come from a test page with made-up data.*

## How it works

```mermaid
flowchart TD
    A[Next pending report] --> B{Duplicate?}
    B -->|yes| C[Reject with reason]
    B -->|no| D[Run every check]
    D --> E{All pass?}
    E -->|no| F[Show issues and wait]
    F -->|corrected| D
    E -->|yes| G[Approve and confirm]
    C --> A
    G --> A
```

Under the hood:

- **Works on the live page:** it reads the form and clicks the buttons through the DOM, inside the reporting platform.
- **Waits for data, not a timer:** it watches the page for changes and waits until the form's values stop moving, because a form keeps filling in after it appears.
- **Writes like a user:** corrections go through the browser's own input events, so the web app registers them.
- **Always re-validates:** every correction runs all the checks again before anything is approved.

## Two tools

- **Emission Autopilot:** everything described above.
- **Performance Autopilot:** a separate bookmarklet for the performance workflow. It rejects duplicates and halts when a check fails.

## Install

Open the [install page](https://abhinavalungal.github.io/autopilot/) and drag a button to your bookmarks bar (a bookmarklet). Then open your reports in GeoEmissions and click it. You need GeoEmissions access.

Each bookmark contains the whole tool, so it downloads nothing when you click it.

![Install page with the two bookmarklet buttons](docs/screens/autopilot-4-install.png)

**Built with:** plain JavaScript, no dependencies.
