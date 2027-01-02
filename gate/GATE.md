GATE: PASS 26a8074b384af886fcdc94a4c474ac2c7e35d7a6

# 1.21.0, second candidate

Product, tests and documents are those of commit `26a8074` (`cloud/next-1210`). What this branch adds to it is the records, the two zips, and
in `gate/` a control for one break and repairs to two others.

On Ignition 8.3.10, in Docker on Linux, each suite on a fresh gateway of its own, three side by side.

| Gate | Result |
| --- | --- |
| 18 suites of `docs/TESTING.md`, all at this commit | pass: `results/summary.txt`, one log each |
| The release zips themselves: upgrade from the published 1.20.4 on both editions with settings and the parts list changed first; download, and the file on a second gateway | pass: `results/zip-*.log` |
| Every row of the action inventory has a suite that passed for this commit | pass |
| Accessibility, every page, theme `dark-cool` | 0 findings |
| Scroll bars, 1366x640 to 1920x1080 | none stray |
| Lint | 0 new, 1 warning: `results/lint.txt` |
| README | pass |
| The standard zip is `project/` of the commit, and the Edge zip is that after `tools/edge-build.sh` | no other difference: `zip-diff.txt` |
| Breaks | every test was seen to fail on a project broken on purpose: `breaks.md` |

Packaged with the lint and accessibility steps of `tools/package.sh` switched off, because both ran by themselves (above).

Each batch in `breaks.md` names its commit. Between the earliest of them, `779b492`, and this one the project changed in one file only, the script of the
jog; every batch that breaks the jog, the PLC side, the upgrade or the look of the 3D cell was run at `26a8074`.

`flakes.md` holds what failed on the way, with the cause where it was found. One is not explained: a test gateway that did not come up.

**Not proven here:** a hand on a real touch panel, touch in a browser that is not Chromium, a cable that is pulled, a loss of power (the gateway was
killed, the computer was not), a real graphics card, and saving the parts list in the Designer.
