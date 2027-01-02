CAD: DONE 96d8b6bf1a91b9e92b2313fbaa66fe1fbc47375c

# 1.21.0, third candidate

**State.** Finished and tested. Product, tests and documents are commit `96d8b6bf1a91b9e92b2313fbaa66fe1fbc47375c` on `cloud/next-1210`; the
product is that of `c8a7e92d8b55ee806a7d90bb36014e6b8f53ad40`. The candidate is `cloud/rc-1.21.0-c` at `e0afc6e7017af9507645e2287cd2b1f18a4d9466`: the same,
with both zips and their SHA256 in `dist/`, `gate/GATE.md`, `gate/breaks.md` and the logs. It takes the place of `cloud/rc-1.21.0-b`.

**What changed against the second candidate.** The title of the CAD page and the line under it, a test that measures the header text of every
page, and a picture in the README.

**What passed.** All 18 suites at that commit, each on a fresh gateway (Ignition 8.3.10); the release zips over the published 1.20.4 on both
editions, with settings and the parts list changed first; lint, accessibility, scroll bars and README. Every test was seen to fail on a project
broken on purpose.

**How to run the gate.** `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`, about 50 minutes on 4 cores; then
`gate/break-all.sh`, in parts with a `$TEST_SLOT` and `$OUT` each. Suites are in `docs/TESTING.md`.

## Not proven

- A hand on a real touch panel, and touch in a browser that is not Chromium.
- A cable that is pulled, a loss of power, and in these tests a real graphics card.
- Saving the parts list in the Designer.
- Why one test gateway did not come up, once: `gate/flakes.md`.

## RESUME

Nothing is left to do on these branches. A change to product or tests means the whole gate again, and a new candidate.
