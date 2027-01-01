CAD: IN PROGRESS

# 1.21.0, work in progress

**State.** Product, tests and documents are finished on `cloud/next-1210` at `483648c`. All 18 suites of the gate pass at that commit.
The last break batches are running.
The release candidate will be on `cloud/rc-1.21.0`.

## RESUME

1. The gate: `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`, about 40 minutes on 4 cores. Suites are in `docs/TESTING.md`.
2. Then `gate/break-all.sh`, in parts side by side: give each part its own `$TEST_SLOT`, `$OUT` and batches.
3. Then `tools/package.sh`, and on `cloud/rc-1.21.0` both zips, their SHA256, `gate/GATE.md` and `gate/breaks.md`.
4. Any change to product or tests means the whole gate again.
