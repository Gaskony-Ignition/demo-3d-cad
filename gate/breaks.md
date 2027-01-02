# Breaks

Each test was run against a commit broken on purpose, and has to fail. Each batch names its commit:
`779b492`, 33 batches; `483648c`, 2 batches; `26a8074`, 26 batches; `96d8b6b`, 2 batches.
`gate/break.py` holds the breaks, `gate/break.sh` runs one and `gate/break-all.sh` runs them all; `$WAIT_MS` cuts
the waits short, so a failure takes seconds. Output is as printed, cut to 210 characters.

A test that says `ok` in a batch looks at something that batch does not break; the list at the end
names any test that never failed.

## controls

Every button, link, menu and bound field in every view does nothing.

Commit `779b492`.

`node tools/test/suite-nav.js`

```text
FAIL  nav bar on /: every tab, by click and by key: the page /cad: not within 8 s (last: false)
FAIL  nav bar on /cad: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /overview: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /manual: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /alarms: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /setup: every tab, by click and by key: the page /: not within 8 s (last: false)
ok    the old address /cell3d still opens the 3D cell (7.5 s)
FAIL  theme menu on Overview: theme Dark: not within 8 s (last: false)
FAIL  theme menu on Manual: theme Light cool: not within 8 s (last: false)
FAIL  theme menu on Alarms: theme Light cool: not within 8 s (last: false)
FAIL  theme menu on Setup: theme Light cool: not within 8 s (last: false)
FAIL  theme buttons on Setup, followed by the 3D page: theme dark: not within 8 s (last: false)
FAIL  mimic cells, zone names and the alarm bar open their pages: the page /manual: not within 8 s (last: false)
FAIL  THIS USER MAY opens the permission list, and closes: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-manualAccess') to be visible
FAIL  OPEN ALARMS in the Manual footer: the page /alarms: not within 8 s (last: false)
FAIL  Sign in in the header of /: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /cad: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /overview: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /manual: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /alarms: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /setup: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  sign in, see who is signed in on every page, and sign out: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
ok    /signin asks a stranger to sign in, then opens the home page (2.6 s)
ok    /signin asks nothing of somebody who is signed in to the gateway already (5.8 s)
nav: 3 of 24 passed
```

`node tools/test/suite-operator.js`

```text
FAIL  STOP LINE and START LINE: tag Line/Running = false: not within 8 s (last: "Line/Running is true")
FAIL  START LINE takes the line back from Manual: tag Line/Mode = Auto: not within 8 s (last: "Line/Mode is Manual")
FAIL  zone STOP and START, all eight: tag Zones/Z1/State = Stopped: not within 8 s (last: "Zones/Z1/State is Running")
FAIL  access: operator is read-only, maintenance is live, own role: Body/Mid/Lift/Body/Jogs/JogUp to be enabled: not within 8 s (last: false)
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  jog: held it moves, let go it stops, both ways: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  jog: a press straight after a release does not start one: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  an open guard cancels a move, and closing it does not restart one: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  gripper: cups and vacuum: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  MOTORS OFF inhibits motion, MOTORS ON gives it back: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  RESET AXIS clears an axis fault, and motion comes back in Manual: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  EJECT PALLET 1 and 2, stopped and running: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
ok    every fault shows and clears with the line stopped (19.5 s)
ok    every fault shows and clears with the line in Manual (19.9 s)
ok    every fault shows and clears with the motors off (19.8 s)
FAIL  a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: a set on its way to layer 3: not within 8 s (last: false)
FAIL  acknowledge and shelve on the status table, history in the journal: Carton Jam ticked and Acknowledge pressed: not within 8 s (last: "locator.click: Timeout 1500ms exceeded.\nCall log:\n\u001b[2m  - waiti
FAIL  acknowledge all, when the rows that are ticked have been acknowledged already: the jam was not acknowledged
FAIL  CHECK, STATUS and RUN SETUP reply on the page: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> OK\"")
FAIL  Setup shows the answer to a press, not that of the check the page runs when it opens: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> FAILED: Cell simulation\"")
FAIL  Setup shows the answer to what was asked last, whatever ends last: the answer to RUN SETUP replaced the answer to STATUS, asked after it
FAIL  Setup never draws parts of two answers, however slow the gateway: the panel to say /^status -> /: not within 8 s (last: "it says \"check -> OK\"")
FAIL  RUN SETUP puts back what is missing: every row green: not within 8 s (last: false)
FAIL  RUN SETUP twenty times with the line stopped changes nothing the operator set: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> OK\"")
FAIL  RUN SETUP twenty times with a zone stopped changes nothing the operator set: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> OK\"")
FAIL  RUN SETUP twenty times with a fault standing changes nothing the operator set: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> OK\"")
FAIL  RUN SETUP twenty times with the line in Manual changes nothing the operator set: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> OK\"")
FAIL  a simulation whose timer is stopped is reported by RUN SETUP and CHECK, and nothing is changed: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> FAILED: Cell simulation\"")
FAIL  RESET DEMO clears faults, stops and simulated alarms: tag Faults/ConveyorJam = false: not within 8 s (last: "Faults/ConveyorJam is true")
FAIL  simulation speed, on and off: tag Line/SimSpeed = 5: not within 8 s (last: "Line/SimSpeed is 1")
FAIL  each fault: INJECT raises its alarm, CLEAR clears it: tag Faults/WrapperFilmFeed = true: not within 8 s (last: "Faults/WrapperFilmFeed is false")
FAIL  with the simulation off, the simulator writes nothing at all: twenty ticks: not within 8 s (last: false)
FAIL  with the simulation off, START LINE and Setup say so, and so does every press that needs it: the panel to say /^status -> OK/: not within 8 s (last: "it says \"check -> OK\"")
FAIL  every button whose tag refuses says so: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows: the panel to say /^setup -> FAILED: Alarm journal$/: not within 8 s (last: "it says \"check -> FAILED: Alarm journal\
FAIL  REBUILD TAGS warns first, then puts every tag back to the default: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-rebuildTags') to be visible
FAIL  a press that cannot be carried out says so, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-notDone') to be visible
FAIL  CLEAR ALL FAULTS: tag Faults/WrapperFilmFeed = false: not within 8 s (last: "Faults/WrapperFilmFeed is true")
operator: 3 of 40 passed
```

`node tools/test/suite-models.js`

```text
ok    3d cameras: all six buttons, and ?camera= opens on each (52.8 s)
ok    3d mouse: drag turns, shift-drag pans, wheel zooms; each lets go of the preset (10.1 s)
ok    3d touch: a pinch zooms (4.3 s)
ok    3d page options: hud, watermark, theme, scene (2.0 s)
FAIL  3d HD button switches the page to HD and back: HD: not within 8 s (last: false)
FAIL  3d Geometry drawer: opens, all fifteen fields write their tag, closes: the drawer open: not within 8 s (last: false)
FAIL  3d Geometry presets: locator.click: Timeout 8000ms exceeded.
  - waiting for locator('[data-component-path="C.0:1:1:0:2:1"]')
  - attempting click action
ok    3d a parts list changed on the gateway rebuilds an open page (3.9 s)
ok    3d the page says what is wrong: fault, stale data, no gateway (5.5 s)
FAIL  3d a gateway that hangs is called stopped data within 15 s, on an open page and on a new one: data has stopped: not within 8 s (last: false)
ok    3d a page that stood still itself for ten seconds does not say that the data has stopped (15.2 s)
ok    cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel (1.9 s)
ok    cad viewer: a part picks and filters its alarms, a row frames its part (1.7 s)
FAIL  cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadModels') to be visible
FAIL  cad upload: what is refused, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadModels') to be visible
FAIL  cad delete: two presses, and the page falls back to the built-in model: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadModels') to be visible
FAIL  cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadSim') to be visible
models: 9 of 17 passed
```

## inner

Only the controls reached through another one do nothing (Manual after TAKE MANUAL, the CAD popups, the Geometry fields).

Commit `779b492`.

`node tools/test/suite-operator.js`

```text
ok    STOP LINE and START LINE (5.7 s)
ok    START LINE takes the line back from Manual (4.8 s)
ok    zone STOP and START, all eight (14.2 s)
FAIL  access: operator is read-only, maintenance is live, own role: Banner/V to say OPERATOR (simulated): not within 8 s (last: "it says \"MAINTENANCE (simulated) - jog, gripper and service routines are live\""
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: tag Line/Mode = Auto: not within 8 s (last: "Line/Mode is Manual")
FAIL  jog: held it moves, let go it stops, both ways: tag Robot/JogDown = true: not within 8 s (last: "Robot/JogDown is false")
FAIL  jog: a press straight after a release does not start one: tag Robot/JogDown = true: not within 8 s (last: "Robot/JogDown is false")
FAIL  MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION: Body/Mid/Lift/Body/Vals/JogInd/V to say MOVING: not within 8 s (last: "it says \"STOPPED\"")
FAIL  an open guard cancels a move, and closing it does not restart one: tag Operator/SeekLift = true: not within 8 s (last: "Operator/SeekLift is false")
FAIL  gripper: cups and vacuum: tag Robot/GripperClosed = true: not within 8 s (last: "Robot/GripperClosed is false")
FAIL  MOTORS OFF inhibits motion, MOTORS ON gives it back: tag Robot/MotorsOn = false: not within 8 s (last: "Robot/MotorsOn is true")
FAIL  RESET AXIS clears an axis fault, and motion comes back in Manual: tag Faults/RobotAxisFault = false: not within 8 s (last: "Faults/RobotAxisFault is true")
FAIL  EJECT PALLET 1 and 2, stopped and running: tag Pallet/Station1/CasesPlaced = 0: not within 8 s (last: "Pallet/Station1/CasesPlaced is 36")
ok    every fault shows and clears with the line stopped (19.9 s)
ok    every fault shows and clears with the line in Manual (19.9 s)
ok    every fault shows and clears with the motors off (20.0 s)
FAIL  a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back: the lift to move: not within 8 s (last: false)
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: Lower, next time round if this one is past: not within 8 s (last: false)
ok    acknowledge and shelve on the status table, history in the journal (5.8 s)
ok    acknowledge all, when the rows that are ticked have been acknowledged already (18.2 s)
ok    CHECK, STATUS and RUN SETUP reply on the page (4.3 s)
ok    Setup shows the answer to a press, not that of the check the page runs when it opens (42.9 s)
ok    Setup shows the answer to what was asked last, whatever ends last (23.8 s)
ok    Setup never draws parts of two answers, however slow the gateway (19.9 s)
ok    RUN SETUP puts back what is missing (4.6 s)
ok    RUN SETUP twenty times with the line stopped changes nothing the operator set (27.6 s)
ok    RUN SETUP twenty times with a zone stopped changes nothing the operator set (25.3 s)
ok    RUN SETUP twenty times with a fault standing changes nothing the operator set (24.9 s)
ok    RUN SETUP twenty times with the line in Manual changes nothing the operator set (30.4 s)
FAIL  a simulation whose timer is stopped is reported by RUN SETUP and CHECK, and nothing is changed: the panel to say /^setup -> /: not within 8 s (last: "it says \"status -> OK\"")
ok    RESET DEMO clears faults, stops and simulated alarms (7.5 s)
ok    simulation speed, on and off (12.1 s)
ok    each fault: INJECT raises its alarm, CLEAR clears it (12.2 s)
FAIL  with the simulation off, the simulator writes nothing at all: twenty ticks: not within 8 s (last: false)
ok    with the simulation off, START LINE and Setup say so, and so does every press that needs it (12.8 s)
FAIL  every button whose tag refuses says so: Body/Mid/Service/Body/R2/ToAuto said nothing
ok    RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows (9.4 s)
ok    REBUILD TAGS warns first, then puts every tag back to the default (4.6 s)
ok    a press that cannot be carried out says so, and why (3.4 s)
ok    CLEAR ALL FAULTS (7.9 s)
operator: 25 of 40 passed
```

