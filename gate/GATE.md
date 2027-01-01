GATE: PASS 483648cabfb3fabb2bcabc258e0707cf44b3c3f6

# 1.21.0

Product, tests and documents are those of commit `483648c` (`cloud/next-1210`). What this branch adds to it is the records, the two zips, and
in `gate/` one more break and two small repairs to the scripts that run the breaks.

On Ignition 8.3.10, in Docker on Linux, each suite on a fresh gateway of its own, three side by side.

| Gate | Result |
| --- | --- |
| 18 suites of `docs/TESTING.md`, all at this commit | pass: `results/summary.txt`, one log each |
| The release zips themselves: upgrade from the published 1.20.4 on both editions with settings changed first; download, and the file on a second gateway | pass: `results/zip-*.log` |
| Every row of the action inventory has a suite that passed for this commit | pass |
| Accessibility, every page, theme `dark-cool` | 0 findings |
| Scroll bars, 1366x640 to 1920x1080 | none stray |
| Lint | 0 new: `results/lint.txt` |
| README | pass |
| The standard zip is `project/` of the commit, and the Edge zip is that after `tools/edge-build.sh` | no other difference: `zip-diff.txt` |
| Breaks | every test was seen to fail on a project broken on purpose: `breaks.md` |

Packaged with the lint and accessibility steps of `tools/package.sh` switched off, because both ran by themselves (above).

The breaks that touch what changed after commit `779b492` were run at `483648c`, the others at `779b492`. Between the two only tests, gate scripts and
records changed, not the project.

`flakes.md` holds what failed on the way, with the cause where it was found. One is not explained: a test gateway that did not come up.

**Not proven here:** a hand on a real touch panel, touch in a browser that is not Chromium, a network that drops without a word, a real graphics card,
and saving the parts list in the Designer.
