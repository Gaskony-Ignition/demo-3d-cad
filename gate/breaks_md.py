#!/usr/bin/env python3
"""Write gate/breaks.md from what gate/break-all.sh printed: breaks_md.py <folder of logs> <commit> [<folder> <commit>]...

A batch that is in more than one folder is taken from the last, and each says the commit it was run on."""
import re, sys

import os
RUNS = list(zip(sys.argv[1::2], sys.argv[2::2]))
def run_of(name):
    return [(d, c) for d, c in RUNS if os.path.exists("%s/%s.log" % (d, name))][-1]
WHAT = [
    ("controls", "Every button, link, menu and bound field in every view does nothing."),
    ("inner", "Only the controls reached through another one do nothing (Manual after TAKE MANUAL, the CAD popups, the Geometry fields)."),
    ("page", "3D page: cameras, drag, pinch, HD, fault banner and geometry rebuild do nothing, the arm is 300 mm high again, labels are 9 px, the ring goes through the tone curve. CAD page: Turntable, part filter and part names do nothing. An open guard no longer cancels a lift move."),
    ("library", "The simulator ignores a stopped line and Manual; faults, guards, jog and geometry are not written; writes over HTTP answer 200; served files are altered; refusals are skipped."),
    ("stopped", "A stopped line ignores faults; EJECT leaves the arm aiming at the old layer; a refused press says nothing; REBUILD TAGS does nothing; `alarmcheck` lists every alarm on the gateway; an open 3D page ignores a changed parts list."),
    ("plc", "As 1.20.1: RUN SETUP brings `Line/SimEnabled` back switched on, the simulator writes a tag wherever it is pointed, and the simulation's buttons do not look whether it is on. The second command starts from the new version instead of 1.19.3."),
    ("plc-import", "The simulator runs whether or not `Line/SimEnabled` is there, and an operator's press is refused while the simulation is off, wherever its tag is pointed."),
    ("answers", "On Setup, whichever command ends last writes the panel, not the one asked last."),
    ("mixed-rows", "On Setup the message is that of the new answer, and the rows stay those of the answer before."),
    ("mixed-lamps", "The same with the lamps."),
    ("mixed-raw", "The same with the raw reply."),
    ("simoff", "Switched off, the simulator goes on writing as for a stopped line, and Setup does not say that it is off. RUN SETUP replaces a journal of another type."),
    ("simoff-label", "START LINE does not say that the simulation is off."),
    ("claims", "A missing tag, a refused write and a simulation that is off are logged, and the caller is told that it worked."),
    ("claims-new", "The same on a gateway where Setup has never been run."),
    ("refused", "Setup does not look at the answer to its write of the journal's name, and takes a simulation switch it cannot read for one that is on."),
    ("refused-page", "The Setup page says OK whatever Setup answers."),
    ("setup-undoes", "As 1.20.3: Setup calls a simulation dead when five tags read the same twice, and then starts it from a clean state."),
    ("setup-blind", "Setup says that a simulation that is on runs, without looking."),
    ("jog", "Letting go of JOG writes only if a bit reads on."),
    ("jog-pause", "A press of JOG straight after a release starts a jog."),
    ("jog-lost", "Only letting go ends a jog: not a lost page, a greyed-out button or a time limit; and a refused write is not tried again."),
    ("jog-careless", "A press forgets a release that was refused, a write that throws is not tried again, and every pointer that leaves the button writes. Any mouse button starts a jog, greyed out or not, and a press counts after its own release."),
    ("jog-finger", "Only lifting the finger ends its jog: not a slide, a cancelled touch, a second finger or a second mouse button."),
    ("jog-mouse", "The jog buttons listen for a mouse only, and a page that was loaded again loses its first press."),
    ("jog-reload", "A page that is loaded again counts as the page that was there, and its jog goes on."),
    ("jog-killed", "A gateway that starts does not look whether a jog was under way."),
    ("lift-killed", "The same, with the simulated lift."),
    ("jog-killed-all", "A gateway that starts writes both jog bits off, whoever set them."),
    ("jog-passing", "A pointer that leaves one jog button ends the jog of the other."),
    ("jog-screens", "Every page jogs, whether or not another one does."),
    ("jog-instant", "Two presses on two screens do not take turns, and there is a third of a second between looking and noting."),
    ("jog-instant-control", "The control for the one before: the same third of a second, with the presses taking turns. Here the test has to pass."),
    ("jog-limit", "The gateway ends no jog by itself."),
    ("jog-twice", "Every event of one refused release reports the refusal."),
    ("pieces", "The parts of an answer on Setup reach the browser one after the other, in sight."),
    ("ack", "The project is sound. The checks' way of acknowledging takes a greyed-out Acknowledge button for one that can be pressed."),
    ("hang", "The 3D page waits for an answer without a limit."),
    ("header", "The title of the CAD page and the line under it are longer than the narrowest window has room for."),
    ("edge-header", "The same on Edge."),
    ("stall", "The limit on the 3D page's question is one timer of 8 s, which a page that stood still finds expired."),
    ("views", "The fence stays in front of a close camera, and the Robot camera cuts off the mast and hides part of station 1."),
    ("badge", "The badge of the 3D page has its dark colours in the light themes too."),
    ("download", "Anybody gets the download, signed in or not, and it comes without its licence."),
    ("fixes", "`setup.fix` does nothing."),
    ("signin", "The header's sign-in control does nothing, and `/signin` has no page startup script."),
    ("account", "The account popup does not know the user's role."),
    ("upgrade", "The new version sets the number of layers back to its own as soon as it is imported, says nothing when a tag is missing, and RUN SETUP writes every tag again. The second command starts from the new version instead of 1.19.3."),
    ("errors", "Nothing looks wrong, but the 3D and CAD pages log one console error."),
    ("racking", "The racking stays when the camera goes behind it."),
    ("scenery", "No racking, fence caps, floor paint, ring name or forearm hose."),
    ("paint", "The yellow paint on the floor is a pale lemon in HD."),
    ("labels", "The 3D page's labels are not moved clear of the window's edge and of each other."),
    ("sweeps", "Secondary text nearly the colour of its panel; Manual's SETUP tab renamed; the arm does not move; `/cell3d` is gone; `?watermark=0` ignored; a stopped line writes no air pressure."),
    ("parity", "The robot's column is 50 mm too high in the parts list."),
    ("overview", "The green behind the Overview's lamps is `#46d08c` in the dark themes, not `#46d07c`; the bindings are untouched."),
    ("hud", "The text of the 3D page's Fault badge is `#ff9d92`, not `#ff8d92`."),
    ("a11y", "The account control in the header of Alarms cannot be reached with Tab."),
    ("box", "Boxes that scroll: the title block of the Alarms header, the three small popups, the 3D page's fault banner, a group in the Geometry drawer and the HISTORICAL tab."),
    ("setup", "The opening page does not mention Setup, and Setup neither configures nor writes the journal name."),
    ("edge", "The Edge build: the database row says \"not set up\", and a STEP file is stored one byte short."),
    ("edge-restart", "The Edge build: uploads go into a folder named for the time the gateway started."),
    ("edge-project", "The Edge build: uploads go into the project's own folder."),
]
KEEP = re.compile(r"(ok  |FAIL|\w+: \d+ of|sd |hd |hud |ring |beam |3D |CAD|cad |overview |cell3d-look|status-colours|scrollbar|dark-theme|a11y|/\w+ |\d+x\d+ |"
                  r"\d{3,4} +/|ramp=|   \{|  FAIL|  - |  \w+: |.*MOVED IN|.*failing width|.*checks failed|.*[Ff]inding|.*broken on purpose|.*DIFF|.*differ|.*mismatch)")
