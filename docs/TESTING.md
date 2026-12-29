# Testing

Every action a person or a program can take on the demo, and the test that takes it on a
real gateway and looks where it lands: the tag, the alarm, the file on the gateway or the
running page. A tag the simulator also writes has to hold its value through two more of the
simulator's ticks.

`tools/test/run.sh <suite>` starts a throwaway gateway in Docker, sets the demo up from its own
Setup page, runs the suite and removes the gateway. Give it a zip as a second argument to test
that release instead of the working tree. It needs Docker, Node.js with Playwright and, for
`a11y`, `$A11Y_CHECK` naming the accessibility checker. Without a graphics card the 3D pages draw a
few frames a second, so the 3D suites take minutes.

The test gateway has one route the release does not, `testrig` (`tools/test/rig/`): it calls a
`MachineDemo` function and reads tags, as the Designer's Script Console would.

## Action inventory

| Action | Surface | Test | Suite |
| ------ | ------- | ---- | ----- |
| Open the project on a gateway where Setup has not been run | 3D cell | `tools/test/suite-setup.js` "opening page" | operator |
| RUN SETUP on a new gateway, one press | Setup | `tools/test/suite-setup.js` "one press" | operator |
| Nav tabs, by click, Enter and Space, on all six pages | every page | `tools/test/suite-nav.js` "nav bar on" | nav |
| Open by address: `/`, `/cell3d`, `/cad`, `/overview`, `/manual`, `/alarms`, `/setup` | page routes | `tools/test/suite-nav.js` "nav bar on", "old address" | nav |
| Theme menu | Overview, Manual, Alarms, Setup | `tools/test/suite-nav.js` "theme menu" | nav |
| Six theme buttons, followed by the 3D page | Setup | `tools/test/suite-nav.js` "theme buttons" | nav |
| Mimic cells, zone names, OPEN ALARMS bar | Overview | `tools/test/suite-nav.js` "mimic cells" | nav |
| THIS USER MAY popup, open and close | Manual | `tools/test/suite-nav.js` "THIS USER MAY" | nav |
| OPEN ALARMS | Manual | `tools/test/suite-nav.js` "OPEN ALARMS" | nav |
| START LINE, STOP LINE | Overview | `tools/test/suite-operator.js` "STOP LINE", "START LINE takes" | operator |
| Zone START and STOP, eight of each | Overview | `tools/test/suite-operator.js` "zone STOP" | operator |
| SIMULATE OPERATOR, SIMULATE MAINTENANCE, USE MY REAL ROLE | Manual | `tools/test/suite-operator.js` "access" | operator |
| TAKE MANUAL, BACK TO AUTO | Manual | `tools/test/suite-operator.js` "TAKE MANUAL" | operator |
| Jog up and down: press, hold, let go, slide off | Manual | `tools/test/suite-operator.js` "jog" | operator |
| MOVE TO HOME, MOVE TO SERVICE POS, STOP MOTION | Manual | `tools/test/suite-operator.js` "MOVE TO SERVICE" | operator |
| Guard opened during a move | Manual | `tools/test/suite-operator.js` "open guard" | operator |
| CUPS UP, CUPS DOWN, VACUUM ON, VACUUM OFF | Manual | `tools/test/suite-operator.js` "gripper" | operator |
| MOTORS ON, MOTORS OFF | Manual | `tools/test/suite-operator.js` "MOTORS OFF" | operator |
| RESET AXIS | Manual | `tools/test/suite-operator.js` "RESET AXIS" | operator |
| EJECT PALLET 1 and 2, stopped and running | Manual | `tools/test/suite-operator.js` "EJECT PALLET" | operator |
| ACTIVE and HISTORICAL tabs, acknowledge, shelve, journal | Alarms | `tools/test/suite-operator.js` "acknowledge and shelve" | operator |
| CHECK, STATUS, RUN SETUP again | Setup | `tools/test/suite-operator.js` "CHECK, STATUS", "puts back" | operator |
| RESET DEMO | Setup | `tools/test/suite-operator.js` "RESET DEMO" | operator |
| Speed 1x, 5x, 20x, 60x; SIMULATION ON and OFF | Setup | `tools/test/suite-operator.js` "simulation speed" | operator |
| INJECT and CLEAR, five faults; CLEAR ALL FAULTS | Setup | `tools/test/suite-operator.js` "each fault", "CLEAR ALL" | operator |
| Six camera buttons, `?camera=` | 3D cell | `tools/test/suite-models.js` "3d cameras" | models |
| Drag, shift-drag, wheel, pinch | 3D cell | `tools/test/suite-models.js` "3d mouse", "3d touch" | models |
| `?hud=`, `?watermark=`, `?theme=`, `?scene=` | 3D cell | `tools/test/suite-models.js` "3d page options" | models |
| HD button | 3D cell | `tools/test/suite-models.js` "3d HD button" | models |
| Geometry drawer: open, close, fifteen fields | 3D cell | `tools/test/suite-models.js` "3d Geometry drawer" | models |
| Three geometry presets | 3D cell | `tools/test/suite-models.js` "3d Geometry presets" | models |
| Fault, stale data and no gateway, as the page tells them | 3D cell | `tools/test/suite-models.js` "3d the page says" | models |
| Fit, Wireframe, Turntable, drag, right-drag, wheel | CAD | `tools/test/suite-models.js` "cad viewer: Fit" | models |
| Pick a part, clear the filter, pick an alarm row | CAD | `tools/test/suite-models.js` "a part picks" | models |
| Upload STL, zip and STEP; name it; replace it; choose the model | CAD | `tools/test/suite-models.js` "cad upload: STL" | models |
| Upload something that is refused | CAD | `tools/test/suite-models.js` "cad upload: what" | models |
| Delete a model, two presses | CAD | `tools/test/suite-models.js` "cad delete" | models |
| Simulate alarm: raise, Ack, Clear, Ack all, Clear all | CAD | `tools/test/suite-models.js` "cad simulate" | models |
| Upload, STEP, restart, upgrade and backup on Edge | CAD on Edge | `tools/test/suite-edge.js` | edge |
| GET `admin`, every read | WebDev | `tools/test/suite-routes.js` "admin reads" | routes |
| Any write to `admin`, by GET, POST, PUT, DELETE, PATCH | WebDev | `tools/test/suite-routes.js` "admin refuses" | routes |
| GET `lib`, `cad`; POST `cad` | WebDev | `tools/test/suite-routes.js` "lib serves", "cad serves", "cad takes" | routes |
| `MachineDemo.api` calls | Script Console | `tools/test/suite-routes.js` "api." | routes |
| `MachineDemo.setup.fix`, each row | Script Console | `tools/test/suite-routes.js` "setup.fix" | routes |
| Edit the parts list; the cell is built from it and runs | Designer | `tools/verify/scene_parity.js`, `tools/verify/scene_document_mode.js` | scene |
| Status colours in six themes, SD and HD | every page | `tools/verify/status_colours.js` | colours |
| Labels, fit, scenery and arm height of the 3D cell, SD and HD | 3D cell | `tools/verify/cell3d_look.js` | look |
| Every page and popup without a stray scroll bar, 1366x640 to 1920x1080 | every page | `tools/verify/scrollbar_sweep.js` | scroll |
| Use by keyboard and screen reader, WCAG 2.1 AA | every page | `a11y.json` and the checker in `$A11Y_CHECK` | a11y |

## Suites

| Suite | Command |
| ----- | ------- |
| operator | `tools/test/run.sh operator` |
| nav | `tools/test/run.sh nav` |
| models | `tools/test/run.sh models` |
| routes | `tools/test/run.sh routes` |
| edge | `tools/test/run.sh edge` |
| scene | `tools/test/run.sh scene` |
| colours | `tools/test/run.sh colours` |
| look | `tools/test/run.sh look` |
| scroll | `tools/test/run.sh scroll` |
| a11y | `tools/test/run.sh a11y` |

## Not automated here

- **Saving a change to `Machine/Scene` in the Designer.** The scene suite proves the page builds
  what the gateway serves; the Designer itself needs a Windows or Linux desktop.
- **A real graphics card and a real touch panel.** Frame rate and touch feel are judged on the
  hardware.
- **Signing in.** The demo has no sign-in button of its own; Manual reads the session's role.
