# Testing

Every action a person or a program can take on the demo, and the test that takes it on a
real gateway and looks where it lands: the tag, the alarm, the file on the gateway or the
running page. A tag the simulator also writes has to hold its value through two more of the
simulator's ticks.

`tools/test/run.sh <suite>` starts a throwaway gateway in Docker, sets the demo up from its own
Setup page, runs the suite and removes the gateway. Give it a zip as a second argument to test
that release instead of the working tree. It needs Docker, Node.js with Playwright and, for
`a11y`, `$A11Y_CHECK` naming the accessibility checker. The upgrade suites fetch the published 1.19.3 and 1.20.4
from the Releases page. A page error or console error in any suite fails it. Without a graphics card the 3D pages draw a
few frames a second, so the 3D suites take minutes.

A test counts when it fails on a broken demo. `gate/break.py` holds the breaks, `gate/break-all.sh` runs them, and each release
candidate carries the output for its own commit in `gate/breaks.md`.

Setup's reply panel is read whole (`tools/test/panel.js`): a test gives it two seconds to show one answer, and fails if it does not. One test
slows the gateway down and looks at every frame the browser draws, for parts of two answers.

`$TEST_SLOT`, a number, gives a suite its own gateway, so that several can run at the same time; `gate/run-all.sh` does so with `$LANES`.

The test gateway has one route the release does not, `testrig` (`tools/test/rig/`): it calls a
`MachineDemo` function and reads tags, as the Designer's Script Console would.

## Action inventory

