# Maritime Report Autopilot

**Vessel reports checked and approved, automatically.** Autopilot works through the pending reports in GeoEmissions, checks each one, approves it when every check passes, and stops to show exactly what is wrong when one does not.

![Autopilot checking and approving a noon report](docs/screens/autopilot-1-running.png)

*Sensitive values are masked.*

## My role

I built it: the report checks, the control panel and the bookmarklet installer.

## The problem

- Pending reports had to be opened, read and approved one at a time.
- Checking one properly means comparing it with the report before: fuel on board, hours at sea, position and events.
- Small slips are easy to approve by mistake: a fuel figure a few thousandths out, a missing end time, a duplicate report.

## What is now automatic

| Job | How Autopilot handles it |
|---|---|
| Finding the next report | Walks the Report List and passes over reports already approved or rejected |
| Removing duplicates | Same report name, date and exact time: rejected with the comment "Duplicate Report" |
| Checking fuel on board | Last ROB must equal ROB Start, nothing may be negative and the adjustment must be 0 |
| Checking the timeline | Each report must be later than the one before, by 1 to 26 hours |
| Checking steaming hours | At sea, they must match the time elapsed since the previous report |
| Checking events | Events need a type and an end time, a departure report must end with the shift to sea, and one event cannot appear in both an arrival and an at-sea report |
| Checking position | Dead reckoning from the previous position flags a large gap |
| Approving | Submits the report, handles the confirmation and checks that it turned approved |

## It does not guess

- Every problem on a report is listed at once and highlighted on the form, with a one-click fix where the right value is known.
- It re-checks after each correction, and never skips a report on its own.
- It will not validate without the Report List, and waits for the form to stop changing first.
- At approval, a distance that differs from AIS by under 30 NM is accepted, 30 to 50 NM waits for your confirmation and more than 50 NM is blocked. Known harmless warnings are accepted; unrecognised ones stop the run.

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

## Two tools

- **Emission Autopilot:** everything described above.
- **Performance Autopilot:** a separate bookmarklet for the performance workflow. It rejects duplicates and halts when a check fails.

## Install

Open the [install page](https://abhinavalungal.github.io/autopilot/) and drag a button to your bookmarks bar. Then open your reports in GeoEmissions and click the bookmark. You need GeoEmissions access.

Each bookmark contains the whole tool, so it downloads nothing when you click it.

![Install page with the two bookmarklet buttons](docs/screens/autopilot-4-install.png)

**Built with:** plain JavaScript, no dependencies.
