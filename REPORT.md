CAD: IN PROGRESS

# 1.21.0, third candidate

**State.** The product is settled at commit `c8a7e92d8b55ee806a7d90bb36014e6b8f53ad40` on `cloud/next-1210` and can be reviewed. Against the second candidate it changes the
title of the CAD page and the line under it, nothing else. The whole gate is running at `96d8b6bf1a91b9e92b2313fbaa66fe1fbc47375c`, which adds a picture to the README. The candidate will be
`cloud/rc-1.21.0-c`.

## RESUME

1. The gate: `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`.
2. Breaks `header` and `edge-header`: `gate/break-all.sh header`, `gate/break-all.sh edge-header`.
3. `tools/package.sh`, and on the candidate both zips, their SHA256 and the records in `gate/`.