| Action | Surface | Test | Suite |
| ------ | ------- | ---- | ----- |
| Open the project on a gateway where Setup has not been run | 3D cell | `tools/test/suite-setup.js` "opening page" | operator |
| RUN SETUP on a new gateway, one press | Setup | `tools/test/suite-setup.js` "one press" | operator |
| Upgrade from the published 1.19.3 by Import Project, with values, sources and an alarm the user changed: before RUN SETUP, RUN SETUP, after it | standard gateway | `tools/test/suite-upgrade.js` | upgrade |
| The same upgrade by replacing the project folder | Edge | `tools/test/suite-upgrade.js` | upgrade-edge |
| Upgrade from the published 1.20.4, changed in the same way | standard gateway | `tools/test/suite-upgrade.js` | upgrade-1204 |
| The same | Edge | `tools/test/suite-upgrade.js` | upgrade-1204-edge |
| An edited parts list: replaced by the upgrade, and kept by copying it out and back | standard gateway | `tools/test/suite-upgrade.js` "parts list" | upgrade-1204 |
| The same | Edge | `tools/test/suite-upgrade.js` "parts list" | upgrade-1204-edge |
| A gateway changed over to a PLC (`docs/REAL-DATA.md`): the import, RUN SETUP, 30 s after it, and the simulation's buttons write nothing to it | standard gateway | `tools/test/suite-plc.js` | plc |
| The same on Edge | Edge | `tools/test/suite-plc.js` | plc-edge |
| Jog on a PLC's bits that read late, badly or right: let go, slide off, twelve quick presses | Manual | `tools/test/suite-plc.js` "jog, on a tag" | plc |
| Jog by finger: hold, lift, slide off, a second finger, a cancelled touch, a browser that dies, a greyed-out button | Manual | `tools/test/suite-plc.js` "jog by finger", "a finger on" | plc |
| JOG passed over by the mouse, or pressed with another mouse button | Manual | `tools/test/suite-plc.js` "the mouse passing", "a second mouse button" | plc |
| A release the PLC refuses, then the other direction; a release whose write fails; a press that arrives after its release; a page loaded again, before a press and during a jog | Manual | `tools/test/suite-plc.js` "is not forgotten", "fails outright", "after its own release", "loaded again" | plc |
| The gateway killed during a jog, on a PLC's bits: that bit ends at the start, or when the PLC takes the write; the other bit, and bits set by something else, stay | Manual | `tools/test/suite-plc.js` "a gateway killed" | plc |
| The gateway killed during a jog of the simulated lift | Manual | `tools/test/suite-operator.js` "is killed during one" | operator |
| Two screens: every pair of the two buttons, and both pressed in the same instant | Manual | `tools/test/suite-plc.js` "two screens" | plc |
| A jog held while the gateway stands still, and while nothing gets through to it | Manual | `tools/test/suite-plc.js` "stands still", "no longer gets through" | plc |
| Jog ended by a permissive, the mode, 30 s, a page left, a page crashed, a refused write | Manual | `tools/test/suite-plc.js` "jog ends", "a release the PLC" | plc |
| Geometry drawer and presets with the size set by a PLC | 3D cell | `tools/test/suite-plc.js` "the machine's size" | plc |
| Restart of a gateway on a PLC | standard gateway, Edge | `tools/test/suite-plc.js` "a restart" | plc |
| RESET DEMO and CLEAR ALL FAULTS with a fault tag pointed elsewhere | Setup | `tools/test/suite-plc.js` "even with" | plc |
| RUN SETUP with a step that fails | Setup | `tools/test/suite-operator.js` "a step that fails" | operator |
| RUN SETUP while `Line/SimEnabled` cannot be read | Setup | `tools/test/suite-routes.js` "a simulation switch" | routes |
| REBUILD TAGS: the warning, Close, Rebuild all tags | Setup | `tools/test/suite-operator.js` "REBUILD TAGS" | operator |
| A press the gateway cannot carry out: the popup, Open Setup, Close | every button that writes | `tools/test/suite-operator.js` "cannot be carried out", "every button whose tag refuses" | operator |
| Any of it before RUN SETUP has ever been run | Setup, Script Console | `tools/test/suite-setup.js` "before RUN SETUP" | operator |
| Simulation off: nothing is written; START LINE, Setup and each press say so | Overview, Manual, Setup | `tools/test/suite-operator.js` "with the simulation off" | operator |
| Sign in, account popup, Sign out | every page | `tools/test/suite-nav.js` "Sign in in", "sign in, see" | nav |
| Open `/signin`: signed out, and signed in already | page route | `tools/test/suite-nav.js` "/signin asks" | nav |
| Nav tabs, by click, Enter and Space, on all six pages | every page | `tools/test/suite-nav.js` "nav bar on" | nav |
| Header text of every page, 1366x640 and 1920x1080, signed out and signed in: none cut off | every page | `tools/test/suite-nav.js` "no text in the header" | nav |
| The same | every page on Edge | `tools/test/suite-edge.js` "no text in the header" | edge |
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
| Jog pressed again within a quarter of a second of letting go: it does not start | Manual | `tools/test/suite-operator.js` "straight after a release" | operator |
| Jog pressed straight after the pointer comes from the other button, on a slow gateway | Manual | `tools/test/suite-operator.js` "straight from one" | operator |
| MOVE TO HOME, MOVE TO SERVICE POS, STOP MOTION | Manual | `tools/test/suite-operator.js` "MOVE TO SERVICE" | operator |
| Guard opened during a move | Manual | `tools/test/suite-operator.js` "open guard" | operator |
| CUPS UP, CUPS DOWN, VACUUM ON, VACUUM OFF | Manual | `tools/test/suite-operator.js` "gripper" | operator |
| MOTORS ON, MOTORS OFF | Manual | `tools/test/suite-operator.js` "MOTORS OFF" | operator |
| Each of the five faults raised and cleared with the line stopped, in Manual and with motors off | Setup, Manual | `tools/test/suite-operator.js` "every fault shows", "wrapper fault cleared" | operator |
| RESET AXIS | Manual | `tools/test/suite-operator.js` "RESET AXIS" | operator |
| EJECT PALLET 1 and 2, stopped and running | Manual | `tools/test/suite-operator.js` "EJECT PALLET 1" | operator |
| EJECT PALLET while the arm is placing on it | Manual | `tools/test/suite-operator.js` "EJECT PALLET in" | operator |
| ACTIVE and HISTORICAL tabs, acknowledge, shelve, journal | Alarms | `tools/test/suite-operator.js` "acknowledge and shelve", "acknowledge all" | operator |
| CHECK, STATUS, RUN SETUP again | Setup | `tools/test/suite-operator.js` "CHECK, STATUS", "puts back" | operator |
| RUN SETUP, twenty presses each with the line stopped, two zones stopped, faults standing, and in Manual with the jog bits set: nothing the operator set changes | Setup | `tools/test/suite-operator.js` "RUN SETUP twenty times" | operator |
| RUN SETUP and CHECK while the simulation's timer is stopped | Setup | `tools/test/suite-operator.js` "whose timer is stopped" | operator |
| A button pressed while the page's own check, or an earlier press, still runs: its answer stays | Setup | `tools/test/suite-operator.js` "Setup shows the answer" | operator |
| Two answers never drawn together | Setup | `tools/test/suite-operator.js` "never draws" | operator |
| Download this project: signed out, signed in, with no role, a page that lies, four in a minute; the file on a second gateway | Setup | `tools/test/suite-download.js` | download |
| The same | Setup on Edge | `tools/test/suite-download.js` | download-edge |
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
| A gateway that hangs, on an open page and a new one | 3D cell | `tools/test/suite-models.js` "that hangs" | models |
| A page that stood still itself: no false alarm | 3D cell | `tools/test/suite-models.js` "stood still" | models |
| Fit, Wireframe, Turntable, drag, right-drag, wheel | CAD | `tools/test/suite-models.js` "cad viewer: Fit" | models |
| Pick a part, clear the filter, pick an alarm row | CAD | `tools/test/suite-models.js` "a part picks" | models |
| Upload STL, zip and STEP; name it; replace it; choose the model | CAD | `tools/test/suite-models.js` "cad upload: STL" | models |
| Upload something that is refused | CAD | `tools/test/suite-models.js` "cad upload: what" | models |
| Delete a model, two presses | CAD | `tools/test/suite-models.js` "cad delete" | models |
| Simulate alarm: raise, Ack, Clear, Ack all, Clear all | CAD | `tools/test/suite-models.js` "cad simulate" | models |
| Upload, STEP, restart, upgrade and backup on Edge | CAD on Edge | `tools/test/suite-edge.js` | edge |
| GET `admin`, every read | WebDev | `tools/test/suite-routes.js` "admin reads" | routes |
| `MachineDemo.api` and `cad.simRaise` when the tag refuses | Script Console | `tools/test/suite-routes.js` "a tag that refuses" | routes |
| RUN SETUP with a journal its user changed | Setup | `tools/test/suite-routes.js` "a journal its user" | routes |
| Setup's write of the journal name refused, then accepted | Setup | `tools/test/suite-routes.js` "keeps at a write" | routes |
| GET `admin`, signed out: nothing about another provider's alarms | WebDev | `tools/test/suite-routes.js` "signed out" | routes |
| Any write to `admin`, by GET, POST, PUT, DELETE, PATCH | WebDev | `tools/test/suite-routes.js` "admin refuses" | routes |
| GET `lib`, `cad`; POST `cad` | WebDev | `tools/test/suite-routes.js` "lib serves", "cad serves", "cad takes" | routes |
| `MachineDemo.api` calls | Script Console | `tools/test/suite-routes.js` "api." | routes |
| `MachineDemo.setup.fix`, each row after it was broken | Script Console | `tools/test/suite-routes.js` "setup.fix" | routes |
| The parts list as shipped builds the cell the page was drawn from, and runs | 3D cell | `tools/verify/scene_parity.js`, `tools/verify/scene_document_mode.js` | scene |
| `Machine/Scene` changed on the gateway: an open page rebuilds the cell | 3D cell | `tools/test/suite-models.js` "3d a parts list" | models |
| Status colours in six themes, SD and HD | every page | `tools/verify/status_colours.js` | colours |
| Labels, fit, clear views from the close cameras, scenery, floor paint and arm height of the 3D cell, SD and HD | 3D cell | `tools/verify/cell3d_look.js` | look |
| Every page and popup without a stray scroll bar, 1366x640 to 1920x1080; also with five faults standing, the Geometry drawer open and the HISTORICAL tab | every page | `tools/verify/scrollbar_sweep.js` | scroll |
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
| upgrade | `tools/test/run.sh upgrade` |
| upgrade-edge | `tools/test/run.sh upgrade-edge` |
| upgrade-1204 | `tools/test/run.sh upgrade-1204` |
| upgrade-1204-edge | `tools/test/run.sh upgrade-1204-edge` |
| download | `tools/test/run.sh download` |
| download-edge | `tools/test/run.sh download-edge` |
| plc | `tools/test/run.sh plc` |
| plc-edge | `tools/test/run.sh plc-edge` |

## Not automated here

- **Editing the parts list in the Designer and pressing Save.** The Designer is a desktop program
  that needs a screen and a person. What is tested is the step after Save: the file is changed on the
  gateway, and an open page rebuilds the cell from it.
- **JOG by finger in a browser that is not Chromium.** The touches of the tests are Chromium's own touch input, not a hand on glass.
- **A cable that is pulled.** Tested is a page whose connection stays open and from which nothing more arrives; its jog ends at the 30 s limit.
- **A real graphics card and a real touch panel.** Frame rate and touch feel are judged on the
  hardware.
