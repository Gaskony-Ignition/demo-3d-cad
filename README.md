# 3D and CAD Demo

**A machine in live 3D, and your own CAD model, on an Ignition Perspective screen: no
module, no internet and one zip to import. The machine's operator screens come with it.**

> **Not an Inductive Automation product, and not supported by Inductive Automation.** Independent work, largely built with AI tools and tested for one purpose on a limited subset of gateway versions and platforms. Take the ideas; fork and review it before it goes near production. Feedback is welcome in Issues; improvements are made where possible, but no support is guaranteed. [NOTICE.md](NOTICE.md) says more.

## Why this exists

Can Ignition show a machine in 3D, and *your* CAD? This answers both with a robotic palletising
cell that moves with its tags, and a page that takes an STL or STEP file and lights up
the part an alarm is on.

Around them are an operator's and a fitter's screens on the same tags: a line overview, manual control with permissives and
hold-to-run jog by mouse or finger, and alarms.

It all runs on **Ignition Edge** too, CAD upload
and STEP included ([docs/EDGE.md](docs/EDGE.md)); one button installs what the demo needs.

## What it looks like

![The 3D palletising cell inside a Perspective session](docs/img/final-3d-overview.jpg)

*The header and state chip are Perspective components bound to tags; the
scene below is a WebGL page served by this project's own WebDev resource. The project opens on it.
Both pallets build a real 4×3 interlocked pattern because the robot is
genuinely placing cases.*

![Robot close-up, HD view](docs/img/final-3d-robot.jpg)

*The arm follows five joint tags and a lift position, solved by real inverse
kinematics in the simulator, and grips a case with vacuum, held at about -66 kPa.
Photo-eye beams along the infeed are green while clear and red while blocked.
The ring round the base is green while the cell runs, grey when it is stopped and red in a fault. This is the HD view.*

![A robot fault and a conveyor jam, highlighted on the model](docs/img/final-3d-fault.jpg)

*Faults are injected with one button each: here a robot axis fault and a
conveyor jam. Both pulse red in the model, the banner names the first in plain words, and the cell status flips to FAULT.*

![The CAD tab with a robot fault standing](docs/img/final-cad-alarms.jpg)

*The CAD tab with a robot axis fault injected. The two alarms that carry a
part number are listed beside the model and their parts pulse red until
acknowledged; picking a row frames its part. Models are uploaded from the
screen as STL, a zip of STLs, or STEP.*

## What it does

