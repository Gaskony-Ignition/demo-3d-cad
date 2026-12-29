# Breaks

Commit `2dff14f`, and the batches whose tests changed later (page, scenery, upgrade, Edge) on `9de4a23`. Each test was run against that commit broken on purpose, and has to fail.
`gate/break.py` holds the breaks, `gate/break.sh` runs one and `gate/break-all.sh` runs them all; `$WAIT_MS` cuts
the waits short, so a failure takes seconds. Output is as printed, cut to 210 characters.

A test that says `ok` in a batch looks at something that batch does not break; the list at the end
names any test that never failed.

## controls

Every button, link, menu and bound field in every view does nothing.

`node tools/test/suite-nav.js`

```text
FAIL  nav bar on /: every tab, by click and by key: the page /cad: not within 8 s (last: false)
FAIL  nav bar on /cad: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /overview: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /manual: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /alarms: every tab, by click and by key: the page /: not within 8 s (last: false)
FAIL  nav bar on /setup: every tab, by click and by key: the page /: not within 8 s (last: false)
ok    the old address /cell3d still opens the 3D cell (4.5 s)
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
ok    /signin asks a stranger to sign in, then opens the home page (4.2 s)
ok    /signin asks nothing of somebody who is signed in to the gateway already (3.5 s)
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
FAIL  MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  an open guard cancels a move, and closing it does not restart one: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  gripper: cups and vacuum: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  MOTORS OFF inhibits motion, MOTORS ON gives it back: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  RESET AXIS clears an axis fault, and motion comes back in Manual: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  EJECT PALLET 1 and 2, stopped and running: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
ok    every fault shows and clears with the line stopped (12.1 s)
ok    every fault shows and clears with the line in Manual (12.2 s)
ok    every fault shows and clears with the motors off (12.2 s)
ok    every fault shows and clears with the simulation off (12.1 s)
FAIL  a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back: Body/Mid/Service/Body/R2/TakeManual to be enabled: not within 8 s (last: false)
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: a set on its way to layer 3: not within 8 s (last: false)
FAIL  acknowledge and shelve on the status table, history in the journal: Carton Jam ticked and Acknowledge pressed: not within 8 s (last: "locator.click: Timeout 1500ms exceeded.\nCall log:\n\u001b[2m  - waiti
FAIL  CHECK, STATUS and RUN SETUP reply on the page: status -> OK: not within 8 s (last: false)
FAIL  RUN SETUP puts back what is missing: every row green: not within 8 s (last: false)
FAIL  RESET DEMO clears faults, stops and simulated alarms: tag Faults/ConveyorJam = false: not within 8 s (last: "Faults/ConveyorJam is true")
FAIL  simulation speed, on and off: tag Line/SimSpeed = 5: not within 8 s (last: "Line/SimSpeed is 1")
FAIL  each fault: INJECT raises its alarm, CLEAR clears it: tag Faults/WrapperFilmFeed = true: not within 8 s (last: "Faults/WrapperFilmFeed is false")
FAIL  REBUILD TAGS warns first, then puts every tag back to the default: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-rebuildTags') to be visible
FAIL  a press that cannot be carried out says so, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-notDone') to be visible
FAIL  CLEAR ALL FAULTS: tag Faults/WrapperFilmFeed = false: not within 8 s (last: "Faults/WrapperFilmFeed is true")
operator: 4 of 27 passed
```

`node tools/test/suite-models.js`

```text
ok    3d cameras: all six buttons, and ?camera= opens on each (39.8 s)
ok    3d mouse: drag turns, shift-drag pans, wheel zooms; each lets go of the preset (7.5 s)
ok    3d touch: a pinch zooms (3.1 s)
ok    3d page options: hud, watermark, theme, scene (1.3 s)
FAIL  3d HD button switches the page to HD and back: HD: not within 8 s (last: false)
FAIL  3d Geometry drawer: opens, all fifteen fields write their tag, closes: the drawer open: not within 8 s (last: false)
FAIL  3d Geometry presets: locator.click: Timeout 8000ms exceeded.
  - waiting for locator('[data-component-path="C.0:1:1:0:2:1"]')
  - attempting click action
ok    3d a parts list changed on the gateway rebuilds an open page (3.1 s)
ok    3d the page says what is wrong: fault, stale data, no gateway (4.9 s)
ok    cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel (1.4 s)
ok    cad viewer: a part picks and filters its alarms, a row frames its part (1.6 s)
FAIL  cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadModels') to be visible
FAIL  cad upload: what is refused, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadModels') to be visible
FAIL  cad delete: two presses, and the page falls back to the built-in model: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadModels') to be visible
FAIL  cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-cadSim') to be visible
models: 8 of 15 passed
```