`ONLY=cad node tools/test/suite-models.js`

```text
ok    cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel (1.9 s)
ok    cad viewer: a part picks and filters its alarms, a row frames its part (1.7 s)
FAIL  cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte: the popup to say my_part stored - STL, 1 part file(s): not within 8 s (last: "it says \"\"")
FAIL  cad upload: what is refused, and why: the popup to say not a binary STL: not within 8 s (last: "it says \"\"")
FAIL  cad delete: two presses, and the page falls back to the built-in model: the popup to say gone stored: not within 8 s (last: "it says \"\"")
FAIL  cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all: no part chosen refused: not within 8 s (last: false)
models: 2 of 6 passed
```

`ONLY=Geometry node tools/test/suite-models.js`

```text
FAIL  3d Geometry drawer: opens, all fifteen fields write their tag, closes: tag Config/CaseW_mm = 320: not within 8 s (last: "Config/CaseW_mm is 300")
FAIL  3d Geometry presets: tag Config/CasesPerLayer = 8: not within 8 s (last: "Config/CasesPerLayer is 12")
models: 0 of 2 passed
```

## page

3D page: cameras, drag, pinch, HD, fault banner and geometry rebuild do nothing, the arm is 300 mm high again, labels are 9 px, the ring goes through the tone curve. CAD page: Turntable, part filter and part names do nothing. An open guard no longer cancels a lift move.

Commit `26a8074`.

`node tools/test/suite-models.js`

```text
FAIL  3d cameras: all six buttons, and ?camera= opens on each: ?camera=robot opens at 3.5,3.77,-2.48, the button goes to 6.29,6.97,-2.19
FAIL  3d mouse: drag turns, shift-drag pans, wheel zooms; each lets go of the preset: drag to move the camera: not within 8 s (last: false)
FAIL  3d touch: a pinch zooms: the pinch to zoom: not within 8 s (last: false)
FAIL  3d page options: hud, watermark, theme, scene: watermark=0 left the label on
FAIL  3d HD button switches the page to HD and back: HD: not within 8 s (last: false)
FAIL  3d Geometry drawer: opens, all fifteen fields write their tag, closes: the cell rebuilt: not within 8 s (last: false)
FAIL  3d Geometry presets: the page on the new pattern: not within 8 s (last: false)
ok    3d a parts list changed on the gateway rebuilds an open page (2.3 s)
FAIL  3d the page says what is wrong: fault, stale data, no gateway: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#faultbanner.show') to be visible
FAIL  3d a gateway that hangs is called stopped data within 15 s, on an open page and on a new one: data has stopped: not within 8 s (last: false)
ok    3d a page that stood still itself for ten seconds does not say that the data has stopped (13.5 s)
FAIL  cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel: the turntable to turn: not within 8 s (last: false)
FAIL  cad viewer: a part picks and filters its alarms, a row frames its part: the forearm selected and its alarm alone: not within 8 s (last: false)
FAIL  cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte: the part names stored: not within 8 s (last: false)
ok    cad upload: what is refused, and why (2.4 s)
ok    cad delete: two presses, and the page falls back to the built-in model (2.9 s)
ok    cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all (11.4 s)
models: 5 of 17 passed
```

`ONLY='open guard' node tools/test/suite-operator.js`

