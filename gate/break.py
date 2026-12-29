#!/usr/bin/env python3
"""Break the demo on purpose, for gate/break.sh: break.py <batch> <copy of project/>.

Every edit must find what it breaks, or this stops: a break that did not happen proves
nothing. batches "controls" and "inner" stop each
control doing its job; batch "page" breaks what the
3D and CAD pages draw and say; batch "library" breaks the gateway side;
"racking" and "scenery" break what stands round the cell, "sweeps" and "box" the layout and
colours the checks sweep, "setup" the first run.
"""
import glob, json, os, re, sys

batch, root = sys.argv[1:3]
V = root + "/com.inductiveautomation.perspective/views/Machine/"
W = root + "/com.inductiveautomation.webdev/resources/"
S = root + "/ignition/script-python/MachineDemo/"


def edit(path, *pairs):
    s = open(path, encoding="utf-8").read()
    for a, b in pairs:
        if a not in s:
            sys.exit("break.py: %s does not hold %r" % (path, a[:80]))
        s = s.replace(a, b)
    open(path, "w", encoding="utf-8").write(s)


def page(name, *pairs):
    p = W + name + "/config.json"
    c = json.load(open(p, encoding="utf-8"))
    for a, b in pairs:
        if a not in c["text"]:
            sys.exit("break.py: the %s page does not hold %r" % (name, a[:80]))
        c["text"] = c["text"].replace(a, b)
    json.dump(c, open(p, "w", encoding="utf-8"))


if batch in ("controls", "inner"):
    # controls: every button and link in every view is dead, and no field or menu writes back.
    # inner: only those reached through another, whose tests would otherwise stop at the first.
    n = 0
    KEEP = ("SimMt", "TakeManual", "ManageModels", "SimulateAlarm", "GeomToggle", "HdToggle") if batch == "inner" else ()
    for f in glob.glob(V + "*/view.json") if batch == "controls" else [V + x + "/view.json" for x in ("Manual", "CadModels", "CadSim", "Cell3D")]:
        s = open(f, encoding="utf-8").read()
        d = json.loads(s)

        def walk(node):
            global n
            for scope in (node.get("events") or {}).values() if node["meta"]["name"] not in KEEP else ():
                for ev in list(scope):
                    if ev != "onStartup":
                        del scope[ev]
                        n += 1
            for p in (node.get("propConfig") or {}).values():
                c = (p.get("binding") or {}).get("config")
                if isinstance(c, dict) and c.pop("bidirectional", None):
                    n += 1
            for t in ("enableAcknowledge", "enableShelve"):
                if t in node.get("props", {}):
                    node["props"][t] = False
            for c in node.get("children", []):
                walk(c)

        walk(d["root"])
        json.dump(d, open(f, "w", encoding="utf-8"))
    print("break: %d controls" % n)
elif batch == "library":
    edit(S + "sim/code.py", ('or ctl.get("lineStopped") or s["motorsOff"]', 'or s["motorsOff"]'),
         ('ctl.get("mode") == "Manual"', 'ctl.get("mode") == "Nothing"'))
    edit(S + "api/code.py", ('P.write({"Faults/%s" % n: bool(on)})', "pass"), ("max(0.25, min(10.0, v))", "v"),
         ('P.write({"Safety/GuardsClosed": bool(closed)})', "pass"), ('P.write({tag: bool(on)})', "pass"),
         ('P.write(dict((path, int(values[k])) for path, k, d in P.GEOMETRY))', "pass"))
    edit(S + "cad/code.py", ("if not _isBinarySTL(data):", "if False:"), ("if not _isStep(data):", "if False:"),
         ('return 84 + count * 50 == n', 'return True'), ("shutil.rmtree(d)\n", "pass\n"), ('if kind != "step":', "if False:"))
    edit(S + "setup/code.py", ("system.tag.writeBlocking([\"[%s]%s\" % (PROVIDER, JOURNAL_NAME_TAG)],\n\t                         [journalName()])", "pass"))
    edit(W + "admin/doGet.py", ("return refuse(405, {", "return refuse(200, {"))
    edit(W + "admin/doPut.py", ("setStatus(405)", "setStatus(200)"))
    edit(W + "lib/doGet.py", ("system.file.readFileAsString(path, 'UTF-8')", "system.file.readFileAsString(path, 'UTF-8') + ' '"))
    edit(W + "cad/doPost.py", ("'ok': False", "'ok': True"))
    edit(W + "cad/doGet.py", ("data = system.file.readFileAsBytes(path)", "data = system.file.readFileAsBytes(path)[1:]"))