## inner

Only the controls reached through another one do nothing (Manual after TAKE MANUAL, the CAD popups, the Geometry fields).

`node tools/test/suite-operator.js`

```text
ok    STOP LINE and START LINE (4.9 s)
ok    START LINE takes the line back from Manual (3.6 s)
ok    zone STOP and START, all eight (14.9 s)
FAIL  access: operator is read-only, maintenance is live, own role: Banner/V to say OPERATOR (simulated): not within 8 s (last: "it says \"MAINTENANCE (simulated) - jog, gripper and service routines are live\""
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: tag Line/Mode = Auto: not within 8 s (last: "Line/Mode is Manual")
FAIL  jog: held it moves, let go it stops, both ways: tag Robot/JogDown = true: not within 8 s (last: "Robot/JogDown is false")
FAIL  MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION: Body/Mid/Lift/Body/Vals/JogInd/V to say MOVING: not within 8 s (last: "it says \"STOPPED\"")
FAIL  an open guard cancels a move, and closing it does not restart one: tag Operator/SeekLift = true: not within 8 s (last: "Operator/SeekLift is false")
FAIL  gripper: cups and vacuum: tag Robot/GripperClosed = true: not within 8 s (last: "Robot/GripperClosed is false")
FAIL  MOTORS OFF inhibits motion, MOTORS ON gives it back: tag Robot/MotorsOn = false: not within 8 s (last: "Robot/MotorsOn is true")
FAIL  RESET AXIS clears an axis fault, and motion comes back in Manual: tag Faults/RobotAxisFault = false: not within 8 s (last: "Faults/RobotAxisFault is true")
FAIL  EJECT PALLET 1 and 2, stopped and running: tag Pallet/Station1/CasesPlaced = 0: not within 8 s (last: "Pallet/Station1/CasesPlaced is 48")
ok    every fault shows and clears with the line stopped (12.1 s)
ok    every fault shows and clears with the line in Manual (12.2 s)
ok    every fault shows and clears with the motors off (12.2 s)
ok    every fault shows and clears with the simulation off (12.1 s)
FAIL  a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back: the lift to move: not within 8 s (last: false)
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: Lower, next time round if this one is past: not within 8 s (last: false)
FAIL  acknowledge and shelve on the status table, history in the journal: the event in the journal: not within 8 s (last: false)
ok    CHECK, STATUS and RUN SETUP reply on the page (5.9 s)
ok    RUN SETUP puts back what is missing (7.0 s)
ok    RESET DEMO clears faults, stops and simulated alarms (6.5 s)
ok    simulation speed, on and off (12.2 s)
ok    each fault: INJECT raises its alarm, CLEAR clears it (11.6 s)
ok    REBUILD TAGS warns first, then puts every tag back to the default (5.0 s)
ok    a press that cannot be carried out says so, and why (3.8 s)
ok    CLEAR ALL FAULTS (6.9 s)
operator: 15 of 27 passed
```

`ONLY=cad node tools/test/suite-models.js`

