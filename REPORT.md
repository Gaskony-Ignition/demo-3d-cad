CAD: IN PROGRESS

# 1.21.0, second candidate

**State.** The product change is commit `ccf75c379b5d7a691742c207807d02ae5be1e510` on `cloud/next-1210` and can be reviewed. Documents, upgrade suite
and breaks are at `c7511d99e289461e2f15c6aae4bf458ad4a2a446`, where the whole gate is running; the product is the same there. The candidate will be `cloud/rc-1.21.0-b`.

## RESUME

1. Jog: `project/ignition/script-python/MachineDemo/jog/code.py`, tests in `suite-plc.js` and `suite-operator.js`. Done.
2. Upgrade with an edited parts list: documents and `suite-upgrade.js`, both editions.
3. Breaks for the new tests in `gate/break.py`.
4. The gate: `MARK=<marker> A11Y_CHECK=<checker> LANES=3 gate/run-all.sh`, then `gate/break-all.sh`, `tools/package.sh`, and the records on the candidate.
