CAD: DONE 483648cabfb3fabb2bcabc258e0707cf44b3c3f6

# 1.21.0, release candidate

**State.** Finished and tested. Product, tests and documents are commit `483648c` on `cloud/next-1210`. The candidate is `cloud/rc-1.21.0`
at `de73fb76518e208877cd1287246e79fef3acfe3d`: the same, with both zips and their SHA256 in `dist/`, `gate/GATE.md`, `gate/breaks.md` and the logs.

**What passed.** All 18 suites at that commit, each on a fresh gateway (Ignition 8.3.10); the release zips over the published 1.20.4 on
both editions, with settings changed first; lint, accessibility, scroll bars and README. Every test was seen to fail on a project broken on purpose.

**How to run the gate.** `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`, about 40 minutes on 4 cores; then
`gate/break-all.sh`, in parts with a `$TEST_SLOT` and `$OUT` each. Suites are in `docs/TESTING.md`.

## Not proven

- A hand on a real touch panel, and touch in a browser that is not Chromium.
- A network that drops without a word, and a real graphics card.
- Saving the parts list in the Designer.
- Why one test gateway did not come up, once: `gate/flakes.md`.

## RESUME

Nothing is left to do on these branches. A change to product or tests means the whole gate again, and a new candidate.