```text
ok    cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel (2.0 s)
ok    cad viewer: a part picks and filters its alarms, a row frames its part (1.6 s)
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

`node tools/test/suite-models.js`

```text
FAIL  3d cameras: all six buttons, and ?camera= opens on each: ?camera=robot opens at 3.46,3.57,-2.12, the button goes to 6.59,6.87,-2.04
FAIL  3d mouse: drag turns, shift-drag pans, wheel zooms; each lets go of the preset: drag to move the camera: not within 8 s (last: false)
FAIL  3d touch: a pinch zooms: the pinch to zoom: not within 8 s (last: false)
FAIL  3d page options: hud, watermark, theme, scene: watermark=0 left the label on
FAIL  3d HD button switches the page to HD and back: HD: not within 8 s (last: false)
FAIL  3d Geometry drawer: opens, all fifteen fields write their tag, closes: the cell rebuilt: not within 8 s (last: false)
FAIL  3d Geometry presets: the page on the new pattern: not within 8 s (last: false)
ok    3d a parts list changed on the gateway rebuilds an open page (2.6 s)
FAIL  3d the page says what is wrong: fault, stale data, no gateway: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#faultbanner.show') to be visible
FAIL  cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel: the turntable to turn: not within 8 s (last: false)
FAIL  cad viewer: a part picks and filters its alarms, a row frames its part: the forearm selected and its alarm alone: not within 8 s (last: false)
FAIL  cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte: the part names stored: not within 8 s (last: false)
ok    cad upload: what is refused, and why (2.5 s)
ok    cad delete: two presses, and the page falls back to the built-in model (3.2 s)
ok    cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all (12.0 s)
models: 4 of 15 passed
```

`ONLY='open guard' node tools/test/suite-operator.js`

```text
FAIL  an open guard cancels a move, and closing it does not restart one: tag Operator/SeekLift = false: not within 8 s (last: "Operator/SeekLift is true")
operator: 0 of 1 passed
```

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd dark-cool 1366x640 Overview: label lbl-grip is 9 px
sd dark-cool 1366x640 Overview: label lbl-st1 is 9 px
sd dark-cool 1366x640 Overview: label lbl-st2 is 9 px
sd dark-cool 1366x640 Overview: label lbl-conv is 9 px
sd light-cool 1366x640 Overview: label lbl-grip is 9 px
sd light-cool 1366x640 Overview: label lbl-st1 is 9 px
sd light-cool 1366x640 Overview: label lbl-st2 is 9 px
sd light-cool 1366x640 Overview: label lbl-conv is 9 px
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
sd dark-cool 1366x640: from behind (x 6.4) the racking is in the way
sd light-cool 1366x640: from behind (x 6.4) the racking is in the way
sd dark-cool 1920x1080 Overview: label lbl-grip is 9 px
sd dark-cool 1920x1080 Overview: label lbl-st1 is 9 px
sd dark-cool 1920x1080 Overview: label lbl-st2 is 9 px
sd dark-cool 1920x1080 Overview: label lbl-conv is 9 px
sd light-cool 1920x1080 Overview: label lbl-grip is 9 px
sd light-cool 1920x1080 Overview: label lbl-st1 is 9 px
sd light-cool 1920x1080 Overview: label lbl-st2 is 9 px
sd light-cool 1920x1080 Overview: label lbl-conv is 9 px
sd dark-cool 1920x1080 Robot: label lbl-grip is 9 px
sd dark-cool 1920x1080 Robot: label lbl-st1 is 9 px
sd dark-cool 1920x1080 Robot: label lbl-st2 is 9 px
sd dark-cool 1920x1080 Robot: label lbl-conv is 9 px
sd dark-cool 1920x1080: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd light-cool 1920x1080 Robot: label lbl-grip is 9 px
sd light-cool 1920x1080 Robot: label lbl-st1 is 9 px
sd light-cool 1920x1080 Robot: label lbl-st2 is 9 px
sd light-cool 1920x1080 Robot: label lbl-conv is 9 px
sd light-cool 1920x1080: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd dark-cool 1920x1080: from behind (x 6.4) the racking is in the way
sd light-cool 1920x1080: from behind (x 6.4) the racking is in the way
cell3d-look: 40 of 384 checks failed
```

`node tools/verify/status_colours.js --part=hd`

```text
3D hd: the running ring should be drawn #46d07c; 0 pixels are
3D hd: the stopped ring should be drawn #8b98a3; 0 pixels are
3D hd: the fault ring should be drawn #f0565e; 0 pixels are
status-colours: 3 difference(s)
```

`node tools/verify/status_colours.js --part=scene`