| | |
| --- | --- |
| **3D model rendering** | Robot, infeed, two pallet stations, guarding — animated from live tags, with camera presets, orbit, pinch-zoom and faults highlighted on the geometry. The standard view needs no graphics card; the **HD** button adds the building, finer shadows and ambient occlusion. The shape is a parts list edited in the Designer, not code; an upgrade replaces it ([keep yours](docs/CHANGING-THE-3D-CELL.md#keeping-your-parts-list-through-an-upgrade)). |
| **Your own CAD on a screen** | The **CAD** tab shows the built-in model or one uploaded from the screen — binary STL, a zip of STLs, or STEP read in the browser — with orbit, zoom, pan and pick. Alarms carrying a `CadPart` part number are listed beside the model and tint their part; any part can take a simulated alarm. No module, no internet. See [docs/CAD-VIEWER.md](docs/CAD-VIEWER.md). |
| **Operator control** | Hold-to-run jog, a permissive list that answers "why won't it move?", service moves, start and stop by line and by zone. |
| **Access control by security zone** | The Manual screen is live for maintenance and read-only for an operator, with the reason stated on screen. |
| **Alarming** | Status and journal on the demo's own tag provider, connection and journal profile — acknowledge and shelve included. |

| Tab | What it is |
| --- | --- |
| **3D CELL** | The opening page: the cell in WebGL, animated from live tags, with the Geometry panel. |
| **CAD** | Built-in or uploaded STL/STEP, orbit/zoom/pan/pick, alarms by part number. |
| **OVERVIEW** | The line: eight zones, the mimic, per-zone start/stop and the alarm strip. |
| **MANUAL** | Jog, permissives, service routines, access by security zone. |
| **ALARMS** | Status and journal, this machine only. |
| **SETUP** | One-button install, health checks, the presenter console, and the project as a download. |

## How to use it

1. Download `3D_CAD_Demo-v<version>.zip` from
   [Releases](https://github.com/Gaskony-Ignition/demo-3d-cad/releases).
2. Import it in the Designer or on the gateway's Projects page, as `Machine_HMI_Demo`.
   Importing over an earlier version upgrades it; press RUN SETUP once afterwards. It replaces views and scripts you
   changed **without a message**, the 3D cell's parts list too: [copy it out first](docs/CHANGING-THE-3D-CELL.md#keeping-your-parts-list-through-an-upgrade).
3. Open `http://<gateway>:8088/data/perspective/client/Machine_HMI_Demo`, go to
   **SETUP** and press **RUN SETUP**.

Setup writes 143 tags and 15 alarms into its own `MachineDemo` tag provider, makes
a `MachineDemoDB` SQLite connection with an alarm journal in it, and starts the
simulator. No restart. Pressing it again adds only what is missing: your values, tags and alarm settings stay. **REBUILD TAGS** puts every default back; it warns first.

**Download this project**, on SETUP, gives a signed-in user the project as a zip for another gateway. Signed out, no file is made. Uploaded CAD models are not in it.

Edge has its own zip, `3D_CAD_Demo_Edge-v<version>.zip`, and its own steps: [docs/EDGE.md](docs/EDGE.md).

---

## Driving it in a meeting

The Setup page is also a presenter console, calling the `MachineDemo`
library in-process. HTTP is **read-only**: writes get 405, but for
one, a STEP model's part names, which the CAD page posts
([docs/CONTRACT.md](docs/CONTRACT.md)). The Script Console drives it too:

```python
MachineDemo.api.setFault("ConveyorJam", True)   # also WrapperFilmFeed VacuumLow GuardOpen RobotAxisFault
MachineDemo.api.reset()                         # steady state
MachineDemo.api.setSpeed(2)                     # simulation speed
MachineDemo.api.setMode("Auto")                 # back to auto
```

## How the 3D page works

Perspective has no 3D component: the scene is a WebGL page served
by this project's own WebDev resource, shown in an inline-frame and vendoring
three.js so it works air-gapped.

## Layout

| Path | What it is |
| --- | --- |
| `project/` | The Ignition project, as the gateway holds it. Source of truth. |
| `tools/package.sh` | Builds both release zips into `dist/`, after the gates. |
| `tools/test/run.sh` | Runs one test suite on a throwaway gateway: [docs/TESTING.md](docs/TESTING.md). |
| `docs/CONTRACT.md` | Tag contract, WebDev routes, the frozen `?cmd=state` shape, the robot's kinematic convention. |
| `docs/CHANGING-THE-3D-CELL.md` | The three levels at which the modelled machine can change. |
| `docs/EDGE.md` | Installing on Ignition Edge, and what differs there. |
| `docs/REAL-DATA.md` | What changes when tags come from a PLC instead of the simulator. |
| `docs/3D-AS-PERSPECTIVE.md` | How close the 3D view is to a Perspective component, and how to close the gap. |

## Development

Point the repo at your own gateway once (`cp tools/env.example.sh
tools/env.local.sh`, then edit it — gitignored, holds the container name,
projects directory and gateway URL). Deploy:

```bash
source tools/env.local.sh
cd project && tar cf - . | docker exec -i "$GW_CONTAINER" \
  tar xf - -C "$GW_PROJECTS/Machine_HMI_Demo"
../tools/scan.sh
```

`chown` the files you wrote to the account the gateway runs as, never
`chown -R` the whole projects directory — that stops every scan silently.
Pull its copy back over `project/` before editing.

Every button, menu, route and script call has a test that uses it on a real gateway:
[docs/TESTING.md](docs/TESTING.md). `tools/test/run.sh <suite>` starts a throwaway
gateway, sets the demo up from its page, runs the suite and removes the gateway. `dockers/` holds longer-lived ones.

## What this demo proves

- The 3D library and the STEP reader are served from the project, not a CDN.
- The robot never solves an impossible pose — checked against the arm's reach.
- Hold-to-run jog is a real momentary bit: release stops the axis dead.
- An open guard circuit disables the jog button independently of the screen.
- Colour is spent only on the abnormal: a running line reads grey, a fault is
  the only saturated thing on screen.
- The 3D and CAD pages resolve their own project name at runtime, so they
  work under any project name, including Edge's.
- An operator's press holds: the simulator obeys the screens.
- Status colours are drawn exactly as specified: a gate reads them off the screen.
- Meets WCAG 2.1 AA except Perspective's own limits, gated per release.

## Licensing

Licensed **Apache-2.0** — see [LICENSE](LICENSE). Vendors three third-party
works, licences in [NOTICE](NOTICE): `three.min.js` and `three-hd.min.js` (MIT), occt-import-js
and the OpenCASCADE it is built from, for STEP (LGPL-2.1; OCCT adds the Open
CASCADE exception), and the sample UR5 meshes (BSD-3-Clause, from
[ros-industrial/universal_robot](https://github.com/ros-industrial/universal_robot)
— delete them and drop your own in). That package's UR20/UR30/UR15/UR18
meshes are **not** BSD.

It runs unlicensed on the two-hour trial. When that expires, Perspective and WebDev
return **HTTP 402** while `/StatusPing` still reports `RUNNING`. A restart resets the
trial, and the demo survives one unattended.
