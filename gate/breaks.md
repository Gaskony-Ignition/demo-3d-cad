# Breaks

Each test was run against the demo broken on purpose, and has to fail. `gate/break.py` holds the
breaks and `gate/break.sh` runs them, on a gateway set up beforehand; `$WAIT_MS` cuts the waits short,
so a failure takes seconds. Output is as printed, cut to 210 characters.

A test that says `ok` in a batch looks at something that batch does not break; the list at the end
names the batch in which each one failed.

## page

3D page: cameras, drag, pinch, HD, fault banner and geometry rebuild do nothing, the arm is 300 mm high again, labels are 9 px, the ring goes through the tone curve. CAD page: Turntable, part filter and part names do nothing. An open guard no longer cancels a lift move.

`node tools/test/suite-models.js`

```text
FAIL  3d cameras: all six buttons, and ?camera= opens on each: ?camera=robot opens at 3.46,3.57,-2.12, the button goes to 6.59,6.87,-2.04
FAIL  3d mouse: drag turns, shift-drag pans, wheel zooms; each lets go of the preset: drag to move the camera: not within 8 s (last: false)
FAIL  3d touch: a pinch zooms: the pinch to zoom: not within 8 s (last: false)
ok    3d page options: hud, watermark, theme, scene (1.1 s)
FAIL  3d HD button switches the page to HD and back: HD: not within 8 s (last: false)
FAIL  3d Geometry drawer: opens, all fifteen fields write their tag, closes: the cell rebuilt: not within 8 s (last: false)
FAIL  3d Geometry presets: the page on the new pattern: not within 8 s (last: false)
FAIL  3d the page says what is wrong: fault, stale data, no gateway: locator.waitFor: Timeout 8000ms exceeded.
FAIL  cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel: the turntable to turn: not within 8 s (last: false)
FAIL  cad viewer: a part picks and filters its alarms, a row frames its part: the forearm selected and its alarm alone: not within 8 s (last: false)
FAIL  cad upload: STL, zip of STLs and STEP, each shown with its parts and kept byte for byte: the part names stored: not within 8 s (last: false)
ok    cad upload: what is refused, and why (2.5 s)
ok    cad delete: two presses, and the page falls back to the built-in model (3.1 s)
ok    cad simulate: raise on four parts, a fifth is refused, acknowledge and clear each, then all (14.4 s)
models: 4 of 14 passed
```