```text
3D sd: the running ring should be drawn #46d07c; 0 pixels are
3D sd: the stopped ring should be drawn #8b98a3; 0 pixels are
3D sd: the fault ring should be drawn #f0565e; 0 pixels are
status-colours: 3 difference(s)
```

## library

The simulator ignores a stopped line and Manual; faults, guards, jog and geometry are not written; writes over HTTP answer 200; served files are altered; refusals are skipped.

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
ok    setup.fix repairs the tagProvider row (9.6 s)
ok    setup.fix repairs the tags row (6.0 s)
ok    setup.fix repairs the udt row (5.9 s)
ok    setup.fix repairs the config row (5.9 s)
ok    setup.fix repairs the alarms row (5.9 s)
ok    setup.fix repairs the database row (7.4 s)
ok    setup.fix repairs the journal row (5.9 s)
ok    setup.fix starts a simulation that was switched off, and setup.run leaves it off (1.7 s)
ok    setup keeps at a write the gateway refuses, and says so if it stays refused (10.2 s)
ok    signed out, no route names an alarm of another tag provider (1.6 s)
routes: 10 of 19 passed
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

`node tools/test/suite-operator.js`

```text
ok    STOP LINE and START LINE (4.7 s)
ok    START LINE takes the line back from Manual (3.6 s)
ok    zone STOP and START, all eight (13.8 s)
ok    access: operator is read-only, maintenance is live, own role (2.3 s)
ok    TAKE MANUAL stops the pattern and BACK TO AUTO resumes it (13.4 s)
ok    jog: held it moves, let go it stops, both ways (11.3 s)
ok    MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION (21.1 s)
ok    an open guard cancels a move, and closing it does not restart one (8.6 s)
ok    gripper: cups and vacuum (8.0 s)
ok    MOTORS OFF inhibits motion, MOTORS ON gives it back (6.6 s)
ok    RESET AXIS clears an axis fault, and motion comes back in Manual (6.1 s)
FAIL  EJECT PALLET 1 and 2, stopped and running: a first pick placed: not within 8 s (last: false)
FAIL  every fault shows and clears with the line stopped: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
FAIL  every fault shows and clears with the line in Manual: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
FAIL  every fault shows and clears with the motors off: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
FAIL  every fault shows and clears with the simulation off: WrapperFilmFeed, raised before: shown: not within 8 s (last: "Zones/Z5/State is Idle")
ok    a wrapper fault cleared in Manual gives jog, HOME, SERVICE and gripper back (2.6 s)
FAIL  EJECT PALLET in the middle of a place: the cases go down to the empty pallet: a set on its way to layer 3: not within 8 s (last: false)
ok    acknowledge and shelve on the status table, history in the journal (5.4 s)
ok    CHECK, STATUS and RUN SETUP reply on the page (5.8 s)
ok    RUN SETUP puts back what is missing (7.2 s)
ok    RESET DEMO clears faults, stops and simulated alarms (6.4 s)
ok    simulation speed, on and off (12.2 s)
ok    each fault: INJECT raises its alarm, CLEAR clears it (11.6 s)
FAIL  REBUILD TAGS warns first, then puts every tag back to the default: Reply to say every value is back to its default: not within 8 s (last: "it says \"\"")
FAIL  a press that cannot be carried out says so, and why: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('#popup-notDone') to be visible
ok    CLEAR ALL FAULTS (6.8 s)
operator: 19 of 27 passed
```

`ONLY='EJECT PALLET' WAIT_MS=90000 node tools/test/suite-operator.js`

```text
ok    EJECT PALLET 1 and 2, stopped and running (16.4 s)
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

## refused

Setup does not look at the answer to its write of the journal's name, as in 1.19.3 and 1.20.0.

`ONLY='keeps at a write' node tools/test/suite-routes.js`

```text
FAIL  setup keeps at a write the gateway refuses, and says so if it stays refused: RUN SETUP said nothing about it: []
routes: 0 of 1 passed
```

## fixes

`setup.fix` does nothing.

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

`ONLY=ign node tools/test/suite-nav.js`

```text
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
FAIL  /signin asks a stranger to sign in, then opens the home page: locator.waitFor: Timeout 8000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
FAIL  /signin asks nothing of somebody who is signed in to the gateway already: locator.waitFor: Timeout 30000ms exceeded.
  - waiting for locator('input[name=username]') to be visible