out = ["# Breaks", "",
       "Each test was run against a commit broken on purpose, and has to fail. Each batch names its commit:",
       "; ".join("`%s`, %d batches" % (c, sum(run_of(n)[1] == c for n, _ in WHAT)) for _, c in RUNS) + ".",
       "`gate/break.py` holds the breaks, `gate/break.sh` runs one and `gate/break-all.sh` runs them all; `$WAIT_MS` cuts",
       "the waits short, so a failure takes seconds. Output is as printed, cut to 210 characters.", "",
       "A test that says `ok` in a batch looks at something that batch does not break; the list at the end",
       "names any test that never failed.", ""]
ok, failed, silent = set(), set(), []
for name, what in WHAT:
    logs, commit = run_of(name)
    out += ["## " + name, "", what, "", "Commit `%s`." % commit, ""]
    parts, cur = [], None
    for l in open("%s/%s.log" % (logs, name), encoding="utf-8", errors="replace").read().split("\n"):
        l = re.sub(r"\x1b\[\d+m", "", l).rstrip()
        m = re.match(r"== [\w-]+: (.*)", l)
        if m:
            cur = [m.group(1), []]
            parts.append(cur)
        elif cur and KEEP.match(l):
            cur[1].append(l[:210])
    for cmd, ls in parts:
        cmd = cmd.replace("node tools/verify/", "node tools/verify/")
        out += ["`%s`" % cmd, "", "```text"] + (ls if len(ls) < 46 else ls[:44] + ["... %d more lines like these" % (len(ls) - 45)] + ls[-1:]) + ["```", ""]
        if not any(re.search(r"FAIL|DIFF|differ|should be|stray|scroll|px|[1-9]\d* finding|fail|below 3.0 = [1-9]|broken on purpose", l) for l in ls):
            silent.append("%s: %s" % (name, cmd))
        for l in ls:
            m = re.match(r"(ok   |FAIL ) (.*)", l)
            if m:
                (failed if m.group(1) == "FAIL " else ok).add(re.sub(r" \([\d.]+ s\)$", "", m.group(2)))
never = sorted(n for n in ok if not any(f.startswith(n) for f in failed))
out += ["## Tests never seen to fail", "", "\n".join("- " + n for n in never) or "None.", ""]
open("gate/breaks.md", "w", encoding="utf-8").write("\n".join(out))
print("never failed:", never or "none")
print("no failure printed:", silent or "none")