`ONLY="open guard" node tools/test/suite-operator.js`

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
sd light-cool 1920x1080 Overview: label lbl-grip is 9 px
sd light-cool 1920x1080 Overview: label lbl-st1 is 9 px
sd light-cool 1920x1080 Overview: label lbl-st2 is 9 px
sd light-cool 1920x1080 Overview: label lbl-conv is 9 px
sd light-cool 1920x1080 Robot: label lbl-grip is 9 px
sd light-cool 1920x1080 Robot: label lbl-st1 is 9 px
sd light-cool 1920x1080 Robot: label lbl-st2 is 9 px
sd light-cool 1920x1080 Robot: label lbl-conv is 9 px
sd light-cool 1920x1080: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd dark-cool 1920x1080 Overview: label lbl-grip is 9 px
sd dark-cool 1920x1080 Overview: label lbl-st1 is 9 px
sd dark-cool 1920x1080 Overview: label lbl-st2 is 9 px
sd dark-cool 1920x1080 Overview: label lbl-conv is 9 px
sd dark-cool 1920x1080 Robot: label lbl-grip is 9 px
sd dark-cool 1920x1080 Robot: label lbl-st1 is 9 px
sd dark-cool 1920x1080 Robot: label lbl-st2 is 9 px
sd dark-cool 1920x1080 Robot: label lbl-conv is 9 px
sd dark-cool 1920x1080: the wrist is drawn at 1.455 m, the simulator has it at 1.155
sd light-cool 1920x1080: from behind (x 6.4) the racking is in the way
sd dark-cool 1920x1080: from behind (x 6.4) the racking is in the way
cell3d-look: 40 of 384 checks failed
```

`node tools/verify/status_colours.js --part=hd`

```text
3D hd: a clear beam should be drawn #46d07c; 0 pixels are
3D hd: a blocked beam should be drawn #f0565e; 0 pixels are
3D hd: the running ring should be drawn #46d07c; 0 pixels are
3D hd: the stopped ring should be drawn #8b98a3; 1 pixels are
3D hd: the fault ring should be drawn #f0565e; 0 pixels are
status-colours: 5 difference(s)
```

`node tools/verify/status_colours.js --part=scene`

```text
3D sd: a clear beam should be drawn #46d07c; 0 pixels are
3D sd: a blocked beam should be drawn #f0565e; 0 pixels are
3D sd: the running ring should be drawn #46d07c; 0 pixels are
3D sd: the stopped ring should be drawn #8b98a3; 1 pixels are
3D sd: the fault ring should be drawn #f0565e; 0 pixels are
status-colours: 5 difference(s)
```

## inner

Only the controls reached through another one do nothing (Manual after TAKE MANUAL, the CAD popups, the Geometry fields).

`node tools/test/suite-operator.js`

```text
ok    STOP LINE and START LINE (4.7 s)
ok    START LINE takes the line back from Manual (3.5 s)
ok    zone STOP and START, all eight (13.8 s)
FAIL  access: operator is read-only, maintenance is live, own role: Banner/V to say OPERATOR (simulated): not within 8 s (last: "it says \"MAINTENANCE (simulated) - jog, gripper and service routines are live\""
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: tag Line/Mode = Auto: not within 8 s (last: "Line/Mode is Manual")
FAIL  jog: held it moves, let go it stops, both ways: tag Robot/JogDown = true: not within 8 s (last: "Robot/JogDown is false")
FAIL  MOVE TO SERVICE POS, MOVE TO HOME and STOP MOTION: Body/Mid/Lift/Body/Vals/JogInd/V to say MOVING: not within 8 s (last: "it says \"STOPPED\"")
FAIL  an open guard cancels a move, and closing it does not restart one: tag Operator/SeekLift = true: not within 8 s (last: "Operator/SeekLift is false")
FAIL  gripper: cups and vacuum: tag Robot/GripperClosed = true: not within 8 s (last: "Robot/GripperClosed is false")
FAIL  MOTORS OFF inhibits motion, MOTORS ON gives it back: tag Robot/MotorsOn = false: not within 8 s (last: "Robot/MotorsOn is true")
FAIL  RESET AXIS clears an axis fault, and motion comes back in Manual: tag Faults/RobotAxisFault = false: not within 8 s (last: "Faults/RobotAxisFault is true")
FAIL  EJECT PALLET 1 and 2, stopped and running: tag Pallet/Station1/CasesPlaced = 0: not within 8 s (last: "Pallet/Station1/CasesPlaced is 22")
ok    acknowledge and shelve on the status table, history in the journal (5.2 s)
ok    CHECK, STATUS and RUN SETUP reply on the page (5.8 s)
ok    RUN SETUP puts back what is missing (7.0 s)
ok    RESET DEMO clears faults, stops and simulated alarms (6.8 s)
ok    simulation speed, on and off (7.5 s)
ok    each fault: INJECT raises its alarm, CLEAR clears it (11.7 s)
ok    CLEAR ALL FAULTS (7.1 s)
operator: 10 of 19 passed
```

`ONLY=cad node tools/test/suite-models.js`

```text
ok    cad viewer: Fit, Wireframe, Turntable, drag, right-drag, wheel (1.9 s)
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
FAIL  setup.fix repairs each row by itself: every row green: not within 8 s (last: false)
routes: 0 of 10 passed
```

`ONLY="STOP LINE" node tools/test/suite-operator.js`

```text
FAIL  STOP LINE and START LINE: tag Line/Running = false: not within 8 s (last: "Line/Running is true")
operator: 0 of 1 passed
```

`ONLY="TAKE MANUAL" node tools/test/suite-operator.js`

```text
FAIL  TAKE MANUAL stops the pattern and BACK TO AUTO resumes it: tag Line/Running = false: not within 8 s (last: "Line/Running is true")
operator: 0 of 1 passed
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
cell3d-look: page.evaluate: TypeError: Cannot read properties of undefined (reading 'updateWorldMatrix')
```

## sweeps

Secondary text nearly the colour of its panel; Manual's SETUP tab renamed; a 9 px box round the Overview chips; the arm does not move; `/cell3d` is gone; `?watermark=0` ignored; a stopped line writes nothing.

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
```

## Found by a real defect, before it was fixed

These failed on the page as first ported, so nothing had to be broken:

```text
sd dark-cool 1366x640 Robot: label lbl-grip runs off the window
sd light-cool 1920x1080 Robot: label lbl-conv runs off the window
sd dark-cool 1366x640 Overview: labels lbl-grip and lbl-st1 overlap
FAIL  RESET AXIS clears an axis fault, and motion comes back in Manual: Footer/R to say Robot fault: not within 20 s (last: "it says \"Robot motors are off - press MOTORS ON\"")
FAIL  admin refuses every write, by every verb, and leaves the tag alone: PUT: 200, wanted 405
```

The breaks also showed four tests that passed when they should not have. `api.setGeometry`, `cad takes part
names` and `3d page options` were made stronger, and the breaks above are of the stronger ones. The fourth had
no test at all: a stopped line was reported as dead data. It is fixed, and tested in "TAKE MANUAL".

## Tests never seen to fail

- 3d page options: hud, watermark, theme, scene
- CHECK, STATUS and RUN SETUP reply on the page
- CLEAR ALL FAULTS
- RESET DEMO clears faults, stops and simulated alarms
- RUN SETUP puts back what is missing
- START LINE takes the line back from Manual
- acknowledge and shelve on the status table, history in the journal
- each fault: INJECT raises its alarm, CLEAR clears it
- simulation speed, on and off
- zone STOP and START, all eight
