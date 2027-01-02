CAD: IN PROGRESS

# 1.21.0, second candidate

**State.** The product is commit `26a8074b384af886fcdc94a4c474ac2c7e35d7a6` on `cloud/next-1210`. All 18 suites of the gate pass at it, and the release zips pass theirs; the breaks are running. It holds one more
change to the jog than `ccf75c3`: a press counts when the pointer comes straight from the other button. The candidate will be `cloud/rc-1.21.0-b`.

## RESUME

1. Jog: `project/ignition/script-python/MachineDemo/jog/code.py`, tests in `suite-plc.js` and `suite-operator.js`. Done.
2. Upgrade with an edited parts list: documents and `suite-upgrade.js`, both editions.
3. Breaks for the new tests in `gate/break.py`.
4. The gate: `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`, then `gate/break-all.sh`, `tools/package.sh`, and the records on the candidate.
