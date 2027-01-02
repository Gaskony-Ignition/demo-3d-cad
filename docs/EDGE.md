# On Ignition Edge

Everything in the demo runs on Edge: the 3D cell, the CAD page with upload and STEP, and the
operator screens. It is the same project with one difference: Edge has exactly one realtime tag
provider, called `edge`, so the Edge zip reads `[edge]` where the standard zip reads
`[MachineDemo]`.

## Install

There is no project import on Edge; the project replaces the contents of Edge's own.

1. Config → Platform → **Ignition Edge** → **Visualization Module**: change Vision to **Perspective**
   and save. A new Edge starts on Vision, and no Perspective session opens until this is changed.
2. Leave **Tag Provider** at `edge`.
3. Download `3D_CAD_Demo_Edge-v<version>.zip` from the repo's Releases page and unzip it over
   `data/projects/Edge/` on the gateway. Make the files belong to the account the gateway runs as.
4. Config → Platform → Projects → **Scan File System**.
5. Open `http://<gateway>:8088/data/perspective/client/Edge`, go to **SETUP** and press **RUN SETUP**
   once. All eight rows go green.

**Download this project** on SETUP works here too: a signed-in user gets the Edge project as `Edge-v<version>.zip`. Put it on another Edge
by the same steps.

**Upgrade:** repeat steps 3 and 4, then press **RUN SETUP** once. It adds what the new version needs and
leaves your values and re-pointed tags as they are. Step 3 replaces every view and script you changed, without a message. If you
edited the 3D cell's parts list, copy it out first:
[how to keep it](CHANGING-THE-3D-CELL.md#keeping-your-parts-list-through-an-upgrade).

## What is different

| | Standard | Edge |
| --- | --- | --- |
| Tag provider | `MachineDemo`, made by Setup | `edge`, Edge's own |
| Database | `MachineDemoDB`, a SQLite file | none; Edge has no database connections, and the row says so |
| Alarm journal | `MachineDemo`, in that database | `EdgeJournal`, Edge's own, which keeps about 35 days |
| Sessions | any number | one at a time. A closed browser holds its session until it times out |

## CAD models on Edge

Upload works as it does on a standard gateway: STL, a zip of STLs, or STEP, from **Upload / delete** on
the CAD page. STEP is read in the browser, so the panel's browser fetches the 7.6 MB reader the first
time a STEP model is shown.

- **Where a model is kept:** `data/machine-demo-cad/<model>/` in the gateway's data directory, outside
  the project.
- **It outlives** a gateway restart, and replacing the project folder with a newer version.
- **A gateway backup (`.gwbk`) does not hold it.** Copy the `machine-demo-cad` folder as well, or upload
  the models again after a restore.

`tools/test/run.sh edge` proves each of these on a fresh Edge gateway: [TESTING.md](TESTING.md).
