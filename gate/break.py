#!/usr/bin/env python3
"""Break the demo on purpose, for gate/break.sh: break.py <batch> <copy of project/>.

Every edit must find what it breaks, or this stops: a break that did not happen proves
nothing. batches "controls" and "inner" stop each
control doing its job; batch "page" breaks what the
3D and CAD pages draw and say; batch "library" breaks the gateway side;
"stopped", "jog", "jog-pause", "jog-lost", "jog-careless", "jog-finger", "jog-mouse", "jog-reload", "jog-killed", "lift-killed", "jog-killed-all", "jog-passing", "jog-screens", "jog-instant", "jog-instant-control", "jog-limit", "jog-twice", "header", "edge-header", "hang", "stall", "views", "badge", "pieces", "ack", "download", "plc", "simoff", "simoff-label", "claims", "refused", "refused-page", "setup-undoes", "setup-blind", "answers", "mixed-rows", "mixed-lamps", "mixed-raw", "fixes", "signin", "account", "upgrade" and "errors" break what 1.20.1 and later added or tightened;
"edge", "edge-restart" and "edge-project" the Edge build; "parity" the 3D document, "overview" and "hud"
their colours, "a11y" a header control; "racking", "scenery", "paint" and "labels" break what stands round the cell, "sweeps" and "box" the layout and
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
         ('if ctl.get("mode") == "Manual"', 'if ctl.get("mode") == "Nothing"'))
    edit(S + "api/code.py", ('P.simWrite({"Faults/%s" % n: bool(on)})', "pass"), ("max(0.25, min(10.0, v))", "v"),
         ('P.simWrite({"Safety/GuardsClosed": bool(closed)})', "pass"), ('P.act({tag: bool(on)})', "pass"),
         ('P.mustWrite(dict((path, int(values[k])) for path, k, d in P.GEOMETRY))', "pass"))
    edit(S + "cad/code.py", ("if not _isBinarySTL(data):", "if False:"), ("if not _isStep(data):", "if False:"),
         ('return 84 + count * 50 == n', 'return True'), ("shutil.rmtree(d)\n", "pass\n"), ('if kind != "step":', "if False:"))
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
    page("cell3d", ("    buildRacking();\n", ""), ("put(run, merge(caps), LK.yellow, false);", ""), ("{ keepClear(by.Guarding);", "{"),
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
    edit(S + "sim/code.py", ('_put({"Safety/AirPressure_kPa": round(air, 0), "Safety/AirPressureOK": air >= AIR_MIN_KPA})', "pass"))
elif batch == "box":
    f = V + "Alarms/view.json"
    d = json.load(open(f, encoding="utf-8"))
    bar = [c for c in d["root"]["children"] if c["meta"]["name"] == "TopBar"][0]
    [c for c in bar["children"] if c["meta"]["name"] == "Titles"][0]["props"]["style"].update({"overflow": "auto", "maxHeight": "9px"})
    json.dump(d, open(f, "w", encoding="utf-8"))
    # And three boxes seen only with a fault standing, the drawer open, or on the HISTORICAL tab.
    page("cell3d", ("  #faultbanner {\n", "  #faultbanner {\n    max-height: 9px; overflow-y: auto;\n"))
    for name, names in (("Cell3D", "Body/GeomPanel/GeomBody/GroupCase"), ("Alarms", "Body/Hist/Body")):
        f = V + name + "/view.json"
        d = json.load(open(f, encoding="utf-8"))
        n = d["root"]
        for x in names.split("/"):
            n = [c for c in n["children"] if c["meta"]["name"] == x][0]
        n["props"].setdefault("style", {}).update({"overflow": "auto", "maxHeight": "24px"})
        n["children"][0]["position"].update({"basis": "90px", "shrink": 0})
        json.dump(d, open(f, "w", encoding="utf-8"))
    for name in ("RebuildTags", "NotDone", "Account"):
        f = V + name + "/view.json"
        d = json.load(open(f, encoding="utf-8"))
        d["root"]["props"]["style"].update({"overflow": "auto", "maxHeight": "60px"})
        json.dump(d, open(f, "w", encoding="utf-8"))
elif batch == "stopped":
    # As 1.20.0 did: a stopped line ignores faults, an eject leaves the arm aiming at the old layer,
    # setup overwrites, a refused press says nothing.
    edit(S + "sim/code.py", ('	paths.append("Safety/InterfacesOK")\n	vals.append(not f["WrapperFilmFeed"])\n	for key, blockedEye in _eyes(s, f).items():', "	for key, blockedEye in ():"),
         ('"Zones/%s/Running" % zid, "Zones/%s/Fault" % zid]\n		vals += [_zoneRow("", False, zid in faulted, zid in s["stopped"]), False, zid in faulted]',
          '"Zones/%s/Running" % zid]\n		vals += [_zoneRow("", False, False, zid in s["stopped"]), False]'),
         ("			_reaim(s, n)\n", ""))
    edit(S + "ui/code.py", ("def _refused(why):\n", "def _refused(why):\n	return\n"),
         ("custom.reply = MachineDemo.setup.rebuildTags()", 'custom.reply = u""'))
    page("cell3d", ("if (rev === builtSceneRev || sceneReloading) return;", "return;"))
    edit(W + "admin/doGet.py", ("				'star': len(", "				'gatewayWideSources': [unicode(e.getSource()) for e in system.alarm.queryStatus()],\n				'star': len("))
elif batch == "jog":
    # As 1.20.2 did: letting go writes only if a bit reads on.
    edit(S + "jog/code.py", ("		bad = _end(key, why) if jog else []\n", "		if not any(P.read(BITS)):\n			_held().remove(key)\n			return\n		bad = _end(key, why) if jog else []\n"))
elif batch == "jog-careless":
    # A press forgets a release that was refused, a write that throws ends the retry, and every pointer that
    # leaves the button writes. Any button starts a jog, greyed out or not, and a press may come after its own release.
    edit(S + "jog/code.py", ("		if _held().containsKey(key):\n			# A second", "		if False:\n			# A second"), ("		if [j for j in others if j[\"ending\"]]:\n", "		if False:\n"), ("		if others:\n", "		if False:\n"),
         ("	except (Exception, Throwable) as e:\n		# Nobody", "	except ZeroDivisionError as e:\n		# Nobody"), ("	_stop(_key(component), \"the button was let go\", button=", "	_clear(BITS)\n	_stop(_key(component), \"the button was let go\", button="),
         ("		if event.button != 0 or not event.isPrimary or not component.props.enabled:\n", "		if False:\n"),
         ("		if _released(component, pressed, event):\n", "		if pressed - (_store(\"releases\").get(_button(component)) or {\"at\": 0})[\"at\"] < AFTER_RELEASE_MS:\n"))
elif batch == "jog-finger":
    # Only lifting the finger ends its jog: not a touch the browser takes away, nor a second finger or mouse button.
    f = V + "Manual/view.json"
    s = open(f, encoding="utf-8").read()
    for a in ("onPointerCancel", "onPointerLeave"):
        if s.count('"%s"' % a) != 2:
            sys.exit("break.py: Manual has no two " + a)
        s = s.replace('"%s"' % a, '"onKeyUp"' if a == "onPointerLeave" else '"onKeyDown"')
    open(f, "w", encoding="utf-8").write(s)
    edit(S + "jog/code.py", ("	if event.button != 0 or not getattr(event, \"isPrimary\", True):\n", "	if False:\n"), ("			_stop(key, \"something else was pressed\", again=True)\n", ""))
elif batch == "jog-reload":
    # A page that is loaded again counts as the one that was there, because its id is the same.
    edit(S + "jog/code.py", ("	return now is None or (now != 0 and then in (None, now))\n", "	return now is None or now != 0\n"))
elif batch in ("jog-killed", "lift-killed"):
    # A gateway that starts does not look whether a jog was under way.
    edit(S + "jog/code.py", ("	if bit in BITS and not _held():\n", "	if False:\n"))
elif batch == "jog-passing":
    # A pointer that leaves one button ends the jog of the other.
    edit(S + "jog/code.py", ("		if jog and button and jog.get(\"button\") not in (None, button):\n", "		if False:\n"))
elif batch == "jog-killed-all":
    # A gateway that starts writes both bits off, whether or not a jog was under way and whoever set them.
    edit(S + "jog/code.py", ("	if bit in BITS and not _held():\n", "	if not _held():\n"), ("_clear([jog[\"bit\"]] if jog.get(\"bit\") else BITS)", "_clear(BITS)"), ("		if P.readOne(jog[\"bit\"]) is not True:\n", "		if True:\n"))
elif batch == "jog-screens":
    # Every page jogs as it likes.
    edit(S + "jog/code.py", ("		if others:\n", "		if False:\n"))
elif batch in ("jog-instant", "jog-instant-control"):
    # Each press looks by itself whether another page holds a jog: they do not take turns. What lies between looking and noting
    # is made to last a third of a second, so that two presses meet there every time. The control has that and takes turns.
    edit(S + "jog/code.py", ("		bit = BITS[0] if direction > 0 else BITS[1]\n", "		from java.lang import Thread\n		Thread.sleep(300)\n		bit = BITS[0] if direction > 0 else BITS[1]\n"))
    if batch == "jog-instant":
        edit(S + "jog/code.py", ("	return locks.get(\"all\")\n", "	return ReentrantLock()\n"))
elif batch == "jog-limit":
    # The gateway ends no jog by itself: not one that lasts too long, nor one whose page is gone.
    edit(S + "jog/code.py", ("	why = jog[\"ending\"]\n	if jog.get(\"cleared\"):\n", "	why = jog[\"ending\"]\n	if not why:\n		return\n	if jog.get(\"cleared\"):\n"))
elif batch == "jog-twice":
    # Each of the events of one release reports the refusal.
    edit(S + "jog/code.py", ("	if bad and (again or not jog[\"ending\"]):\n", "	if bad:\n"))
elif batch == "jog-mouse":
    # The buttons listen for a mouse only. And a page that was loaded again loses its first press.
    f = V + "Manual/view.json"
    s = open(f, encoding="utf-8").read()
    for a in ("onPointerDown", "onPointerUp"):
        if '"%s"' % a not in s:
            sys.exit("break.py: Manual has no " + a)
        s = re.sub(r'"%s": \{(\s+"config": \{\s+"script": "[^"]*jogSt)' % a, r'"%s": {\1' % a.replace("Pointer", "Mouse"), s)
    open(f, "w", encoding="utf-8").write(s)
    edit(S + "jog/code.py", ("not event.isPrimary or ", ""), ("ago + LOAD_MARGIN_MS < event.timeStamp <= last[\"stamp\"]", "event.timeStamp <= last[\"stamp\"]"))
elif batch == "hang":
    page("cell3d", ("var STATE_LIMIT_S = 8;", "var STATE_LIMIT_S = 8e6;"))
elif batch in ("header", "edge-header"):
    # The CAD page has a title and a line under it that are too long for the narrowest window.
    edit(V + "CadModel/view.json", ("\\u2014 CAD\"", "\\u2014 CAD model, yours or ours\""), ("Built-in, STL or STEP - alarms by part number", "Built-in or uploaded STL / STEP - alarms linked by part number"))
elif batch == "stall":
    page("cell3d", ("if (--left <= 0) stop.abort(); }, 1000);", "stop.abort(); }, 8000);"))
elif batch == "views":
    # The fence stays in front of a close camera, the Robot camera cuts the mast and hides station 1.
    page("cell3d", ("    clearView(sph.r);\n", ""), ('r: 5.0,  theta: -0.55, phi: 1.10, t: [-0.3, 1.50, -0.15]', 'r: 4.6,  theta: -0.55, phi: 1.08, t: [0.0, 1.40, 0]'))
elif batch == "badge":
    page("cell3d", ("  html.light .pill.run ", "  html.none .pill.run "), ("  html.light .pill.idle ", "  html.none .pill.idle "))
elif batch == "pieces":
    # The parts of an answer reach the browser one after the other, in sight.
    edit(S + "ui/code.py", ("	panel.props.style.visibility = \"hidden\"\n", ""), ("			line = panel.getChild(\"R%d\" % i)\n", "			line = panel.getChild(\"R%d\" % i)\n			from java.lang import Thread\n			Thread.sleep(40)\n"))
elif batch == "ack":
    pass    # the break is in the checks' own way of acknowledging: gate/break-all.sh
elif batch == "download":
    # Anybody gets the file, and it comes without its licence.
    edit(root + "/ignition/script-python/projectdownload/code.py", ("	if not session.props.auth.authenticated:\n", "	if False:\n"), ("	user = unicode(session.props.auth.user.userName)\n	now", "	user = unicode(getattr(session.props.auth.user, \"userName\", \"\"))\n	now"))
    edit(root + "/ignition/script-python/projectnotices/code.py", ('	("LICENSE", [', '	("LICENCE", ['))
elif batch == "jog-pause":
    # A press straight after a release starts a jog, whichever of the two came last.
    edit(S + "jog/code.py", ("	return ago < AFTER_RELEASE_MS or ago + LOAD", "	return ago + LOAD"))
elif batch == "jog-lost":
    # Only the release itself ends a jog, and it is tried once.
    edit(S + "jog/code.py", ("	_stop(_key(component), \"its button was greyed out, or its view was closed\")\n", "	pass\n"), ("		for key in list(_held().keySet()):\n", "		for key in []:\n"))
elif batch == "refused-page":
    edit(S + "ui/code.py", ("	if result.get(\"errors\") or (result.get(\"ok\") is not None and not result.get(\"ok\")):\n", "	if False:\n"))
elif batch == "setup-undoes":
    # As 1.20.3 did: the simulation counts as dead when five tags read the same twice, and is then started from a clean state.
    edit(S + "setup/code.py", ("	before = MachineDemo.sim.beat()\n	for _i in range(SIM_WAIT_S * 10):\n		JThread.sleep(100)\n		if MachineDemo.sim.beat() != before:\n			return True\n	return False\n",
                               "	tags = [\"Robot/J1_deg\", \"Robot/J2_deg\", \"Robot/Lift_mm\", \"Robot/Vacuum_kPa\", \"Safety/AirPressure_kPa\"]\n	before = P.read(tags)\n	JThread.sleep(1400)\n	return P.read(tags) != before\n"),
         ("		if key == \"simulation\":\n			# Only", "		if False:\n			# Only"), ("	if enabled:\n		# The mode", "	if False:\n		# The mode"))
elif batch in ("mixed-rows", "mixed-lamps", "mixed-raw"):
    # The panel of Setup stays mixed: the message is new, and the rows, their lamps or the raw reply are those of the answer before.
    edit(S + "ui/code.py", {"mixed-rows": ("			line.getChild(\"N\").props.text = row[\"name\"]\n			line.getChild(\"S\").props.text = row[\"state\"]\n", ""),
                            "mixed-lamps": ("			lamp.backgroundColor = LAMPS.get(row[\"led\"], \"var(--md-ink-dim, #74808a)\")\n			lamp.opacity = 0 if row[\"led\"] == \"blank\" else 1\n", ""),
                            "mixed-raw": ("		panel.getChild(\"RawBox\").getChild(\"Raw\").props.text = answer[\"raw\"]\n", "")}[batch])
elif batch == "answers":
    # As 1.20.3 did: whichever command ends last writes the panel.
    edit(S + "ui/code.py", ("		if asked.count.get() == mine and not (opening and panel.getChild(\"Msg\").props.text):\n", "		if True:\n"))
elif batch == "setup-blind":
    # A simulation that is on is always said to run.
    edit(S + "setup/code.py", ("	if not _simRuns():\n", "	if False:\n"))
elif batch == "refused":
    edit(S + "setup/code.py", ("	if enabled is None:\n		raise Exception(SIM_UNREADABLE)\n", ""),
         ("		if key == \"simulation\":\n			# Only", "		if False:\n			# Only"))
    edit(S + "setup/code.py", ("		if said.isGood():\n			return\n		JThread.sleep(250)\n", "		return\n"))
elif batch == "plc":
    # As 1.20.1 did: Setup brings the simulation back switched on, and it writes whatever a tag is pointed at.
    edit(S + "setup/code.py", ("_tree(sim=new)", "_tree()"))
    edit(S + "sim/code.py", ("	mine = set(P.ours(paths))\n", "	mine = set(paths)\n"))
    edit(S + "api/code.py", ("	if len(mine) < len(paths):\n", "	if False:\n"), ("	if left:\n", "	if False:\n"))
    edit(V + "Cell3D/view.json", ('.valueSource}, \\"memory\\") = \\"memory\\"', '.valueSource}, \\"memory\\") != \\"\\"'))
    edit(S + "plant/code.py", ("	mine = ours(paths)\n", "	mine = paths\n"), ("	if not simOn():\n		raise NotDone(SIM_OFF)\n", ""))
elif batch == "simoff":
    # Switched off, the simulator goes on as if stopped, and nobody says that it is off.
    edit(S + "sim/code.py", ("	if not P.simOn():\n", "	if P.readOne(\"Line/SimEnabled\") is None:\n"))
    edit(S + "plant/code.py", ("is False and len(ours(paths)) == len(paths)", "is None"))
    edit(S + "setup/code.py", ('"off": key == "simulation" and P.readOne("Line/SimEnabled") is False', '"off": False'),
         ("	if _resource(\"alarm-journal\", JOURNAL) is not None:\n		return", "	if False:\n		return"),
         ("		return ok, why or (u\"profile '%s' was changed to a '%s' journal; left as it is\" % (JOURNAL, flavour))\n	try:", "		return False, u\"not DATASOURCE\"\n	try:"))
elif batch == "simoff-label":
    edit(V + "Overview/view.json", ("START LINE - simulation is off", "START LINE"))
elif batch == "paint":
    # The floor paint is lit by the room as well in HD, and so another colour there.
    page("cell3d", ("LK.mark   = new THREE.MeshLambertMaterial({ color: 0xf2b705,", "LK.mark   = new THREE[HD ? \"MeshStandardMaterial\" : \"MeshLambertMaterial\"]({ color: 0xf2b705,"))
elif batch == "labels":
    # The labels of the 3D page are drawn at their size, and not moved clear of the edge and of each other.
    page("cell3d", ("place(0, o.top - 4 - b.bottom);", ";"), ("Math.max(6 - b.left, 0) + Math.min(window.innerWidth - 6 - b.right, 0)", "0"))
elif batch == "plc-import":
    # The simulator runs whether or not Line/SimEnabled is there, and an operator's press is refused while it is off.
    edit(S + "sim/code.py", ("	if not P.simOn():\n", "	if False:\n"), ("	mine = set(P.ours(paths))\n", "	mine = set(paths)\n"))
    edit(S + "plant/code.py", (" is False and len(ours(paths)) == len(paths)", " is not True"))
elif batch in ("claims", "claims-new"):
    # A refused write, a missing tag and a simulation that is off are not told to anybody.
    edit(S + "plant/code.py", ("raise NotDone(", "return _quiet("),
         ("def mustWrite(mapping):\n", "def _quiet(why):\n	LOG.info(why)\n	return []\n\n\ndef mustWrite(mapping):\n"))
elif batch == "fixes":
    edit(S + "setup/code.py", ("		return fixFn()\n", '		return u""\n'))
elif batch in ("signin", "account"):
    if batch == "signin":
        edit(S + "ui/code.py", ("	if not session.props.auth.authenticated:\n		system.perspective.login()\n", "	if not session.props.auth.authenticated:\n"))
        os.remove(root + "/com.inductiveautomation.perspective/session-scripts/data.bin")
        os.remove(root + "/com.inductiveautomation.perspective/session-scripts/resource.json")
    else:
        edit(S + "ui/code.py", ("	names = [unicode(", "	names = [] and [unicode("))
elif batch == "upgrade":
    # It sets the machine's size back by itself, before anybody presses anything.
    edit(S + "sim/code.py", ("	try:\n		_tick()\n", "	try:\n		P.write({\"Config/Layers\": 5})\n		_tick()\n"))
    f = V + "Scene/view.json"
    d = json.load(open(f, encoding="utf-8"))
    d["custom"]["parts"].pop()
    json.dump(d, open(f, "w", encoding="utf-8"))
    edit(S + "ui/code.py", ("def _refused(why):\n", "def _refused(why):\n	return\n"))
    edit(S + "setup/code.py", ("	return _retrying(lambda: _addMissing(new))", "	return _retrying(_overwriteAll)"))
elif batch == "errors":
    # Nothing looks wrong: the pages only log an error.
    for x in ("cell3d", "cadview"):
        page(x, ("</body>", '<script>console.error("broken on purpose");</script></body>'))
elif batch == "edge":
    edit(S + "setup/code.py", ("not applicable on this edition - no SQL Bridge", "not set up"))
    edit(S + "cad/code.py", ('kind, items = "step", [(STEP_FILE[:-5], data)]', 'kind, items = "step", [(STEP_FILE[:-5], data[:-1])]'))
elif batch == "edge-restart":
    # Uploads go into a folder named for the time the gateway started.
    edit(S + "cad/code.py", ("	d = os.path.join(unicode(data), FOLDER)\n",
         "	from java.lang.management import ManagementFactory\n	d = os.path.join(unicode(data), FOLDER, unicode(ManagementFactory.getRuntimeMXBean().getStartTime()))\n"))
elif batch == "edge-project":
    edit(S + "cad/code.py", ("	d = os.path.join(unicode(data), FOLDER)\n", '	d = os.path.join(unicode(data), "projects", "Edge", FOLDER)\n'))
elif batch == "parity":
    f = V + "Scene/view.json"
    d = json.load(open(f, encoding="utf-8"))
    [p for p in d["custom"]["parts"] if p["name"] == "column"][0]["at"][1] += 0.05
    json.dump(d, open(f, "w", encoding="utf-8"))
elif batch == "overview":
    # The recorded binding is untouched; the variable behind it is not.
    edit(root + "/com.inductiveautomation.perspective/stylesheet/stylesheet.css", ("(112 - 208)) calc(124 + clamp(0, (r - 100) / 56, 1) * (56 - 124))", "(112 - 208)) calc(140 + clamp(0, (r - 100) / 56, 1) * (56 - 140))"))
elif batch == "hud":
    page("cell3d", (".pill.flt   { background: #3d1518; color: #ff8d92;", ".pill.flt   { background: #3d1518; color: #ff9d92;"))
elif batch == "a11y":
    # The account control in one header cannot be reached with Tab.
    f = V + "Alarms/view.json"
    d = json.load(open(f, encoding="utf-8"))
    bar = [c for c in d["root"]["children"] if c["meta"]["name"] == "TopBar"][0]
    del [c for c in bar["children"] if c["meta"]["name"] == "User"][0]["meta"]["tabIndex"]
    json.dump(d, open(f, "w", encoding="utf-8"))
elif batch == "setup":
    page("cell3d", ("NOT SET UP YET", "MACHINE DATA NOT LIVE"))
    edit(S + "setup/code.py", ("		_journalTagFix()\n", "		pass\n"), ("tagdata.tags(journalName(), sim)", "tagdata.tags(\"\", sim)"))
else:
    sys.exit("break.py: no batch " + batch)
