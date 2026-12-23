<!-- Temporary: delete this file before this branch is merged. -->
# Steps for the real screenshots

This branch holds a new look that Nigel approved from example pictures. It has only been checked with stand-in drawing, so real screenshots come next.

- Use a checkout of this branch and a test or throwaway gateway. **Don't merge, and don't put it on a live gateway: that waits for Nigel's yes.**
- Save pictures as JPG (quality about 88) in `screenshots-check/`, with `notes.md` beside them: errors seen, anything that looks wrong, and any speed table with the graphics card's name.
- Commit that folder to a new branch, `claude/visuals-screenshots`, made from this one, so the pictures stay out of this branch.
- If something is broken, write it in `notes.md` rather than fixing it here.

### Screenshot: demo-3d-cad, the 3D robot cell (branch claude/visuals-opus)

Needs a gateway with this branch's project (its own test gateway, never a customer's), Setup page run once, simulator running.

    cd <your folder>/demo-3d-cad && git checkout claude/visuals-opus
    cp -n tools/env.example.sh tools/env.local.sh     # then fill in the container, projects folder and gateway URL
    source tools/env.local.sh
    cd project && tar cf - . | docker exec -i "$GW_CONTAINER" tar xf - -C "$GW_PROJECTS/Machine_HMI_Demo"
    ../tools/scan.sh

1. Same size as the approved example: 1280x760. Open `$GW_URL/data/perspective/client/Machine_HMI_Demo` and pick the 3D CELL tab, or shoot the page alone at 1280x714:
   `$GW_URL/system/webdev/Machine_HMI_Demo/cell3d?camera=robot&q=high`
   `q=high` matters in a headless browser: without it the page notices the slow software drawing and turns the floor reflection off.
2. Wait 10 s, then shoot while the state card reads Placing with about 45 and 30 cases on the stations.
3. Repeat with `camera=overview`, `pallet1`, `pallet2`, `infeed`, `top`.
4. Fault: Designer Script Console `MachineDemo.api.setFault("RobotAxisFault", True)`, shoot `camera=robot` (arm, column and ring red), then `MachineDemo.api.reset()`. Again with `"ConveyorJam"` and `camera=overview`.
5. Geometry drawer: press "Euro, tall"; the cell must rebuild in the new look. Press "Default cell" afterwards.
6. These three replace docs/img/final-3d-overview.jpg, final-3d-robot.jpg and final-3d-fault.jpg (1280x760, JPEG), which still show the old look.

Gates that need the gateway: `node tools/verify/scene_parity.js $GW_URL` and `node tools/verify/scene_document_mode.js $GW_URL`.
Speed on a real panel: open the page without `q`, wait 10 s, and check that the arm moves smoothly.
