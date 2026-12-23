# Real screenshots: 3D robot cell (branch claude/visuals-opus)

Taken 24/12/2026 on a throwaway Ignition 8.3.11 gateway (stock image), project imported from this branch, Setup run, simulator running, headless Chromium.
30 pictures, every one looked at. The build was not changed.

In the names, `page` means the 3D page alone; without it, the picture is the whole Perspective screen. `hd` is `?q=high`, `low` is `?q=low`, `standard` is neither.

## Read first

- **This branch no longer merges into main.** Main took a different new look for the same cell (1.20.0) after this branch was made. A trial merge conflicts in
  `src/cell3d/page.html` and the `cell3d` resource's `config.json` and `resource.json`. One look has to be chosen, or the two combined by hand.
- **Light-theme text is unreadable on this branch.** Main has already fixed that; this branch lacks the fix.

## 3D cell

Pictures: `cell3d-{overview,robot}-hd-{1366x640,1920x1080}-{dark,light}.png`, `cell3d-robot-low-1366x640-dark.png`,
`cell3d-{overview,robot,pallet1,pallet2,infeed,top}-page-hd-1366x640-dark.png`, `cell3d-{overview,robot}-page-hd-1366x640-light.png`,
`cell3d-overview-page-standard-1366x640-dark.png`, `cell3d-robot-page-hd-1920x1080-dark.png`, `cell3d-robot-page-low-{1366x640,1920x1080}-dark.png`

- Right: matches the approved example: shaped yellow arm, lit racking, mesh fence, taped and labelled cartons, timber pallets, green ring. All six camera buttons work. Low looks almost the same as high.
- Differs from the example: the Robot camera is higher and further back, and the ring is a thinner line.
- Wrong or worth a look:
  1. **Light theme, cards:** the cases count and station counts are pale mint on white, the four safety lines are pale grey on white, and the Running pill is dark green on near-black. Empty progress bars are black, so they look full.
  2. Labels cover each other when the gripper is near: "gripper open" under "Station 2" (`...-top-page-...`), "case held" under "Infeed" (`...-infeed-page-...`).
  3. The Station 2 label often sits on the arm.
  4. A finished pallet that has left the station leaves its dark shadow patch on the floor while the card still reads 60/60 (`cell3d-pallet2-page-hd-1366x640-dark.png`).
  5. Text under 11 px: "Safety & interlocks", "Pallet build" and the state pill are 10.5 px, and the "Ignition WebDev" strip is 10 px. These sizes were there before this branch.

## 3D cell, faults

Pictures: `cell3d-robot-page-hd-axis-fault-1366x640-dark.png`, `cell3d-overview-page-hd-conveyor-jam-1366x640-dark.png`

- Right: the banner names the fault and the card reads Fault. Axis fault: the column, the ring and the arm's stripes go red. Jam: the whole infeed goes red.
- Worth a look: in the axis fault the arm itself stays yellow, only paler. The steps file expects the arm to be red too.

## Line overview

Pictures: `overview-{1366x640,1920x1080}-{dark,light}.png`

- Not changed by this branch; taken for context.
- At 1366x640 the zone list on the right scrolls (553 px of content in 406 px), so zones 7 and 8 are out of sight. Main's 1.20.0 notes say it fixes this.

## CAD model

Pictures: `cad-1366x640-{dark,light}.png`

- Not changed by this branch. The model draws. In the light theme the header is light but the viewer stays dark.

## Setup

Picture: `setup-1366x640-dark.png`

- Works. Just after the first Run setup, two result rows showed "null" with red binding outlines; they were correct on reload. Not changed by this branch.

## Fit

The 3D page alone has no page scroll at either size. No blank canvas, no missing textures and no browser errors in any 3D picture.

## Numbers

**Software rendering on four processor cores, no graphics card.** The frame rates say nothing about a real machine; a real graphics card is measured separately.
Each was measured over 5 s with nothing else running, 3D page alone, dark theme.

| View | Quality | Window | ms a frame | Frames a second |
| --- | --- | --- | --- | --- |
| Robot | High | 1366x640 | 674 | 1.5 |
| Robot | Low | 1366x640 | 519 | 1.9 |
| Robot | High | 1920x1080 | 1,055 | 1.0 |
| Robot | Low | 1920x1080 | 915 | 1.1 |
| Overview | Not pinned | 1366x640 | 516 | 1.9 |

Page weight: 3D page alone about 0.85 MB; the whole Perspective screen about 3.3 MB, first load.

## Not covered

The Geometry drawer ("Euro, tall"), the two checking scripts named in the steps file, and the page's automatic step-down.
