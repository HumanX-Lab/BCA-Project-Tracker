# BCA workcell: project tracker

A single-page site for tracking the BCA workcell project: plan, timeline, milestones, parts, simulation videos and documents.
It is a static site (plain HTML, CSS and JavaScript, no build step), so it can be served by GitHub Pages as it is.

## Sections

| Section | Content |
|---|---|
| Overview | Where the plan stands today, next milestone, days to handoff |
| Timeline | 16-week Gantt, 7 streams; select a row for dependency, deliverable and acceptance criterion |
| Milestones | M0 to M5 and showcases SC1 to SC5, with what each one will look like |
| Workcell | Parts of the workcell with role and status; animated diagram of one plate cycle |
| Simulation | V6 simulation videos (development runs, not hardware, not acceptance evidence) |
| Software | What the host software does |
| Decisions | Open items, assumptions, decision points, risks |
| Documents | Current documents for review |

## How to update

| To change | Edit |
|---|---|
| Task or milestone status (planned, in progress, done, at risk, blocked) | `status` in `data/site.js` |
| Part status, open items, documents, video captions | `data/site.js` |
| Dates and task text | The plan source (`build.py` of the handoff plan), then run `python3 tools/sync_plan.py` to regenerate `data/plan.js` |
| Add a document | Copy the file to `docs/` and add a line to `documents` in `data/site.js` |
| Add a video | Copy the file to `media/` (keep each file under 50 MB) and add an entry to `videos` in `data/site.js` |

`data/plan.js` is generated. Do not edit it by hand.

## View locally

```bash
python3 -m http.server 8798
```

Then open http://localhost:8798.

## Publish with GitHub Pages

In the repository settings, open Pages, choose "Deploy from a branch", branch `main`, folder `/ (root)`.

Note: on a free GitHub account, Pages only works for public repositories, and a Pages site is public even when it is not listed.
This site contains internal project dates. Check with the PI before making it public.

## Status of the content

Dates are proposed, not confirmed delivery commitments. The arm arrival date (1 Feb 2027) is an assumption until the vendor confirms.
Simulation videos are development runs in simulation.