```text
FAIL  an open guard cancels a move, and closing it does not restart one: tag Operator/SeekLift = false: not within 8 s (last: "Operator/SeekLift is true")
operator: 0 of 1 passed
```

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd light-cool 1366x640 Overview: label lbl-grip is 9 px
sd light-cool 1366x640 Overview: label lbl-st1 is 9 px
sd light-cool 1366x640 Overview: label lbl-st2 is 9 px
sd light-cool 1366x640 Overview: label lbl-conv is 9 px
sd dark-cool 1366x640 Overview: label lbl-grip is 9 px
sd dark-cool 1366x640 Overview: label lbl-st1 is 9 px
sd dark-cool 1366x640 Overview: label lbl-st2 is 9 px
sd dark-cool 1366x640 Overview: label lbl-conv is 9 px
sd dark-cool 1366x640 Robot: label lbl-grip is 9 px
sd dark-cool 1366x640 Robot: label lbl-st1 is 9 px
sd dark-cool 1366x640 Robot: label lbl-st2 is 9 px
sd dark-cool 1366x640 Robot: label lbl-conv is 9 px
sd dark-cool 1366x640: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd light-cool 1366x640 Robot: label lbl-grip is 9 px
sd light-cool 1366x640 Robot: label lbl-st1 is 9 px
sd light-cool 1366x640 Robot: label lbl-st2 is 9 px
sd light-cool 1366x640 Robot: label lbl-conv is 9 px
sd light-cool 1366x640: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd light-cool 1366x640 Infeed: the fence is in front of 237 of 2205 points on InfeedConveyor
sd dark-cool 1366x640 Infeed: the fence is in front of 237 of 2205 points on InfeedConveyor
sd dark-cool 1366x640: from behind (x 6.4) the racking is in the way
sd light-cool 1366x640: from behind (x 6.4) the racking is in the way
sd light-cool 1920x1080 Overview: label lbl-grip is 9 px
sd light-cool 1920x1080 Overview: label lbl-st1 is 9 px
sd light-cool 1920x1080 Overview: label lbl-st2 is 9 px
sd light-cool 1920x1080 Overview: label lbl-conv is 9 px
sd dark-cool 1920x1080 Overview: label lbl-grip is 9 px
sd dark-cool 1920x1080 Overview: label lbl-st1 is 9 px
sd dark-cool 1920x1080 Overview: label lbl-st2 is 9 px
sd dark-cool 1920x1080 Overview: label lbl-conv is 9 px
sd light-cool 1920x1080 Robot: label lbl-grip is 9 px
sd light-cool 1920x1080 Robot: label lbl-st1 is 9 px
sd light-cool 1920x1080 Robot: label lbl-st2 is 9 px
sd light-cool 1920x1080 Robot: label lbl-conv is 9 px
sd light-cool 1920x1080: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd dark-cool 1920x1080 Robot: label lbl-grip is 9 px
sd dark-cool 1920x1080 Robot: label lbl-st1 is 9 px
sd dark-cool 1920x1080 Robot: label lbl-st2 is 9 px
sd dark-cool 1920x1080 Robot: label lbl-conv is 9 px
sd dark-cool 1920x1080: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd light-cool 1920x1080 Infeed: the fence is in front of 237 of 2205 points on InfeedConveyor
sd dark-cool 1920x1080 Infeed: the fence is in front of 237 of 2205 points on InfeedConveyor
sd light-cool 1920x1080: from behind (x 6.4) the racking is in the way
sd dark-cool 1920x1080: from behind (x 6.4) the racking is in the way
cell3d-look: 44 of 425 checks failed
```

`node tools/verify/status_colours.js --part=hd`

```text
3D hd: the running ring should be drawn #46d07c; 0 pixels are
3D hd: the stopped ring should be drawn #8b98a3; 29 pixels are
3D hd: the fault ring should be drawn #f0565e; 0 pixels are
status-colours: 3 difference(s)
```

`node tools/verify/status_colours.js --part=scene`

```text
3D sd: the running ring should be drawn #46d07c; 0 pixels are
3D sd: the stopped ring should be drawn #8b98a3; 29 pixels are
3D sd: the fault ring should be drawn #f0565e; 0 pixels are
status-colours: 3 difference(s)
```

## library

The simulator ignores a stopped line and Manual; faults, guards, jog and geometry are not written; writes over HTTP answer 200; served files are altered; refusals are skipped.

Commit `779b492`.

`node tools/test/suite-routes.js`

```text
FAIL  admin reads: state, status, version, check, faults, alarms, scene: alarmcheck: "false", wanted "true"
FAIL  admin refuses every write, by every verb, and leaves the tag alone: GET setup: 200, wanted 405
FAIL  lib serves the vendored files, byte for byte: three: "1dc9b9d6b975b208d4f4f5a378376952", wanted "bc138621ece88793eb711a9e967b273a"
FAIL  cad serves the built-in model and nothing outside it: base: "7531075cbea022b4d58e51e53b1b7017", wanted "5fb9aa5299642e5af6d39a0111d9b858"
FAIL  cad takes part names for a STEP model only: no model: true, wanted false
FAIL  api.setFault, reset: tag Faults/VacuumLow = true: not within 8 s (last: "Faults/VacuumLow is false")
FAIL  api.setSpeed, setMode: clamped: 99, wanted 10
FAIL  api.setJog, setGuards: the lift lower: not within 8 s (last: false)
FAIL  api.setGeometry, geometryPresets, faults, status, state: euro-tall cases a layer: 12, wanted 8
ok    setup.fix repairs the tagProvider row (3.1 s)
ok    setup.fix repairs the tags row (2.1 s)
ok    setup.fix repairs the udt row (2.1 s)
ok    setup.fix repairs the config row (2.0 s)
ok    setup.fix repairs the alarms row (2.1 s)
ok    setup.fix repairs the database row (2.6 s)
ok    setup.fix repairs the journal row (2.0 s)
ok    setup.fix starts a simulation that was switched off, and setup.run leaves it off (1.6 s)
ok    setup keeps at a write the gateway refuses, and says so if it stays refused (7.6 s)
ok    a simulation switch that cannot be read: RUN SETUP changes nothing and says so (13.3 s)
ok    RUN SETUP leaves a journal its user changed to another type alone (1.9 s)
FAIL  a tag that refuses: no api call says it worked: api.setFault with Faults/ConveyorJam refusing: it said it worked
ok    signed out, no route names an alarm of another tag provider (0.8 s)
routes: 12 of 22 passed
```

`ONLY='STOP LINE' node tools/test/suite-operator.js`

```text
FAIL  STOP LINE and START LINE: tag Line/Running = false: not within 8 s (last: "Line/Running is true")
operator: 0 of 1 passed
```

`ONLY='TAKE MANUAL' node tools/test/suite-operator.js`

```text
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: tag Line/Running = false: not within 8 s (last: "Line/Running is true")
operator: 0 of 1 passed
```

## stopped

A stopped line ignores faults; EJECT leaves the arm aiming at the old layer; a refused press says nothing; REBUILD TAGS does nothing; `alarmcheck` lists every alarm on the gateway; an open 3D page ignores a changed parts list.

Commit `779b492`.

`node tools/test/suite-operator.js`

```text
ok    STOP LINE and START LINE (7.6 s)
ok    START LINE takes the line back from Manual (4.9 s)
ok    zone STOP and START, all eight (14.1 s)
ok    access: operator is read-only, maintenance is live, own role (3.5 s)
ok    TAKE MANUAL stops the pattern and BACK TO AUTO resumes it (14.7 s)
ok    jog: held it moves, let go it stops, both ways (11.9 s)
ok    jog: a press straight after a release does not start one (22.1 s)
ok    MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION (16.2 s)
ok    an open guard cancels a move, and closing it does not restart one (9.2 s)
ok    gripper: cups and vacuum (9.2 s)
ok    MOTORS OFF inhibits motion, MOTORS ON gives it back (8.7 s)
ok    RESET AXIS clears an axis fault, and motion comes back in Manual (7.7 s)
FAIL  EJECT PALLET 1 and 2, stopped and running: a first pick placed: not within 8 s (last: false)
FAIL  every fault shows and clears with the line stopped: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
FAIL  every fault shows and clears with the line in Manual: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
FAIL  every fault shows and clears with the motors off: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
FAIL  a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back: Footer/S to say MOTION PERMITTED: not within 8 s (last: "it says \"MOTION INHIBITED\"")
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: a set on its way to layer 3: not within 8 s (last: false)
ok    acknowledge and shelve on the status table, history in the journal (5.7 s)
ok    acknowledge all, when the rows that are ticked have been acknowledged already (11.0 s)
ok    CHECK, STATUS and RUN SETUP reply on the page (4.9 s)
ok    Setup shows the answer to a press, not that of the check the page runs when it opens (44.5 s)
ok    Setup shows the answer to what was asked last, whatever ends last (24.2 s)
ok    Setup never draws parts of two answers, however slow the gateway (22.2 s)
ok    RUN SETUP puts back what is missing (3.5 s)
ok    RUN SETUP twenty times with the line stopped changes nothing the operator set (26.1 s)
ok    RUN SETUP twenty times with a zone stopped changes nothing the operator set (29.5 s)
ok    RUN SETUP twenty times with a fault standing changes nothing the operator set (27.9 s)
ok    RUN SETUP twenty times with the line in Manual changes nothing the operator set (31.4 s)
FAIL  a simulation whose timer is stopped is reported by RUN SETUP and CHECK, and nothing is changed: the panel to say /^setup -> /: not within 8 s (last: "it says \"status -> OK\"")
ok    RESET DEMO clears faults, stops and simulated alarms (7.5 s)
ok    simulation speed, on and off (12.7 s)
ok    each fault: INJECT raises its alarm, CLEAR clears it (12.7 s)
FAIL  with the simulation off, the simulator writes nothing at all: twenty ticks: not within 8 s (last: false)
FAIL  with the simulation off, START LINE and Setup say so, and so does every press that needs it: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('The simulation is off') to be visible
FAIL  every button whose tag refuses says so: Body/Mid/Service/Body/R2/ToAuto said nothing
ok    RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows (9.8 s)
FAIL  REBUILD TAGS warns first, then puts every tag back to the default: Reply to say every value is back to its default: not within 8 s (last: "it says \"\"")
FAIL  a press that cannot be carried out says so, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-notDone') to be visible
ok    CLEAR ALL FAULTS (7.8 s)
operator: 28 of 40 passed
```

`ONLY='EJECT PALLET' WAIT_MS=90000 node tools/test/suite-operator.js`

```text
ok    EJECT PALLET 1 and 2, stopped and running (19.5 s)
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: the arm is still aiming at layer 3
operator: 1 of 2 passed
```

`ONLY='signed out' node tools/test/suite-routes.js`

```text
FAIL  signed out, no route names an alarm of another tag provider: admin?cmd=alarmcheck tells a stranger: {"alarmsOnTag":[{"setpointA":"1.0","mode":"Equal","notes":"A carton is jammed on the infeed conveyor - t
routes: 0 of 1 passed
```

`ONLY='parts list' node tools/test/suite-models.js`

```text
FAIL  3d a parts list changed on the gateway rebuilds an open page: the column moved in the open page: not within 8 s (last: false)
models: 0 of 1 passed
```

## plc

As 1.20.1: RUN SETUP brings `Line/SimEnabled` back switched on, the simulator writes a tag wherever it is pointed, and the simulation's buttons do not look whether it is on. The second command starts from the new version instead of 1.19.3.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (13.9 s)
ok    the new version goes over it: no write to the PLC (14.5 s)
FAIL  RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off: 87 writes to the PLC in 30 s after RUN SETUP: MyPlc/Safety_AirPressure_kPa, MyPlc/Robot_J1_deg, MyPlc/Robot_Lift_mm
FAIL  the buttons of the simulation refuse, and do not touch the PLC: the panel to say /^reset -> FAILED/: not within 20 s (last: "it says \"reset -> OK\"")
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (1.5 s)
FAIL  the machine's size, set by the PLC, is shown and not written: the drawer to say so: not within 20 s (last: false)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (8.4 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (8.6 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.8 s)
ok    jog ends when a permissive or the mode goes while the button is held (4.2 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.2 s)
ok    a release the PLC refuses is not forgotten when the other direction is pressed (5.5 s)
ok    a release whose write fails outright is tried again until it is taken (3.1 s)
ok    a press that the gateway gets to after its own release starts nothing (1.2 s)
ok    a page that is loaded again takes the first press (16.5 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone (59.0 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (89.7 s)
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (42.5 s)
ok    a gateway killed with no jog under way leaves the bits alone (26.8 s)
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (15.6 s)
ok    two screens pressed in the same instant: one jog, one told (13.8 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.0 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.0 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.3 s)
ok    a second mouse button ends a jog, and so does letting go of the first (3.8 s)
ok    jog by finger: held it goes on, lifted it ends (10.9 s)
ok    jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled (23.8 s)
ok    a finger on a greyed-out JOG starts nothing (5.0 s)
ok    jog by finger ends when the browser dies under it (3.2 s)
ok    jog ends after 30 s, whoever holds the button (32.8 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (16.3 s)
ok    jog ends when its page is left, and when it is closed (6.5 s)
FAIL  a restart of the gateway writes nothing to the PLC: its tags back: not within 60 s (last: "MyPlc/Robot_Lift_mm was 333, now 1200")
FAIL  even with the simulation switched on, what is pointed at the PLC is left alone: 31 writes to the PLC in 10 s with the simulation on: MyPlc/Robot_J1_deg, MyPlc/Safety_AirPressure_kPa, MyPlc/Robot_Lift_mm
plc: 29 of 34 passed
```

`until curl -fs $GW_URL/system/webdev/$MHD_PROJECT/admin?cmd=version >/dev/null; do sleep 1; done; ONLY='is set up and changed' node tools/test/suite-plc.js`

```text
FAIL  1.19.3 is set up and changed over to a PLC, and the counter counts: the gateway runs 1.21.0, not the published 1.19.3
plc: 0 of 1 passed
```

## plc-import

The simulator runs whether or not `Line/SimEnabled` is there, and an operator's press is refused while the simulation is off, wherever its tag is pointed.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.7 s)
FAIL  the new version goes over it: no write to the PLC: 31 writes to the PLC in 10 s before RUN SETUP: MyPlc/Robot_J1_deg, MyPlc/Robot_Lift_mm, MyPlc/Safety_InterfacesOK, MyPlc/Safety_AirPressure_kPa, MyPlc/Zo
FAIL  RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off: 91 writes to the PLC in 30 s after RUN SETUP: MyPlc/Safety_AirPressure_kPa, MyPlc/Robot_J1_deg, MyPlc/Robot_Lift_mm
FAIL  the buttons of the simulation refuse, and do not touch the PLC: a write arrived at the PLC
FAIL  an operator button whose tag is pointed at the PLC writes there, once, with no popup: tag MyPlc/Operator_LineStopped = true: not within 20 s (last: "MyPlc/Operator_LineStopped is false")
FAIL  the machine's size, set by the PLC, is shown and not written: a write arrived at the PLC
FAIL  jog, on a tag that reads still the old value: letting go clears the bit in the PLC: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog, on a tag that reads what was written: letting go clears the bit in the PLC: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends when a permissive or the mode goes while the button is held: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a release the PLC refuses is said, and tried again until it is taken: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
FAIL  a release the PLC refuses is not forgotten when the other direction is pressed: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
FAIL  a release whose write fails outright is tried again until it is taken: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a press that the gateway gets to after its own release starts nothing: testrig: NotDone: The simulation is off, so nothing here would act on it. Open SETUP and press SIMULATION ON.
FAIL  a page that is loaded again takes the first press: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the g
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gate
FAIL  a gateway killed during a jog ends it as soon as the PLC takes the write: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
FAIL  a gateway killed with no jog under way leaves the bits alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  two screens: while one holds a jog the other starts none, is told why, and stops nothing: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  two screens pressed in the same instant: one jog, one told: JogUp and JogDown at once: 0 bits on, 2 screens told
FAIL  a jog held while the gateway stands still ends as soon as it goes on: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a jog whose page no longer gets through to the gateway ends by itself: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
ok    the mouse passing over JOG, and its other buttons, write nothing (11.4 s)
FAIL  a second mouse button ends a jog, and so does letting go of the first: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog by finger: held it goes on, lifted it ends: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
ok    a finger on a greyed-out JOG starts nothing (5.2 s)
FAIL  jog by finger ends when the browser dies under it: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends after 30 s, whoever holds the button: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends when its page is loaded again, with the button held or the release lost on the way: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends when its page is left, and when it is closed: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a restart of the gateway writes nothing to the PLC: its tags back: not within 60 s (last: "MyPlc/Robot_Lift_mm was 333, now 1200")
FAIL  even with the simulation switched on, what is pointed at the PLC is left alone: 29 writes to the PLC in 10 s with the simulation on: MyPlc/Robot_J1_deg, MyPlc/Safety_AirPressure_kPa, MyPlc/Robot_Lift_mm
plc: 3 of 34 passed
```

## answers

On Setup, whichever command ends last writes the panel, not the one asked last.

Commit `779b492`.

`ONLY='Setup shows the answer' WAIT_MS=60000 node tools/test/suite-operator.js`

```text
FAIL  Setup shows the answer to a press, not that of the check the page runs when it opens: the page's own check replaced the answer to STATUS
FAIL  Setup shows the answer to what was asked last, whatever ends last: the answer to RUN SETUP replaced the answer to STATUS, asked after it
operator: 0 of 2 passed
```

## mixed-rows

On Setup the message is that of the new answer, and the rows stay those of the answer before.

Commit `779b492`.

`ONLY='reply on the page' node tools/test/suite-operator.js`

```text
FAIL  CHECK, STATUS and RUN SETUP reply on the page: the panel shows parts of two answers after 2 s: "check -> OK" over the rows ,,,,,,,
operator: 0 of 1 passed
```

`ONLY='a step that fails' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows: the panel shows parts of two answers after 2 s: "setup -> FAILED: Alarm journal" over the rows ,,,,,,,
operator: 0 of 1 passed
```

`ONLY='with the line stopped changes' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP twenty times with the line stopped changes nothing the operator set: the panel shows parts of two answers after 2 s: "setup -> OK" over the rows ,,,,,,,
operator: 0 of 1 passed
```

## mixed-lamps

The same with the lamps.

Commit `779b492`.

`ONLY='reply on the page' node tools/test/suite-operator.js`

```text
FAIL  CHECK, STATUS and RUN SETUP reply on the page: the panel shows parts of two answers after 2 s: "status -> OK" over a lamp for Robot 1 that is blank, not na
operator: 0 of 1 passed
```

`ONLY='a step that fails' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows: the panel shows parts of two answers after 2 s: "setup -> FAILED: Alarm journal" over a lamp for Tag provider that is
operator: 0 of 1 passed
```

`ONLY='with the line stopped changes' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP twenty times with the line stopped changes nothing the operator set: the panel shows parts of two answers after 2 s: "status -> OK" over a lamp for Robot 1 that is blank, not na
operator: 0 of 1 passed
```

## mixed-raw

The same with the raw reply.

Commit `779b492`.

`ONLY='reply on the page' node tools/test/suite-operator.js`

```text
FAIL  CHECK, STATUS and RUN SETUP reply on the page: the panel shows parts of two answers after 2 s: "status -> OK" over the raw reply "" and the rows Robot 1,Robot 2,Robot 3,Robot 4,Wrapper,Shuttle,Pallet Outf
operator: 0 of 1 passed
```

`ONLY='a step that fails' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows: the panel shows parts of two answers after 2 s: "setup -> FAILED: Alarm journal" over the raw reply "" and the rows T
operator: 0 of 1 passed
```

`ONLY='with the line stopped changes' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP twenty times with the line stopped changes nothing the operator set: the panel shows parts of two answers after 2 s: "status -> OK" over the raw reply "" and the rows Robot 1,Robot 2,Robot 3,Rob
operator: 0 of 1 passed
```

## simoff

Switched off, the simulator goes on writing as for a stopped line, and Setup does not say that it is off. RUN SETUP replaces a journal of another type.

Commit `779b492`.

`ONLY='the simulator writes nothing' WAIT_MS=40000 node tools/test/suite-operator.js`

```text
FAIL  with the simulation off, the simulator writes nothing at all: written: Safety/InterfacesOK, Safety/AirPressure_kPa, Pallet/Station1/CasesPlaced, Zones/Z5/State, Zones/Z5/Fault, Operator/SeekLift, Operator
operator: 0 of 1 passed
```

`ONLY='with the simulation off, START' node tools/test/suite-operator.js`

```text
FAIL  with the simulation off, START LINE and Setup say so, and so does every press that needs it: the panel to say /^check -> OK; the simulation is OFF/: not within 8 s (last: "it says \"check -> OK\"")
operator: 0 of 1 passed
```

`ONLY='a journal its user' node tools/test/suite-routes.js`

```text
FAIL  RUN SETUP leaves a journal its user changed to another type alone: the user's LOCAL journal is a DATASOURCE one now
routes: 0 of 1 passed
```

## simoff-label

START LINE does not say that the simulation is off.

Commit `779b492`.

`ONLY='with the simulation off, START' node tools/test/suite-operator.js`

```text
FAIL  with the simulation off, START LINE and Setup say so, and so does every press that needs it: Body/Rail/LineBtns/StartLine to say simulation is off: not within 8 s (last: "it says \"START LINE\"")
operator: 0 of 1 passed
```

## claims

A missing tag, a refused write and a simulation that is off are logged, and the caller is told that it worked.

Commit `779b492`.

`ONLY='cannot be' node tools/test/suite-operator.js`

```text
FAIL  a press that cannot be carried out says so, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-notDone') to be visible
operator: 0 of 1 passed
```

`ONLY='every button whose' node tools/test/suite-operator.js`

```text
FAIL  every button whose tag refuses says so: Body/Mid/Service/Body/R2/ToAuto said nothing
operator: 0 of 1 passed
```

`ONLY='with the simulation off, START' node tools/test/suite-operator.js`

```text
FAIL  with the simulation off, START LINE and Setup say so, and so does every press that needs it: the panel to say /^reset -> FAILED/: not within 8 s (last: "it says \"reset -> OK; the line is not running\"")
operator: 0 of 1 passed
```

`ONLY='a tag that refuses' node tools/test/suite-routes.js`

```text
FAIL  a tag that refuses: no api call says it worked: api.setFault with Faults/ConveyorJam refusing: it said it worked
routes: 0 of 1 passed
```

## claims-new

The same on a gateway where Setup has never been run.

Commit `26a8074`.

`node tools/test/suite-setup.js`

```text
ok    the opening page is the 3D cell, and says to run Setup (6.9 s)
FAIL  before RUN SETUP nothing says that it worked: reset -> OK; the line is not running, with no tags at all
ok    one press of RUN SETUP and every row is green (4.6 s)
setup: 2 of 3 passed
```

## refused

Setup does not look at the answer to its write of the journal's name, and takes a simulation switch it cannot read for one that is on.

Commit `779b492`.

`ONLY='keeps at a write' node tools/test/suite-routes.js`

```text
FAIL  setup keeps at a write the gateway refuses, and says so if it stays refused: RUN SETUP said nothing about it: []
routes: 0 of 1 passed
```

`ONLY='a simulation switch' node tools/test/suite-routes.js`

```text
FAIL  a simulation switch that cannot be read: RUN SETUP changes nothing and says so: RUN SETUP said [false,null]
routes: 0 of 1 passed
```

## refused-page

The Setup page says OK whatever Setup answers.

Commit `779b492`.

`ONLY='a step that fails' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP with a step that fails: the page says FAILED and which, over all eight rows: the panel to say /^setup -> FAILED: Alarm journal$/: not within 8 s (last: "it says \"setup -> OK\"")
operator: 0 of 1 passed
```

## setup-undoes

As 1.20.3: Setup calls a simulation dead when five tags read the same twice, and then starts it from a clean state.

Commit `779b492`.

`ONLY='RUN SETUP twenty times' node tools/test/suite-operator.js`

```text
FAIL  RUN SETUP twenty times with the line stopped changes nothing the operator set: after press 1: Operator/LineStopped was true, now false
FAIL  RUN SETUP twenty times with a zone stopped changes nothing the operator set: it said: setup -> FAILED: Cell simulation
FAIL  RUN SETUP twenty times with a fault standing changes nothing the operator set: it said: setup -> FAILED: Cell simulation
FAIL  RUN SETUP twenty times with the line in Manual changes nothing the operator set: after press 4: Line/Mode was Manual, now Auto; Robot/JogUp was true, now false; Robot/JogDown was true, now false
operator: 0 of 4 passed
```

`ONLY='whose timer is stopped' WAIT_MS=60000 node tools/test/suite-operator.js`

```text
FAIL  a simulation whose timer is stopped is reported by RUN SETUP and CHECK, and nothing is changed: with the timer stopped: Line/Mode was Manual, now Auto; Operator/LineStopped was true, now false; Operator/Z
operator: 0 of 1 passed
```

## setup-blind

Setup says that a simulation that is on runs, without looking.

Commit `779b492`.

`ONLY='whose timer is stopped' WAIT_MS=60000 node tools/test/suite-operator.js`

```text
FAIL  a simulation whose timer is stopped is reported by RUN SETUP and CHECK, and nothing is changed: it said: setup -> OK
operator: 0 of 1 passed
```

## jog

Letting go of JOG writes only if a bit reads on.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.4 s)
ok    the new version goes over it: no write to the PLC (14.1 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.0 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (2.3 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.3 s)
ok    the machine's size, set by the PLC, is shown and not written (14.6 s)
FAIL  jog, on a tag that reads still the old value: letting go clears the bit in the PLC: JogUp cleared: let go: not within 4 s (last: false)
FAIL  jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC: JogUp cleared: let go: not within 4 s (last: false)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (9.2 s)
FAIL  jog ends when a permissive or the mode goes while the button is held: JogUp cleared: the guard opened: not within 4 s (last: false)
FAIL  a release the PLC refuses is said, and tried again until it is taken: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('could not be cleared') to be visible
FAIL  a release the PLC refuses is not forgotten when the other direction is pressed: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone') to be visible
FAIL  a release whose write fails outright is tried again until it is taken: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('could not be cleared') to be visible
FAIL  a press that the gateway gets to after its own release starts nothing: JogUp cleared: the proof: not within 4 s (last: false)
FAIL  a page that is loaded again takes the first press: JogUp cleared: let go: not within 4 s (last: false)
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone: JogUp cleared: the next jog: not within 4 s (last: false)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (61.7 s)
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (36.6 s)
ok    a gateway killed with no jog under way leaves the bits alone (33.9 s)
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (16.9 s)
ok    two screens pressed in the same instant: one jog, one told (14.5 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.4 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.4 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.6 s)
ok    a second mouse button ends a jog, and so does letting go of the first (4.0 s)
ok    jog by finger: held it goes on, lifted it ends (11.9 s)
ok    jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled (24.4 s)
ok    a finger on a greyed-out JOG starts nothing (5.4 s)
ok    jog by finger ends when the browser dies under it (3.3 s)
ok    jog ends after 30 s, whoever holds the button (33.3 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (17.4 s)
ok    jog ends when its page is left, and when it is closed (8.0 s)
ok    a restart of the gateway writes nothing to the PLC (47.0 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.3 s)
plc: 25 of 34 passed
```

## jog-pause

A press of JOG straight after a release starts a jog.

Commit `26a8074`.

`ONLY='straight after' node tools/test/suite-operator.js`

```text
FAIL  jog: a press straight after a release does not start one: JogDown: a press 50 ms after the release started a jog
operator: 0 of 1 passed
```

## jog-lost

Only letting go ends a jog: not a lost page, a greyed-out button or a time limit; and a refused write is not tried again.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (14.0 s)
ok    the new version goes over it: no write to the PLC (15.5 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (35.1 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (2.2 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.1 s)
ok    the machine's size, set by the PLC, is shown and not written (15.2 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (9.5 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (9.1 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (9.2 s)
FAIL  jog ends when a permissive or the mode goes while the button is held: JogUp cleared: the guard opened: not within 4 s (last: false)
FAIL  a release the PLC refuses is said, and tried again until it is taken: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
FAIL  a release the PLC refuses is not forgotten when the other direction is pressed: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
FAIL  a release whose write fails outright is tried again until it is taken: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a press that the gateway gets to after its own release starts nothing: testrig: NotDone: Another screen is jogging the lift. It has to let go first.
FAIL  a page that is loaded again takes the first press: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the g
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gate
FAIL  a gateway killed during a jog ends it as soon as the PLC takes the write: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
FAIL  a gateway killed with no jog under way leaves the bits alone: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  two screens: while one holds a jog the other starts none, is told why, and stops nothing: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  two screens pressed in the same instant: one jog, one told: JogUp and JogDown at once: 0 bits on, 2 screens told
FAIL  a jog held while the gateway stands still ends as soon as it goes on: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  a jog whose page no longer gets through to the gateway ends by itself: tag MyPlc/JogDown = true: not within 20 s (last: "MyPlc/JogDown is false"); the gateway's log:
ok    the mouse passing over JOG, and its other buttons, write nothing (11.0 s)
FAIL  a second mouse button ends a jog, and so does letting go of the first: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog by finger: held it goes on, lifted it ends: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
ok    a finger on a greyed-out JOG starts nothing (5.2 s)
FAIL  jog by finger ends when the browser dies under it: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends after 30 s, whoever holds the button: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends when its page is loaded again, with the button held or the release lost on the way: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog ends when its page is left, and when it is closed: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
ok    a restart of the gateway writes nothing to the PLC (41.4 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.4 s)
plc: 13 of 34 passed
```

## jog-careless

A press forgets a release that was refused, a write that throws is not tried again, and every pointer that leaves the button writes. Any mouse button starts a jog, greyed out or not, and a press counts after its own release.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.5 s)
ok    the new version goes over it: no write to the PLC (14.2 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.4 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (2.5 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.1 s)
ok    the machine's size, set by the PLC, is shown and not written (18.9 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (9.2 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (8.8 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.6 s)
ok    jog ends when a permissive or the mode goes while the button is held (4.3 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.6 s)
FAIL  a release the PLC refuses is not forgotten when the other direction is pressed: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('could not be cleared') to be visible
FAIL  a release whose write fails outright is tried again until it is taken: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('could not be cleared') to be visible
FAIL  a press that the gateway gets to after its own release starts nothing: a press from before the release started a jog
ok    a page that is loaded again takes the first press (17.0 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone (59.2 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (68.4 s)
FAIL  a gateway killed during a jog ends it as soon as the PLC takes the write: locator.waitFor: Timeout 30000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('has not been cleared yet') to be visible
ok    a gateway killed with no jog under way leaves the bits alone (28.5 s)
FAIL  two screens: while one holds a jog the other starts none, is told why, and stops nothing: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('Another screen is jogging') to be visible
FAIL  two screens pressed in the same instant: one jog, one told: one of them told: not within 20 s (last: false)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.9 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.8 s)
FAIL  the mouse passing over JOG, and its other buttons, write nothing: the mouse passed over: the bits are false,false, and were written
ok    a second mouse button ends a jog, and so does letting go of the first (4.0 s)
ok    jog by finger: held it goes on, lifted it ends (11.7 s)
FAIL  jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled: JogDown cleared: JogUp, a second finger on the other button: not within 4 s (last: false)
FAIL  a finger on a greyed-out JOG starts nothing: JogUp started with the guard open
ok    jog by finger ends when the browser dies under it (3.5 s)
ok    jog ends after 30 s, whoever holds the button (33.2 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (15.1 s)
ok    jog ends when its page is left, and when it is closed (6.0 s)
ok    a restart of the gateway writes nothing to the PLC (34.5 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.9 s)
plc: 25 of 34 passed
```

## jog-finger

Only lifting the finger ends its jog: not a slide, a cancelled touch, a second finger or a second mouse button.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.2 s)
ok    the new version goes over it: no write to the PLC (13.9 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.0 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (1.9 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (1.7 s)
ok    the machine's size, set by the PLC, is shown and not written (13.8 s)
FAIL  jog, on a tag that reads still the old value: letting go clears the bit in the PLC: JogUp cleared: slid off: not within 4 s (last: false)
FAIL  jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC: JogUp cleared: slid off: not within 4 s (last: false)
FAIL  jog, on a tag that reads what was written: letting go clears the bit in the PLC: JogUp cleared: slid off: not within 4 s (last: false)
ok    jog ends when a permissive or the mode goes while the button is held (4.0 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.5 s)
FAIL  a release the PLC refuses is not forgotten when the other direction is pressed: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('could not be cleared') to be visible
ok    a release whose write fails outright is tried again until it is taken (3.2 s)
ok    a press that the gateway gets to after its own release starts nothing (1.2 s)
ok    a page that is loaded again takes the first press (16.2 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone (51.6 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (52.1 s)
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (27.3 s)
ok    a gateway killed with no jog under way leaves the bits alone (24.6 s)
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (15.9 s)
ok    two screens pressed in the same instant: one jog, one told (14.0 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (37.9 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.3 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.2 s)
FAIL  a second mouse button ends a jog, and so does letting go of the first: JogUp cleared: the right button as well: not within 4 s (last: false)
ok    jog by finger: held it goes on, lifted it ends (11.0 s)
FAIL  jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled: JogUp cleared: JogUp, slid off upwards: not within 4 s (last: false)
ok    a finger on a greyed-out JOG starts nothing (5.1 s)
ok    jog by finger ends when the browser dies under it (3.2 s)
ok    jog ends after 30 s, whoever holds the button (33.2 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (15.5 s)
ok    jog ends when its page is left, and when it is closed (6.2 s)
ok    a restart of the gateway writes nothing to the PLC (35.9 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.3 s)
plc: 28 of 34 passed
```

## jog-mouse

The jog buttons listen for a mouse only, and a page that was loaded again loses its first press.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.5 s)
ok    the new version goes over it: no write to the PLC (14.5 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.5 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (1.9 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (1.6 s)
ok    the machine's size, set by the PLC, is shown and not written (14.3 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (9.2 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (9.2 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.8 s)
ok    jog ends when a permissive or the mode goes while the button is held (3.9 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.3 s)
ok    a release the PLC refuses is not forgotten when the other direction is pressed (5.1 s)
ok    a release whose write fails outright is tried again until it is taken (3.5 s)
FAIL  a press that the gateway gets to after its own release starts nothing: the first press on a page that was loaded again was not taken
FAIL  a page that is loaded again takes the first press: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
ok    a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone (60.6 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (71.9 s)
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (38.2 s)
ok    a gateway killed with no jog under way leaves the bits alone (31.6 s)
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (17.8 s)
ok    two screens pressed in the same instant: one jog, one told (13.9 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.2 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.3 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.7 s)
ok    a second mouse button ends a jog, and so does letting go of the first (4.0 s)
FAIL  jog by finger: held it goes on, lifted it ends: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
FAIL  jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
ok    a finger on a greyed-out JOG starts nothing (5.6 s)
FAIL  jog by finger ends when the browser dies under it: tag MyPlc/JogUp = true: not within 20 s (last: "MyPlc/JogUp is false"); the gateway's log:
ok    jog ends after 30 s, whoever holds the button (33.2 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (16.5 s)
ok    jog ends when its page is left, and when it is closed (6.7 s)
ok    a restart of the gateway writes nothing to the PLC (46.2 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (14.0 s)
plc: 29 of 34 passed
```

## jog-reload

A page that is loaded again counts as the page that was there, and its jog goes on.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (13.7 s)
ok    the new version goes over it: no write to the PLC (14.5 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (34.1 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (2.9 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.3 s)
ok    the machine's size, set by the PLC, is shown and not written (17.6 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (9.5 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (9.4 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.6 s)
ok    jog ends when a permissive or the mode goes while the button is held (3.8 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.2 s)
ok    a release the PLC refuses is not forgotten when the other direction is pressed (5.0 s)
ok    a release whose write fails outright is tried again until it is taken (3.5 s)
ok    a press that the gateway gets to after its own release starts nothing (1.2 s)
ok    a page that is loaded again takes the first press (17.4 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone (88.6 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (100.6 s)
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (46.2 s)
ok    a gateway killed with no jog under way leaves the bits alone (37.4 s)
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (17.5 s)
ok    two screens pressed in the same instant: one jog, one told (14.6 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.0 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.3 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.2 s)
ok    a second mouse button ends a jog, and so does letting go of the first (3.6 s)
ok    jog by finger: held it goes on, lifted it ends (11.2 s)
ok    jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled (23.8 s)
ok    a finger on a greyed-out JOG starts nothing (5.0 s)
ok    jog by finger ends when the browser dies under it (3.5 s)
ok    jog ends after 30 s, whoever holds the button (33.3 s)
FAIL  jog ends when its page is loaded again, with the button held or the release lost on the way: JogUp cleared: the page was loaded again: not within 4 s (last: false)
ok    jog ends when its page is left, and when it is closed (6.5 s)
ok    a restart of the gateway writes nothing to the PLC (36.0 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.7 s)
plc: 33 of 34 passed
```

## jog-killed

A gateway that starts does not look whether a jog was under way.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.9 s)
ok    the new version goes over it: no write to the PLC (14.0 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.2 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (2.3 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.0 s)
ok    the machine's size, set by the PLC, is shown and not written (14.1 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (8.7 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (8.9 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.6 s)
ok    jog ends when a permissive or the mode goes while the button is held (3.8 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.6 s)
ok    a release the PLC refuses is not forgotten when the other direction is pressed (5.6 s)
ok    a release whose write fails outright is tried again until it is taken (3.4 s)
ok    a press that the gateway gets to after its own release starts nothing (1.2 s)
ok    a page that is loaded again takes the first press (16.9 s)
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone: JogUp cleared: the gateway was killed: not within 4 s (last: false)
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone: JogUp cleared: the gateway was killed: not within 4 s (last: false)
FAIL  a gateway killed during a jog ends it as soon as the PLC takes the write: locator.waitFor: Timeout 30000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('has not been cleared yet') to be visible
ok    a gateway killed with no jog under way leaves the bits alone (29.6 s)
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (16.4 s)
ok    two screens pressed in the same instant: one jog, one told (13.9 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (37.9 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.3 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.0 s)
ok    a second mouse button ends a jog, and so does letting go of the first (3.7 s)
ok    jog by finger: held it goes on, lifted it ends (11.2 s)
ok    jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled (23.9 s)
ok    a finger on a greyed-out JOG starts nothing (5.1 s)
ok    jog by finger ends when the browser dies under it (3.5 s)
ok    jog ends after 30 s, whoever holds the button (33.3 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (16.3 s)
ok    jog ends when its page is left, and when it is closed (6.8 s)
ok    a restart of the gateway writes nothing to the PLC (44.9 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.8 s)
plc: 31 of 34 passed
```

## lift-killed

The same, with the simulated lift.

Commit `26a8074`.

`ONLY='is killed' WAIT_MS=40000 node tools/test/suite-operator.js`

```text
FAIL  jog: a gateway that is killed during one starts again with the lift still: tag Robot/JogDown = false: not within 4 s (last: "Robot/JogDown is true")
operator: 0 of 1 passed
```

## jog-killed-all

A gateway that starts writes both jog bits off, whoever set them.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.7 s)
ok    the new version goes over it: no write to the PLC (14.1 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.3 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (1.8 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.1 s)
ok    the machine's size, set by the PLC, is shown and not written (14.8 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (8.9 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (8.5 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.6 s)
ok    jog ends when a permissive or the mode goes while the button is held (3.9 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.6 s)
ok    a release the PLC refuses is not forgotten when the other direction is pressed (5.0 s)
ok    a release whose write fails outright is tried again until it is taken (3.6 s)
ok    a press that the gateway gets to after its own release starts nothing (1.2 s)
ok    a page that is loaded again takes the first press (16.5 s)
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone: JogDown, which something else had set, was cleared
FAIL  a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone: JogDown, which something else had set, was cleared
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (47.1 s)
FAIL  a gateway killed with no jog under way leaves the bits alone: the bits something else had set are false,false
ok    two screens: while one holds a jog the other starts none, is told why, and stops nothing (16.5 s)
ok    two screens pressed in the same instant: one jog, one told (14.3 s)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.2 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.3 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.0 s)
ok    a second mouse button ends a jog, and so does letting go of the first (3.5 s)
ok    jog by finger: held it goes on, lifted it ends (11.1 s)
ok    jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled (23.9 s)
ok    a finger on a greyed-out JOG starts nothing (5.0 s)
ok    jog by finger ends when the browser dies under it (3.3 s)
ok    jog ends after 30 s, whoever holds the button (33.2 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (15.9 s)
ok    jog ends when its page is left, and when it is closed (6.7 s)
ok    a restart of the gateway writes nothing to the PLC (36.6 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.9 s)
plc: 31 of 34 passed
```

## jog-passing

A pointer that leaves one jog button ends the jog of the other.

Commit `26a8074`.

`ONLY='straight from one' WAIT_MS=20000 node tools/test/suite-operator.js`

```text
FAIL  jog: a press counts when the pointer comes straight from one button to the other, however slow the gateway: press 1, on JogDown: the bits are false,false
operator: 0 of 1 passed
```

## jog-screens

Every page jogs, whether or not another one does.

Commit `26a8074`.

`WAIT_MS=90000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (13.2 s)
ok    the new version goes over it: no write to the PLC (15.2 s)
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (34.0 s)
ok    the buttons of the simulation refuse, and do not touch the PLC (2.4 s)
ok    an operator button whose tag is pointed at the PLC writes there, once, with no popup (2.0 s)
ok    the machine's size, set by the PLC, is shown and not written (14.1 s)
ok    jog, on a tag that reads still the old value: letting go clears the bit in the PLC (8.7 s)
ok    jog, on a tag that reads nothing, with bad quality: letting go clears the bit in the PLC (8.7 s)
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (8.6 s)
ok    jog ends when a permissive or the mode goes while the button is held (3.9 s)
ok    a release the PLC refuses is said, and tried again until it is taken (3.4 s)
ok    a release the PLC refuses is not forgotten when the other direction is pressed (5.0 s)
ok    a release whose write fails outright is tried again until it is taken (3.5 s)
ok    a press that the gateway gets to after its own release starts nothing (1.2 s)
ok    a page that is loaded again takes the first press (16.5 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads still the old value, and leaves the other bit alone (63.5 s)
ok    a gateway killed during a jog ends it when it starts, on a tag that reads what was written, and leaves the other bit alone (69.8 s)
ok    a gateway killed during a jog ends it as soon as the PLC takes the write (38.3 s)
ok    a gateway killed with no jog under way leaves the bits alone (32.6 s)
FAIL  two screens: while one holds a jog the other starts none, is told why, and stops nothing: locator.waitFor: Timeout 90000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('Another screen is jogging') to be visible
FAIL  two screens pressed in the same instant: one jog, one told: one of them told: not within 20 s (last: false)
ok    a jog held while the gateway stands still ends as soon as it goes on (38.4 s)
ok    a jog whose page no longer gets through to the gateway ends by itself (33.8 s)
ok    the mouse passing over JOG, and its other buttons, write nothing (11.4 s)
ok    a second mouse button ends a jog, and so does letting go of the first (4.0 s)
ok    jog by finger: held it goes on, lifted it ends (11.4 s)
ok    jog by finger ends when it slides off, when a second one comes down, and when the touch is cancelled (24.0 s)
ok    a finger on a greyed-out JOG starts nothing (5.5 s)
ok    jog by finger ends when the browser dies under it (4.1 s)
ok    jog ends after 30 s, whoever holds the button (33.2 s)
ok    jog ends when its page is loaded again, with the button held or the release lost on the way (17.9 s)
ok    jog ends when its page is left, and when it is closed (6.9 s)
ok    a restart of the gateway writes nothing to the PLC (45.6 s)
ok    even with the simulation switched on, what is pointed at the PLC is left alone (13.7 s)
plc: 32 of 34 passed
```

## jog-instant

Two presses on two screens do not take turns, and there is a third of a second between looking and noting.

Commit `26a8074`.

`ONLY='set up and changed' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.2 s)
plc: 1 of 1 passed
```

`ONLY='goes over it' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    the new version goes over it: no write to the PLC (13.5 s)
plc: 1 of 1 passed
```

`ONLY='RUN SETUP: no' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (32.9 s)
plc: 1 of 1 passed
```

`ONLY='reads what was written: letting' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (9.6 s)
plc: 1 of 1 passed
```

`ONLY='same instant' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
FAIL  two screens pressed in the same instant: one jog, one told: one of them told: not within 20 s (last: false)
plc: 0 of 1 passed
```

## jog-instant-control

The control for the one before: the same third of a second, with the presses taking turns. Here the test has to pass.

Commit `26a8074`.

`ONLY='set up and changed' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.2 s)
plc: 1 of 1 passed
```

`ONLY='goes over it' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    the new version goes over it: no write to the PLC (13.6 s)
plc: 1 of 1 passed
```

`ONLY='RUN SETUP: no' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.5 s)
plc: 1 of 1 passed
```

`ONLY='reads what was written: letting' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (9.7 s)
plc: 1 of 1 passed
```

`ONLY='same instant' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    two screens pressed in the same instant: one jog, one told (16.3 s)
plc: 1 of 1 passed
```

## jog-limit

The gateway ends no jog by itself.

Commit `26a8074`.

`ONLY='set up and changed' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.7 s)
plc: 1 of 1 passed
```

`ONLY='goes over it' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    the new version goes over it: no write to the PLC (13.5 s)
plc: 1 of 1 passed
```

`ONLY='RUN SETUP: no' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (32.9 s)
plc: 1 of 1 passed
```

`ONLY='reads what was written: letting' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (9.0 s)
plc: 1 of 1 passed
```

`ONLY='stands still' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
FAIL  a jog held while the gateway stands still ends as soon as it goes on: JogUp cleared: the gateway went on: not within 4 s (last: false)
plc: 0 of 1 passed
```

`docker restart machinehmi-test${TEST_SLOT:+-$TEST_SLOT} >/dev/null; until curl -fs $GW_URL/system/webdev/$MHD_PROJECT/admin?cmd=version >/dev/null; do sleep 1; done; ONLY='gets through' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
FAIL  a jog whose page no longer gets through to the gateway ends by itself: JogDown cleared: nothing arrives: not within 36 s (last: false)
plc: 0 of 1 passed
```

`docker restart machinehmi-test${TEST_SLOT:+-$TEST_SLOT} >/dev/null; until curl -fs $GW_URL/system/webdev/$MHD_PROJECT/admin?cmd=version >/dev/null; do sleep 1; done; ONLY='page is left' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
FAIL  jog ends when its page is left, and when it is closed: JogUp cleared: the page was left: not within 4 s (last: false)
plc: 0 of 1 passed
```

## jog-twice

Every event of one refused release reports the refusal.

Commit `26a8074`.

`ONLY='set up and changed' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    1.19.3 is set up and changed over to a PLC, and the counter counts (12.2 s)
plc: 1 of 1 passed
```

`ONLY='goes over it' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    the new version goes over it: no write to the PLC (13.8 s)
plc: 1 of 1 passed
```

`ONLY='RUN SETUP: no' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    RUN SETUP: no write to the PLC in 30 s, and the simulation is there, off (33.4 s)
plc: 1 of 1 passed
```

`ONLY='reads what was written: letting' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
ok    jog, on a tag that reads what was written: letting go clears the bit in the PLC (9.2 s)
plc: 1 of 1 passed
```

`ONLY='is not forgotten' WAIT_MS=40000 node tools/test/suite-plc.js`

```text
FAIL  a release the PLC refuses is not forgotten when the other direction is pressed: one release was reported 3 times
plc: 0 of 1 passed
```

## pieces

The parts of an answer on Setup reach the browser one after the other, in sight.

Commit `779b492`.

`ONLY='never draws' node tools/test/suite-operator.js`

```text
FAIL  Setup never draws parts of two answers, however slow the gateway: answer 1 was drawn in 9 steps: [["status -> OK","1","rgba(0, 0, 0, 0)"],["{\n \"ok\": true, then [["status -> OK","1","rgba(0, 0, 0, 0)"],
operator: 0 of 1 passed
```

## ack

The project is sound. The checks' way of acknowledging takes a greyed-out Acknowledge button for one that can be pressed.

Commit `779b492`.

`d=$(mktemp -d); cp -r tools project $d; cd $d; sed -i 's/ && await ack.isEnabled()//' tools/verify/ready.js; ONLY='acknowledge all' node tools/test/suite-operator.js`

```text
FAIL  acknowledge all, when the rows that are ticked have been acknowledged already: the jam was not acknowledged
operator: 0 of 1 passed
```

## hang

The 3D page waits for an answer without a limit.

Commit `483648c`.

`ONLY='that hangs' WAIT_MS=20000 node tools/test/suite-models.js`

```text
FAIL  3d a gateway that hangs is called stopped data within 15 s, on an open page and on a new one: data has stopped: not within 15 s (last: false)
models: 0 of 1 passed
```

## header

The title of the CAD page and the line under it are longer than the narrowest window has room for.

Commit `96d8b6b`.

`ONLY='text in the header' node tools/test/suite-nav.js`

```text
FAIL  no text in the header of any page is cut off, signed out and signed in: /cad at 1366x640, signed out: "Zone 2 · Robot Cell 2 — CAD model, yours or ours" needs 385 px and has 261; /cad at 1366x640, signed 
nav: 0 of 1 passed
```

## edge-header

The same on Edge.

Commit `96d8b6b`.

`ONLY='text in the header' node tools/test/suite-edge.js`

```text
FAIL  no text in the header of any page is cut off, signed out and signed in: /cad at 1366x640, signed out: "Zone 2 · Robot Cell 2 — CAD model, yours or ours" needs 385 px and has 261; /cad at 1366x640, signed 
edge: 0 of 1 passed
```

## stall

The limit on the 3D page's question is one timer of 8 s, which a page that stood still finds expired.

Commit `779b492`.

`ONLY='stood still' node tools/test/suite-models.js`

```text
FAIL  3d a page that stood still itself for ten seconds does not say that the data has stopped: it said: data has stopped — showing local motion
models: 0 of 1 passed
```

## views

The fence stays in front of a close camera, and the Robot camera cuts off the mast and hides part of station 1.

Commit `26a8074`.

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd dark-cool 1366x640 Pallet 1: the fence is in front of 168 of 2205 points on Station1
sd light-cool 1366x640 Pallet 1: the fence is in front of 168 of 2205 points on Station1
sd dark-cool 1366x640 Pallet 2: the fence is in front of 90 of 2205 points on Station2
sd light-cool 1366x640 Pallet 2: the fence is in front of 90 of 2205 points on Station2
sd dark-cool 1366x640 Infeed: the fence is in front of 84 of 2205 points on InfeedConveyor
sd light-cool 1366x640 Infeed: the fence is in front of 84 of 2205 points on InfeedConveyor
sd dark-cool 1366x640 Robot: the top of the mast is at 8 px, under the line of text that ends at 36
sd dark-cool 1366x640 Robot: station 1 (835,246,1155,605) is not clear of the PALLET BUILD card (1102,469,1354,628)
sd light-cool 1366x640 Robot: the top of the mast is at 8 px, under the line of text that ends at 36
sd light-cool 1366x640 Robot: station 1 (835,246,1155,605) is not clear of the PALLET BUILD card (1102,469,1354,628)
sd light-cool 1920x1080 Pallet 1: the fence is in front of 168 of 2205 points on Station1
sd dark-cool 1920x1080 Pallet 1: the fence is in front of 168 of 2205 points on Station1
sd light-cool 1920x1080 Pallet 2: the fence is in front of 90 of 2205 points on Station2
sd dark-cool 1920x1080 Pallet 2: the fence is in front of 90 of 2205 points on Station2
sd light-cool 1920x1080 Infeed: the fence is in front of 84 of 2205 points on InfeedConveyor
sd dark-cool 1920x1080 Infeed: the fence is in front of 84 of 2205 points on InfeedConveyor
sd light-cool 1920x1080 Robot: the top of the mast is at 13 px, under the line of text that ends at 36
sd light-cool 1920x1080 Robot: station 1 (1217,415,1757,1020) is not clear of the PALLET BUILD card (1656,909,1908,1068)
sd dark-cool 1920x1080 Robot: the top of the mast is at 13 px, under the line of text that ends at 36
sd dark-cool 1920x1080 Robot: station 1 (1217,415,1757,1020) is not clear of the PALLET BUILD card (1656,909,1908,1068)
cell3d-look: 20 of 425 checks failed
```

## badge

The badge of the 3D page has its dark colours in the light themes too.

Commit `779b492`.

`node tools/verify/status_colours.js --part=hud`

```text
3D light: the badge running has a contrast of 3.2, wanted 4.5
3D light: the badge stopped has a contrast of 2.7, wanted 4.5
3D light: the badge stale has a contrast of 3.2, wanted 4.5
3D light-warm: the badge running has a contrast of 2.7, wanted 4.5
3D light-warm: the badge stopped has a contrast of 2.7, wanted 4.5
3D light-cool: the badge running has a contrast of 3.4, wanted 4.5
3D light-cool: the badge stopped has a contrast of 2.4, wanted 4.5
3D light-warm: the badge stale has a contrast of 2.7, wanted 4.5
3D light-cool: the badge stale has a contrast of 3.4, wanted 4.5
hud / light / running / badge backgroundColor: #10331e, recorded #d8f0e2
hud / light / running / badge color: #1f8a4c, recorded #10502c
hud / light / running / badge borderTopColor: #1d5c35, recorded #2c7a4a
hud / light / running / badge pixel: #10331e, recorded #d8f0e2
hud / light / stopped / badge backgroundColor: #23292f, recorded #e1e6ea
hud / light / stopped / badge color: #5b6b78, recorded #3d4a54
hud / light / stopped / badge borderTopColor: #38424c, recorded #a9b4bc
hud / light / stopped / badge pixel: #23292f, recorded #e1e6ea
hud / light / stale / badge backgroundColor: #10331e, recorded #d8f0e2
hud / light / stale / badge color: #1f8a4c, recorded #10502c
hud / light / stale / badge borderTopColor: #1d5c35, recorded #2c7a4a
hud / light / stale / badge pixel: #10331e, recorded #d8f0e2
hud / light-warm / running / badge backgroundColor: #10331e, recorded #d8f0e2
hud / light-warm / running / badge color: #3f7a2f, recorded #10502c
hud / light-warm / running / badge borderTopColor: #1d5c35, recorded #2c7a4a
hud / light-warm / running / badge pixel: #10331e, recorded #d8f0e2
hud / light-warm / stopped / badge backgroundColor: #23292f, recorded #e1e6ea
hud / light-warm / stopped / badge color: #75695a, recorded #3d4a54
hud / light-warm / stopped / badge borderTopColor: #38424c, recorded #a9b4bc
hud / light-warm / stopped / badge pixel: #23292f, recorded #e1e6ea
hud / light-warm / stale / badge backgroundColor: #10331e, recorded #d8f0e2
hud / light-warm / stale / badge color: #3f7a2f, recorded #10502c
hud / light-warm / stale / badge borderTopColor: #1d5c35, recorded #2c7a4a
hud / light-warm / stale / badge pixel: #10331e, recorded #d8f0e2
hud / light-cool / running / badge backgroundColor: #10331e, recorded #d8f0e2
hud / light-cool / running / badge color: #1a8f60, recorded #10502c
hud / light-cool / running / badge borderTopColor: #1d5c35, recorded #2c7a4a
hud / light-cool / running / badge pixel: #10331e, recorded #d8f0e2
hud / light-cool / stopped / badge backgroundColor: #23292f, recorded #e1e6ea
hud / light-cool / stopped / badge color: #4f6672, recorded #3d4a54
hud / light-cool / stopped / badge borderTopColor: #38424c, recorded #a9b4bc
hud / light-cool / stopped / badge pixel: #23292f, recorded #e1e6ea
hud / light-cool / stale / badge backgroundColor: #10331e, recorded #d8f0e2
hud / light-cool / stale / badge color: #1a8f60, recorded #10502c
hud / light-cool / stale / badge borderTopColor: #1d5c35, recorded #2c7a4a
... 1 more lines like these
status-colours: 45 difference(s)
```

## download

Anybody gets the download, signed in or not, and it comes without its licence.

Commit `483648c`.

`node tools/test/suite-download.js`

```text
FAIL  signed out, the row asks for a sign-in, and a press gives no file: the gateway's log to say /\(not signed in\) from \S+ asked for \S+ \S+: refused/: not within 8 s (last: false)
FAIL  signed out, a page that says it is signed in gets no file: the refusal: not within 8 s (last: false)
FAIL  signed in, the file is this project, with its licence and notice, and it is on record: LICENSE in the file is not the repo's
FAIL  a user with no role at all may download too: LICENSE in the file is not the repo's
FAIL  the file works on another gateway: there is no file
download: 0 of 5 passed
```

## fixes

`setup.fix` does nothing.

Commit `779b492`.

`ONLY='starts a simulation' node tools/test/suite-routes.js`

```text
FAIL  setup.fix starts a simulation that was switched off, and setup.run leaves it off: tag Line/Running = true: not within 8 s (last: "Line/Running is false")
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the tags row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the tags row: the tags row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the udt row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the udt row: the udt row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the config row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the config row: the config row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the alarms row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the alarms row: the alarms row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the journal row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the journal row: the journal row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the database row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the database row: the database row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

`WAIT_MS= node gate/mend.js; ONLY='repairs the tagProvider row' node tools/test/suite-routes.js`

```text
FAIL  setup.fix repairs the tagProvider row: the tagProvider row green: not within 8 s (last: false)
routes: 0 of 1 passed
```

## signin

The header's sign-in control does nothing, and `/signin` has no page startup script.

Commit `779b492`.

`ONLY=ign node tools/test/suite-nav.js`

```text
FAIL  Sign in in the header of /: the header says "" to a stranger
FAIL  Sign in in the header of /cad: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /overview: the header says "" to a stranger
FAIL  Sign in in the header of /manual: the header says "" to a stranger
FAIL  Sign in in the header of /alarms: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  Sign in in the header of /setup: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  sign in, see who is signed in on every page, and sign out: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  /signin asks a stranger to sign in, then opens the home page: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  /signin asks nothing of somebody who is signed in to the gateway already: locator.waitFor: Timeout 30000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
nav: 0 of 9 passed
```

## account

The account popup does not know the user's role.

Commit `779b492`.

`ONLY='sign in, see' node tools/test/suite-nav.js`

```text
FAIL  sign in, see who is signed in on every page, and sign out: name and role: not within 8 s (last: false)
nav: 0 of 1 passed
```

## upgrade

The new version sets the number of layers back to its own as soon as it is imported, says nothing when a tag is missing, and RUN SETUP writes every tag again. The second command starts from the new version instead of 1.19.3.

Commit `26a8074`.

`WAIT_MS=40000 node tools/test/suite-upgrade.js`

```text
ok    1.19.3 is set up, and the user makes it their own (16.4 s)
FAIL  the new version goes over it: Config/Layers was 4, now 5
FAIL  before RUN SETUP every button that needs a new tag says that Setup must be run: locator.waitFor: Timeout 40000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('press RUN SETUP once') to be visible
FAIL  RUN SETUP adds what is missing, turns every row green and leaves the rest alone: Line/SimEnabled was false, now true
FAIL  the upgrade replaced the parts list, and copying the user's own back keeps it: 45 parts: not within 20 s (last: "the folder and the gateway have 44 parts, myPost false and 44 parts, myPost false")
FAIL  pressing it a second time changes nothing: Line/SimEnabled was false, now true
FAIL  after it the buttons work, and the line fills a pallet to the user's four layers: a station full at 48 cases: not within 40 s (last: undefined)
upgrade: 1 of 7 passed
```

`ONLY='is set up' node tools/test/suite-upgrade.js`

```text
FAIL  1.19.3 is set up, and the user makes it their own: the gateway runs 1.21.0, not the published 1.19.3
upgrade: 0 of 1 passed
```

## errors

Nothing looks wrong, but the 3D and CAD pages log one console error.

Commit `779b492`.

`ONLY='page options' node tools/test/suite-models.js`

```text
FAIL  3d page options: hud, watermark, theme, scene: 1 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d)
models: 0 of 1 passed
```

`ONLY='cad viewer: Fit' node tools/test/suite-models.js`

```text
FAIL  cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel: 1 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cadview)
models: 0 of 1 passed
```

`node tools/verify/nav_fit.js`

```text
1280  /        ok   6 tabs, 1 row(s)
1280  /cad     ok   6 tabs, 1 row(s)
1280  /overview ok   6 tabs, 1 row(s)
1280  /manual  ok   6 tabs, 1 row(s)
1280  /alarms  ok   6 tabs, 1 row(s)
1280  /setup   ok   6 tabs, 1 row(s)
1366  /        ok   6 tabs, 1 row(s)
1366  /cad     ok   6 tabs, 1 row(s)
1366  /overview ok   6 tabs, 1 row(s)
1366  /manual  ok   6 tabs, 1 row(s)
1366  /alarms  ok   6 tabs, 1 row(s)
1366  /setup   ok   6 tabs, 1 row(s)
1600  /        ok   6 tabs, 1 row(s)
1600  /cad     ok   6 tabs, 1 row(s)
1600  /overview ok   6 tabs, 1 row(s)
1600  /manual  ok   6 tabs, 1 row(s)
1600  /alarms  ok   6 tabs, 1 row(s)
1600  /setup   ok   6 tabs, 1 row(s)
1920  /        ok   6 tabs, 1 row(s)
1920  /cad     ok   6 tabs, 1 row(s)
1920  /overview ok   6 tabs, 1 row(s)
1920  /manual  ok   6 tabs, 1 row(s)
1920  /alarms  ok   6 tabs, 1 row(s)
1920  /setup   ok   6 tabs, 1 row(s)
Error: 8 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d) | console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cadv
```

`node tools/verify/md_vars_check.js`

```text
dark-theme values that differ from the literal they replaced: 0
```

`node tools/verify/contrast_sweep.js`

```text
Error: 2 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d) | console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cadv
```

`node tools/verify/scene_parity.js`

```text
Error: 1 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d)
```

`node tools/verify/scene_document_mode.js`

```text
Error: 1 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d)
```

`node tools/verify/scrollbar_sweep.js`

```text
Error: 32 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d) | console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cad
```

`node tools/verify/status_colours.js --part=hud`

```text
Error: 6 error(s) in the browser: console: broken on purpose (http://localhost:8590/system/webdev/Machine_HMI_Demo/cell3d)
```

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd light-cool 1366x640: broken on purpose
sd dark-cool 1366x640: broken on purpose
sd dark-cool 1920x1080: broken on purpose
sd light-cool 1920x1080: broken on purpose
cell3d-look: 4 of 403 checks failed
```

## racking

The racking stays when the camera goes behind it.

Commit `26a8074`.

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd light-cool 1366x640: from behind (x -7.0) the racking is in the way
sd dark-cool 1366x640: from behind (x -7.0) the racking is in the way
sd dark-cool 1920x1080: from behind (x -7.0) the racking is in the way
sd light-cool 1920x1080: from behind (x -7.0) the racking is in the way
cell3d-look: 4 of 403 checks failed
```

## scenery

No racking, fence caps, floor paint, ring name or forearm hose.

Commit `26a8074`.

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd light-cool 1366x640: no racking
sd light-cool 1366x640: no status ring in view
sd light-cool 1366x640: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd light-cool 1366x640: the arm has no hoses
sd dark-cool 1366x640: no racking
sd dark-cool 1366x640: no status ring in view
sd dark-cool 1366x640: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd dark-cool 1366x640: the arm has no hoses
sd dark-cool 1920x1080: no racking
sd dark-cool 1920x1080: no status ring in view
sd dark-cool 1920x1080: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd dark-cool 1920x1080: the arm has no hoses
sd light-cool 1920x1080: no racking
sd light-cool 1920x1080: no status ring in view
sd light-cool 1920x1080: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd light-cool 1920x1080: the arm has no hoses
cell3d-look: 17 of 403 checks failed
```

## paint

The yellow paint on the floor is a pale lemon in HD.

Commit `26a8074`.

`node tools/verify/cell3d_look.js --quality=hd`

```text
cell3d-look: 1 of 403 checks failed
```

## labels

The 3D page's labels are not moved clear of the window's edge and of each other.

Commit `26a8074`.

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd dark-cool 1366x640 Overview: labels lbl-grip and lbl-st1 overlap
sd light-cool 1366x640 Overview: labels lbl-grip and lbl-st1 overlap
cell3d-look: 2 of 403 checks failed
```

## sweeps

Secondary text nearly the colour of its panel; Manual's SETUP tab renamed; the arm does not move; `/cell3d` is gone; `?watermark=0` ignored; a stopped line writes no air pressure.

Commit `779b492`.

`node tools/verify/nav_fit.js`

```text
1280  /        ok   6 tabs, 1 row(s)
1280  /cad     ok   6 tabs, 1 row(s)
1280  /overview ok   6 tabs, 1 row(s)
1280  /manual  FAIL 6 tabs, 1 row(s)  missing: SETUP
1280  /alarms  ok   6 tabs, 1 row(s)
1280  /setup   ok   6 tabs, 1 row(s)
1366  /        ok   6 tabs, 1 row(s)
1366  /cad     ok   6 tabs, 1 row(s)
1366  /overview ok   6 tabs, 1 row(s)
1366  /manual  FAIL 6 tabs, 1 row(s)  missing: SETUP
1366  /alarms  ok   6 tabs, 1 row(s)
1366  /setup   ok   6 tabs, 1 row(s)
1600  /        ok   6 tabs, 1 row(s)
1600  /cad     ok   6 tabs, 1 row(s)
1600  /overview ok   6 tabs, 1 row(s)
1600  /manual  FAIL 6 tabs, 1 row(s)  missing: SETUP
1600  /alarms  ok   6 tabs, 1 row(s)
1600  /setup   ok   6 tabs, 1 row(s)
1920  /        ok   6 tabs, 1 row(s)
1920  /cad     ok   6 tabs, 1 row(s)
1920  /overview ok   6 tabs, 1 row(s)
1920  /manual  FAIL 6 tabs, 1 row(s)  missing: SETUP
1920  /alarms  ok   6 tabs, 1 row(s)
1920  /setup   ok   6 tabs, 1 row(s)
4 failing width/page combination(s)
```

`node tools/verify/md_vars_check.js`

```text
--md-ink-quiet      #2a3038   #2a3038   #2a3038   #2a3038   #2a3038   #2a3038    #98a5b0   <-- MOVED IN A DARK THEME
dark-theme values that differ from the literal they replaced: 1
```

`node tools/verify/contrast_sweep.js`

```text
ramp=dark  theme=session default  texts=574  below 3.0 = 46
   {"pg":"/","t":"Built from Machine/Scene’s parts","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"/","t":"CAD","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"/","t":"OVERVIEW","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"/","t":"MANUAL","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"/","t":"ALARMS","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"/","t":"SETUP","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"cad","t":"Built-in or uploaded STL / STEP ","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"cad","t":"3D CELL","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"cad","t":"OVERVIEW","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"cad","t":"MANUAL","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"cad","t":"ALARMS","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"cad","t":"SETUP","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"LINE RUNNING","ratio":1.05,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(46,52,55)"}
   {"pg":"overview","t":"3D CELL","ratio":1.14,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(33,39,42)"}
   {"pg":"overview","t":"CAD","ratio":1.14,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(33,39,42)"}
   {"pg":"overview","t":"MANUAL","ratio":1.14,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(33,39,42)"}
   {"pg":"overview","t":"ALARMS","ratio":1.14,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(33,39,42)"}
   {"pg":"overview","t":"SETUP","ratio":1.14,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(33,39,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.15,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(32,38,45)"}
   {"pg":"overview","t":"RUNNING","ratio":1.15,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(32,38,45)"}
   {"pg":"overview","t":"RUNNING","ratio":1.15,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(32,38,45)"}
   {"pg":"overview","t":"RUNNING","ratio":1.15,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(32,38,45)"}
   {"pg":"overview","t":"RUNNING","ratio":1.15,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(32,38,45)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
```

`node tools/verify/scene_document_mode.js`

```text
  FAIL joints moving: lift   (j1 0->0, lift 1.236938->1.24, j2 0->0, j3 0->0)
  FAIL joints moving: lift   (j1 0->0, lift 1.539292->1.54, j2 0->0, j3 0->0)
2 checks failed
```

`ONLY='old address' node tools/test/suite-nav.js`

```text
FAIL  the old address /cell3d still opens the 3D cell: the page to settle: not within 40 s
nav: 0 of 1 passed
```

`ONLY='page options' node tools/test/suite-models.js`

```text
FAIL  3d page options: hud, watermark, theme, scene: watermark=0 left the label on
models: 0 of 1 passed
```

`ONLY='TAKE MANUAL' WAIT_MS=20000 node tools/test/suite-operator.js`

```text
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: a line in Manual is reported as stale data
operator: 0 of 1 passed
```

## parity

The robot's column is 50 mm too high in the parts list.

Commit `779b492`.

`node tools/verify/scene_parity.js`

```text
scene route: gateway serves 45 parts from Machine/Scene  DRIFT - it differs from src/cell3d/scene.json
  hand: {"depth":2,"kind":"mesh","pos":[0,1.175,0],"rot":[0,0,0],"vis":true,"geom":"BoxGeometry:depth=0.3,depthSegments=1,height=2.35,heightSegments=1,width=0.3,widthSegments=1","mat":"MeshStandardMaterial #4d5
  FAIL 0 rollers are actually spinning - the belt is not running
PARITY: 2 of 55 nodes differ
```

## overview

The green behind the Overview's lamps is `#46d08c` in the dark themes, not `#46d07c`; the bindings are untouched.

Commit `779b492`.

`node tools/verify/status_colours.js --part=overview`

```text
overview dark: Body/Diagram/MimicPanel/Body/Mimic/CellZ3/Hz is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/CellZ4/Hz is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/Z5/F1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/Z5/F2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/SL0 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/SL1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/SL2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/MimicPanel/Body/Mimic/SL3 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark: Body/Diagram/SensorPanel/Body/Sensors/Bar/L is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/CellZ3/Hz is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/CellZ4/Hz is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/Z5/F1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/Z5/F2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/SL0 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/SL1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/SL2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/MimicPanel/Body/Mimic/SL3 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool: Body/Diagram/SensorPanel/Body/Sensors/Bar/L is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/CellZ3/Hz is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/CellZ4/Hz is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/Z5/F1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/Z5/F2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/SL0 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/SL1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/SL2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/MimicPanel/Body/Mimic/SL3 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-warm: Body/Diagram/SensorPanel/Body/Sensors/Bar/L is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool with faults: Body/Diagram/MimicPanel/Body/Mimic/SL0 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool with faults: Body/Diagram/MimicPanel/Body/Mimic/SL2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool with faults: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength1 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool with faults: Body/Diagram/SensorPanel/Body/Sensors/EyeLampLength2 is drawn #46d08c, should be #46d07c (--md-run)
overview dark-cool with faults: Body/Diagram/SensorPanel/Body/Sensors/EyeLampInPos1 is drawn #46d08c, should be #46d07c (--md-run)
... 2 more lines like these
status-colours: 49 difference(s)
```

## hud

The text of the 3D page's Fault badge is `#ff9d92`, not `#ff8d92`.

Commit `779b492`.

`node tools/verify/status_colours.js --part=hud`

```text
hud / dark-cool / fault / badge color: #ff9d92, recorded #ff8d92
hud / dark / fault / badge color: #ff9d92, recorded #ff8d92
hud / light / fault / badge color: #ff9d92, recorded #ff8d92
hud / dark-warm / fault / badge color: #ff9d92, recorded #ff8d92
hud / light-warm / fault / badge color: #ff9d92, recorded #ff8d92
hud / light-cool / fault / badge color: #ff9d92, recorded #ff8d92
status-colours: 6 difference(s)
```

## a11y

The account control in the header of Alarms cannot be reached with Tab.

Commit `779b492`.

`tools/test/a11y.sh /alarms`

```text
a11y-check: /alarms 1 finding(s)
Machine_HMI_Demo/alarms  "Alarms"  1 finding(s), 11 tab stops
1 page(s), 1 finding(s), 0 error(s)
```

## box

Boxes that scroll: the title block of the Alarms header, the three small popups, the 3D page's fault banner, a group in the Geometry drawer and the HISTORICAL tab.

Commit `779b492`.

`node tools/verify/scrollbar_sweep.js`

```text
1366x640 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x640 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1366x640 / all five faults standing [frame] y +9px div  "⚠ J3 servo following error - reset requi"
1366x640 /alarms all five faults standing y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x640 / Geometry drawer open y +118px Body/GeomPanel/GeomBody/GroupCase C.0:1:1:0:3 "CASE (MM) WIDTH DEPTH HEIGHT"
1366x640 /alarms HISTORICAL tab y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x640 /alarms HISTORICAL tab y +66px Body/Hist/Body C.0:1:1:1 "130 alarm events Last 24 hours FILTERS ("
1366x768 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x768 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1366x768 / all five faults standing [frame] y +9px div  "⚠ J3 servo following error - reset requi"
1366x768 /alarms all five faults standing y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x768 / Geometry drawer open y +118px Body/GeomPanel/GeomBody/GroupCase C.0:1:1:0:3 "CASE (MM) WIDTH DEPTH HEIGHT"
1366x768 /alarms HISTORICAL tab y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1600x900 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1600x900 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1600x900 / all five faults standing [frame] y +9px div  "⚠ J3 servo following error - reset requi"
1600x900 /alarms all five faults standing y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1600x900 / Geometry drawer open y +118px Body/GeomPanel/GeomBody/GroupCase C.0:1:1:0:3 "CASE (MM) WIDTH DEPTH HEIGHT"
1600x900 /alarms HISTORICAL tab y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1600x900 /alarms HISTORICAL tab y +66px Body/Hist/Body C.0:1:1:1 "162 alarm events Last 24 hours FILTERS ("
1920x1080 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1920x1080 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1920x1080 / all five faults standing [frame] y +9px div  "⚠ J3 servo following error - reset requi"
1920x1080 /alarms all five faults standing y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1920x1080 / Geometry drawer open y +118px Body/GeomPanel/GeomBody/GroupCase C.0:1:1:0:3 "CASE (MM) WIDTH DEPTH HEIGHT"
1920x1080 /alarms HISTORICAL tab y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1920x1080 /alarms HISTORICAL tab y +66px Body/Hist/Body C.0:1:1:1 "178 alarm events Last 24 hours FILTERS ("
scrollbar-sweep: 27 stray scroll bar(s)
```

`ONLY='cannot be' node tools/test/suite-operator.js`

```text
FAIL  a press that cannot be carried out says so, and why: the popup does not fit: flex-container responsive-container ia_container--primary view 418x116 in 418x60
operator: 0 of 1 passed
```

`ONLY='sign in, see' node tools/test/suite-nav.js`

```text
FAIL  sign in, see who is signed in on every page, and sign out: the popup does not fit: flex-container responsive-container ia_container--primary view 278x152 in 278x60
nav: 0 of 1 passed
```

## setup

The opening page does not mention Setup, and Setup neither configures nor writes the journal name.

Commit `779b492`.

`WAIT_MS=20000 node tools/test/suite-setup.js`

```text
FAIL  the opening page is the 3D cell, and says to run Setup: NOT SET UP YET: not within 20 s (last: false)
ok    before RUN SETUP nothing says that it worked (2.4 s)
FAIL  one press of RUN SETUP and every row is green: the panel to say /^setup -> OK/: not within 20 s (last: "it says \"setup -> FAILED: Alarm journal\"")
setup: 1 of 3 passed
```

## edge

The Edge build: the database row says "not set up", and a STEP file is stored one byte short.

Commit `779b492`.

`ONLY='this is Edge' node tools/test/suite-edge.js`

```text
FAIL  this is Edge, with no database and its own journal: database: not set up module, so no database connection is possible here. The alarm journal below uses Edge's own local profile instead.
edge: 0 of 1 passed
```

`ONLY='STEP file' node tools/test/suite-edge.js`

```text
FAIL  a STEP file uploaded from the page is read, shown by part and stored unchanged: the stored STEP file is not the one uploaded
edge: 0 of 1 passed
```

## edge-restart

The Edge build: uploads go into a folder named for the time the gateway started.

Commit `779b492`.

`ONLY='STEP file' node tools/test/suite-edge.js`

```text
ok    a STEP file uploaded from the page is read, shown by part and stored unchanged (7.3 s)
edge: 1 of 1 passed
```

`ONLY='after a restart' WAIT_MS=120000 node tools/test/suite-edge.js`

```text
FAIL  it is still there after a restart of the gateway: the stored STEP file is not the one uploaded
edge: 0 of 1 passed
```

## edge-project

The Edge build: uploads go into the project's own folder.

Commit `779b492`.

`ONLY='STEP file' node tools/test/suite-edge.js`

```text
ok    a STEP file uploaded from the page is read, shown by part and stored unchanged (6.1 s)
edge: 1 of 1 passed
```

`ONLY=backup node tools/test/suite-edge.js`

```text
FAIL  a gateway backup does not carry it: the backup carries uploads now: docs/EDGE.md and docs/CAD-VIEWER.md say it does not
edge: 0 of 1 passed
```

`ONLY='project folder' node tools/test/suite-edge.js`

```text
FAIL  it is still there after the project folder is replaced, as an upgrade does: the stored STEP file is not the one uploaded
edge: 0 of 1 passed
```

## Tests never seen to fail

None.
