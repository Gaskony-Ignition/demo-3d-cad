CAD: DONE 26a8074b384af886fcdc94a4c474ac2c7e35d7a6

# 1.21.0, second candidate

**State.** Finished and tested. Product, tests and documents are commit `26a8074` on `cloud/next-1210`. The candidate is `cloud/rc-1.21.0-b`
at `e204d209bf1e75bfb50d64ebe5b13003d0ac60e3`: the same, with both zips and their SHA256 in `dist/`, `gate/GATE.md`, `gate/breaks.md` and the logs. It takes the place
of `cloud/rc-1.21.0`.

**What passed.** All 18 suites at that commit, each on a fresh gateway (Ignition 8.3.10); the release zips over the published 1.20.4 on both
editions, with settings and the parts list changed first; lint, accessibility, scroll bars and README. Every test was seen to fail on a project
broken on purpose.

**How to run the gate.** `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`, about 50 minutes on 4 cores; then
`gate/break-all.sh`, in parts with a `$TEST_SLOT` and `$OUT` each. Suites are in `docs/TESTING.md`.

## Not proven

- A hand on a real touch panel, and touch in a browser that is not Chromium.
- A cable that is pulled, a loss of power, and a real graphics card.
- Saving the parts list in the Designer.
- Why one test gateway did not come up, once: `gate/flakes.md`.

## RESUME

Nothing is left to do on these branches. A change to product or tests means the whole gate again, and a new candidate.