elif batch == "page":
    # An open guard no longer takes a move of the lift down, so closing it restarts one.
    edit(S + "sim/code.py", ('seek and (autoRunning or blocked or up or down)', 'seek and autoRunning'))
    page("cell3d",
         ("want.r = p.r; want.theta = p.theta; want.phi = p.phi;", ""),                     # cameras
         ("want.theta -= dx * 0.006;", ""), ("want.phi = Math.max(0.12, Math.min(1.52, want.phi - dy * 0.006));", ""),
         ("want.r = Math.max(2.2, Math.min(24, want.r * (pinch / d)));", ""),               # pinch
         ('urlParams.get("watermark") === "0"', "false"), ('var HD = LOOK && ', "var HD = false && "),
         ("if (j.config && configKey(j.config) !== builtKey)", "if (false)"),               # geometry
         ('els.banner.classList.add("show");', ""),                                          # fault banner
         ("carriage.position.y -= baseYaw.position.y;", ""),                                 # arm height
         ("racking.visible = camera.position.x > RACK_X + 0.4;", ";"),
         ("place(0, o.top - 4 - b.bottom);", ";"), ("Math.max(6 - b.left, 0) + Math.min(window.innerWidth - 6 - b.right, 0)", "0"),
         ("font-size: 11.5px; color: #c8d2d9;", "font-size: 9px; color: #c8d2d9;"),
         ("toneMapped: HD });", "toneMapped: true });"),                                     # ring colour
         ('open SETUP and press RUN SETUP', "wait"))
    page("cadview",
         ('document.getElementById("bFit").onclick = function () { fit(); };', ""), ("spin = !spin;", ";"),
         ("filter = selected;", ";"), ("body: JSON.stringify(parts.map", "body: JSON.stringify([].map"))
elif batch == "racking":
    page("cell3d", ("racking.visible = camera.position.x > RACK_X + 0.4;", ";"))
elif batch == "scenery":
    page("cell3d", ("    buildRacking();\n", ""), ("put(run, merge(caps), LK.yellow, false);", ""), ("if (by.Guarding) keepClear(by.Guarding);", ""),
         ("if (by.Guarding) frameLine(", "if (false) frameLine("), ('ring.name = "statusRing";', ""), ("put(by.foreArm, merge([", "put(by.Robot, merge(["))
elif batch == "sweeps":
    css = root + "/com.inductiveautomation.perspective/stylesheet/stylesheet.css"
    s = open(css, encoding="utf-8").read()
    s, k = re.subn(r"(--md-ink-quiet:\s*)[^;]+;", r"\1#2a3038;", s)
    if not k:
        sys.exit("break.py: no --md-ink-quiet in the stylesheet")
    open(css, "w", encoding="utf-8").write(s)
    edit(V + "Manual/view.json", ('"text": "SETUP"', '"text": "SETTINGS"'))
    page("cell3d", ("baseYaw.rotation.y = shown.j1 * D2R;", ""), ("shoulder.rotation.z = shown.j2 * D2R;", ""), ("elbow.rotation.z = shown.j3 * D2R;", ""),
         ('if (wm) wm.style.display = "none";', ""))
    f = root + "/com.inductiveautomation.perspective/page-config/config.json"
    d = json.load(open(f, encoding="utf-8"))
    del d["pages"]["/cell3d"]
    json.dump(d, open(f, "w", encoding="utf-8"))
    # A stopped line goes quiet, and so looks like dead data.
    edit(S + "sim/code.py", ('P.write({"Safety/AirPressure_kPa": round(air, 0), "Safety/AirPressureOK": air >= AIR_MIN_KPA})', "pass"))
elif batch == "box":
    f = V + "Alarms/view.json"
    d = json.load(open(f, encoding="utf-8"))
    bar = [c for c in d["root"]["children"] if c["meta"]["name"] == "TopBar"][0]
    [c for c in bar["children"] if c["meta"]["name"] == "Titles"][0]["props"]["style"].update({"overflow": "auto", "maxHeight": "9px"})
    json.dump(d, open(f, "w", encoding="utf-8"))
elif batch == "setup":
    page("cell3d", ("NOT SET UP YET", "MACHINE DATA NOT LIVE"))
    edit(S + "setup/code.py", ("	_journalTagFix()\n	if _isEdgeGateway", "	if _isEdgeGateway"), ("tagdata.tags(journalName())", "tagdata.tags()"))
else:
    sys.exit("break.py: no batch " + batch)