nav: 0 of 9 passed
```

## account

The account popup does not know the user's role.

`ONLY='sign in, see' node tools/test/suite-nav.js`

```text
FAIL  sign in, see who is signed in on every page, and sign out: name and role: not within 8 s (last: false)
nav: 0 of 1 passed
```

## upgrade

The new version calls itself another version, says nothing when a tag is missing, and RUN SETUP writes every tag again. The second command starts from that version instead of 1.19.3.

`WAIT_MS=40000 node tools/test/suite-upgrade.js`

```text
ok    1.19.3 is set up, and the user makes it their own (7.2 s)
FAIL  the new version goes over it: version 1.20.1: not within 40 s (last: "0.1.20.1")
FAIL  before RUN SETUP every button that needs a new tag says that Setup must be run: locator.waitFor: Timeout 40000ms exceeded.
  - waiting for locator('#popup-notDone').getByText('press RUN SETUP once') to be visible
FAIL  RUN SETUP adds what is missing, turns every row green and leaves the rest alone: Config/Layers was 4, now 5
FAIL  pressing it a second time changes nothing: Config/Layers was 4, now 5
FAIL  after it the buttons work, and the line fills a pallet to the user's four layers: a station full at 48 cases: not within 40 s (last: undefined)
upgrade: 1 of 6 passed
```

`ONLY='is set up' node tools/test/suite-upgrade.js`

```text
FAIL  1.19.3 is set up, and the user makes it their own: the gateway runs 0.1.20.1, not the published 1.19.3
upgrade: 0 of 1 passed
```

## errors

Nothing looks wrong, but the 3D and CAD pages log one console error.

`ONLY='page options' node tools/test/suite-models.js`

```text
FAIL  3d page options: hud, watermark, theme, scene: 1 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d)
models: 0 of 1 passed
```

`ONLY='cad viewer: Fit' node tools/test/suite-models.js`

```text
FAIL  cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel: 1 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cadview)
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
Error: 8 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d) | console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cadv
```

`node tools/verify/md_vars_check.js`

```text
dark-theme values that differ from the literal they replaced: 0
```

`node tools/verify/contrast_sweep.js`

```text
Error: 2 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d) | console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cadv
```

`node tools/verify/scene_parity.js`

```text
Error: 1 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d)
```

`node tools/verify/scene_document_mode.js`

```text
Error: 1 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d)
```

`node tools/verify/scrollbar_sweep.js`

```text
Error: 20 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d) | console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cad
```

`node tools/verify/status_colours.js --part=hud`

```text
Error: 6 error(s) in the browser: console: broken on purpose (http://localhost:8588/system/webdev/Machine_HMI_Demo/cell3d)
```

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd light-cool 1366x640: broken on purpose
sd dark-cool 1366x640: broken on purpose
sd light-cool 1920x1080: broken on purpose
sd dark-cool 1920x1080: broken on purpose
cell3d-look: 4 of 384 checks failed
```

## racking

The racking stays when the camera goes behind it.

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd dark-cool 1366x640: from behind (x -7.0) the racking is in the way
sd light-cool 1366x640: from behind (x -7.0) the racking is in the way
sd dark-cool 1920x1080: from behind (x -7.0) the racking is in the way
sd light-cool 1920x1080: from behind (x -7.0) the racking is in the way
cell3d-look: 4 of 384 checks failed
```

## scenery

No racking, fence caps, floor paint, ring name or forearm hose.

`node tools/verify/cell3d_look.js --quality=sd`

```text
sd dark-cool 1366x640: no racking
sd dark-cool 1366x640: no status ring in view
sd dark-cool 1366x640: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd dark-cool 1366x640: the arm has no hoses
sd light-cool 1366x640: no racking
sd light-cool 1366x640: no status ring in view
sd light-cool 1366x640: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd light-cool 1366x640: the arm has no hoses
sd dark-cool 1920x1080: no racking
sd dark-cool 1920x1080: no status ring in view
sd dark-cool 1920x1080: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd dark-cool 1920x1080: the arm has no hoses
sd light-cool 1920x1080: no racking
sd light-cool 1920x1080: no status ring in view
sd light-cool 1920x1080: 0 yellow parts (fence caps and floor paint), wanted 8 or more
sd light-cool 1920x1080: the arm has no hoses
cell3d-look: 16 of 384 checks failed
```

## sweeps

Secondary text nearly the colour of its panel; Manual's SETUP tab renamed; the arm does not move; `/cell3d` is gone; `?watermark=0` ignored; a stopped line writes no air pressure.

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
ramp=dark  theme=session default  texts=414  below 3.0 = 45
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
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"RUNNING","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"overview","t":"Palletiser / Safety / E-Stop Cir","ratio":1.19,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(29,35,42)"}
   {"pg":"manual","t":"3D CELL","ratio":1.14,"big":false,"exempt":false,"fg":"rgb(42,48,56)","bg":"rgb(33,39,42)"}
```

`node tools/verify/scene_document_mode.js`

```text
  FAIL joints moving: lift   (j1 0->0, lift 1.238056->1.24, j2 0->0, j3 0->0)
  FAIL joints moving: lift   (j1 0->0, lift 1.538552->1.54, j2 0->0, j3 0->0)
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

`node tools/verify/scene_parity.js`

```text
scene route: gateway serves 45 parts from Machine/Scene  DRIFT - it differs from src/cell3d/scene.json
  hand: {"depth":2,"kind":"mesh","pos":[0,1.175,0],"rot":[0,0,0],"vis":true,"geom":"BoxGeometry:depth=0.3,depthSegments=1,height=2.35,heightSegments=1,width=0.3,widthSegments=1","mat":"MeshStandardMaterial #4d5
  FAIL 0 rollers are actually spinning - the belt is not running
PARITY: 2 of 55 nodes differ
```

## overview

The green behind the Overview's lamps is `#46d08c` in the dark themes, not `#46d07c`; the bindings are untouched.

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

`tools/test/a11y.sh /alarms`

```text
a11y-check: /alarms 1 finding(s)
Machine_HMI_Demo/alarms  "Alarms"  1 finding(s), 11 tab stops
1 page(s), 1 finding(s), 0 error(s)
```

## box

The title block of the Alarms header, and the three small popups, are boxes that scroll.

`node tools/verify/scrollbar_sweep.js`

```text
1366x640 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x640 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1366x768 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1366x768 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1600x900 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1600x900 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
1920x1080 /alarms y +32px TopBar/Titles C.0:0:0 "Alarms — this machine This machine only "
1920x1080 /setup popup:rebuildTags y +176px ia.container.flex PrebuildTags.0 "This writes every tag of the demo again,"
scrollbar-sweep: 8 stray scroll bar(s)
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

`WAIT_MS=20000 node tools/test/suite-setup.js`

```text
FAIL  the opening page is the 3D cell, and says to run Setup: NOT SET UP YET: not within 20 s (last: false)
FAIL  one press of RUN SETUP and every row is green: every row green: not within 20 s (last: "Line/JournalName reads '', not 'MachineDemo' - the Alarms screen binds its journal table to it")
setup: 0 of 2 passed
```

## edge

The Edge build: the database row says "not set up", and a STEP file is stored one byte short.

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

`ONLY='STEP file' node tools/test/suite-edge.js`

```text
ok    a STEP file uploaded from the page is read, shown by part and stored unchanged (4.9 s)
edge: 1 of 1 passed
```

`ONLY='after a restart' WAIT_MS=120000 node tools/test/suite-edge.js`

```text
FAIL  it is still there after a restart of the gateway: the stored STEP file is not the one uploaded
edge: 0 of 1 passed
```

## edge-project

The Edge build: uploads go into the project's own folder.

`ONLY='STEP file' node tools/test/suite-edge.js`

```text
ok    a STEP file uploaded from the page is read, shown by part and stored unchanged (5.2 s)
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
