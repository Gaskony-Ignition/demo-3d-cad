"""
Event handlers and script transforms for the Machine views, called from one-line view scripts.
"""

from java.lang import Throwable
from java.util.concurrent import ConcurrentHashMap
from java.util.concurrent.atomic import AtomicLong
from java.util.concurrent.locks import ReentrantLock


def _isDict(v):
	"""True if v has keys()."""
	try:
		v.keys()
		return True
	except Throwable:
		return False
	except:
		return False


def _isList(v):
	"""True if v is a sized iterable that is neither a dict nor a string."""
	if _isDict(v) or isinstance(v, basestring):
		return False
	try:
		len(v)
		iter(v)
		return True
	except:
		return False


def _led(ok):
	"""Lamp state for an ok value: na, ok or bad."""
	if ok is None:
		return "na"
	if ok:
		return "ok"
	return "bad"


def _pick(it, keys):
	"""The first of keys that holds a non-empty value in it, or None."""
	for k in keys:
		v = it.get(k)
		if v is not None and str(v) != "":
			return v
	return None


def _one(it):
	"""One console row from a result item."""
	if _isDict(it):
		nm = _pick(it, ("title", "name", "item", "step", "label", "key"))
		ok = None if it.get("off") else _pick(it, ("ok", "present", "done", "installed", "healthy"))
		st = _pick(it, ("detail", "state", "status", "message", "value"))
		if st is None:
			if ok is None:
				st = ""
			elif ok:
				st = "OK"
			else:
				st = "MISSING"
		if nm is None:
			nm = ""
		return {"name": str(nm), "state": str(st), "led": _led(ok)}
	return {"name": str(it), "state": "", "led": "na"}


def _findList(d, depth):
	"""The first list in d, searched to four levels."""
	if depth > 4:
		return None
	if _isList(d):
		return d
	if not _isDict(d):
		return None
	for k in ("items", "checks", "rows", "results", "steps"):
		if _isList(d.get(k)):
			return d.get(k)
	for k in d.keys():
		r = _findList(d.get(k), depth + 1)
		if r is not None:
			return r
	return None


def _flatten(d):
	"""One console row per leaf of a nested dict, keys sorted."""
	rows = []
	if not _isDict(d):
		return rows
	keys = [str(k) for k in d.keys()]
	keys.sort()
	for k in keys:
		v = d.get(k)
		if _isDict(v):
			rows.extend(_flatten(v))
		elif _isList(v):
			rows.append({"name": k, "state": "%d entries" % len(v), "led": "na"})
		else:
			txt = str(v)
			ok = None
			if v is True or txt.lower() in ("ok", "true", "yes", "ready", "installed"):
				ok = True
			elif v is False or txt.lower() in ("false", "no", "missing", "error", "failed"):
				ok = False
			rows.append({"name": k, "state": txt, "led": _led(ok)})
	return rows


def _rowify(d):
	"""Console rows from a result: its first list if it has one, else its leaves."""
	lst = _findList(d, 0)
	if lst:
		return [_one(it) for it in lst]
	return _flatten(d)


def _verdict(key, result):
	"""The console's one line: OK, or FAILED and the names of the rows that are not right."""
	if not _isDict(result):
		return "%s -> OK" % key
	names = [i["title"] for i in (result.get("items") or []) if not i.get("ok")]
	# Decoded from JSON, a false is not Python's own False.
	if result.get("errors") or (result.get("ok") is not None and not result.get("ok")):
		return "%s -> FAILED: %s" % (key, ", ".join(names) or "; ".join(result.get("errors") or []))
	note = result.get("note")
	return "%s -> OK; %s" % (key, note) if note else "%s -> OK" % key


def consoleResult(key, call, rows=8, noteOverflow=True):
	"""Run a Setup console command in-process; return the {msg, raw, rows} its panel shows, padded to rows."""
	out = {"msg": "", "raw": "", "rows": []}
	try:
		# The JSON round trip hands _rowify() the same object the HTTP route returns.
		data = system.util.jsonDecode(system.util.jsonEncode({"ok": True, key: call()}))
		out["msg"] = _verdict(key, data.get(key))
		if data is None:
			out["raw"] = ""
		else:
			try:
				errors = data[key].get("errors") if _isDict(data.get(key)) else None
				out["raw"] = (u"".join([u"%s\n" % e for e in errors or []]) + system.util.jsonEncode(data, 1))[:1400]
			except:
				out["raw"] = str(data)[:1400]
			out["rows"] = _rowify(data)
	except Throwable as e:
		out["msg"] = "%s -> FAILED" % key
		out["raw"] = str(e)[:1400]
	except Exception as e:
		out["msg"] = "%s -> FAILED" % key
		out["raw"] = str(e)[:1400]
	# The view has a fixed number of rows; one bound past the list shows a "null" error box.
	lst = out["rows"]
	extra = len(lst) - rows
	while len(lst) < rows:
		lst.append({"name": "", "state": "", "led": "blank"})
	if noteOverflow and extra > 0:
		out["msg"] = "%s (+%d not shown)" % (out["msg"], extra)
	out["rows"] = lst[:rows]
	return out


# What was asked on each open page.
_ASKED = ConcurrentHashMap()

LAMPS = {"ok": "var(--md-run, #46d07c)", "bad": "var(--md-fault, #f0565e)"}


def ask(component, key, call, opening=False):
	"""Run a Setup console command and show its answer, unless something was asked after it.

	opening: the check that the page runs by itself. It gives way to anything a person asked.
	"""
	# Perspective runs the scripts of one page side by side, so the last to end is not the last asked.
	if _ASKED.size() > 500:
		_ASKED.clear()
	page = "%s %s" % (component.session.props.id, component.page.props.pageId)
	_ASKED.putIfAbsent(page, _Asked())
	asked = _ASKED.get(page) or _Asked()
	mine = asked.count.get() if opening else asked.count.incrementAndGet()
	answer = consoleResult(key, call)
	panel = component.view.rootContainer.getChild("Body").getChild("Left").getChild("Status").getChild("Body")
	asked.lock.lock()
	try:
		if asked.count.get() == mine and not (opening and panel.getChild("Msg").props.text):
			_showAnswer(panel, answer)
	finally:
		asked.lock.unlock()


class _Asked(object):
	"""The questions of one open page: how many there were, and whose turn it is to write the answer."""

	def __init__(self):
		self.count = AtomicLong()
		self.lock = ReentrantLock()


def _showAnswer(panel, answer):
	"""Put one answer on the Setup panel, so that the browser never draws parts of two."""
	# Changes reach the browser in the order they are made, in a bundle every tenth of a second. An answer can
	# fall in two bundles, so the panel is out of sight from before the first change until after the last.
	panel.props.style.visibility = "hidden"
	try:
		panel.getChild("Msg").props.text = answer["msg"]
		panel.getChild("RawBox").getChild("Raw").props.text = answer["raw"]
		for i, row in enumerate(answer["rows"]):
			line = panel.getChild("R%d" % i)
			line.getChild("N").props.text = row["name"]
			line.getChild("S").props.text = row["state"]
			lamp = line.getChild("L").props.style
			lamp.backgroundColor = LAMPS.get(row["led"], "var(--md-ink-dim, #74808a)")
			lamp.opacity = 0 if row["led"] == "blank" else 1
	finally:
		panel.props.style.visibility = "visible"


def _do(call, *args):
	"""call(*args); if it could not be done, open a popup that says why."""
	try:
		call(*args)
	except MachineDemo.plant.NotDone as e:
		_refused(unicode(e))
	except (Throwable, Exception) as e:
		MachineDemo.plant.LOG.warn("%s failed: %s" % (getattr(call, "__name__", call), e))
		_refused(u"It did not work: %s" % e)


def _request(mapping):
	"""Write what the operator asked the machine for."""
	_do(MachineDemo.plant.act, mapping)


def setSimSpeed(speed):
	"""Set the simulation's speed; 20x and 60x are past what api.setSpeed allows, on purpose."""
	_do(MachineDemo.plant.mustWrite, {"Line/SimSpeed": float(speed)})


def setSimulation(on):
	"""SIMULATION ON and OFF."""
	if on:
		_do(MachineDemo.plant.mustWrite, {"Line/SimEnabled": True})
	else:
		_do(MachineDemo.sim.switchOff)


def setFault(name, on):
	"""INJECT and CLEAR for one fault."""
	_do(MachineDemo.api.setFault, name, on)


def clearAllFaults():
	"""Clear every injected fault and the robot's fault bit and text."""
	mapping = dict(("Faults/%s" % n, False) for n in MachineDemo.plant.FAULTS)
	mapping.update({"Robot/Fault": False, "Robot/FaultText": ""})
	_do(_clearFaults, mapping)


def _clearFaults(mapping):
	left = MachineDemo.plant.simWrite(mapping)
	if left:
		raise MachineDemo.plant.NotDone("Cleared, except what is pointed at something else: %s" % ", ".join(left))


def setGeometry(preset):
	"""One of the three geometry presets."""
	_do(MachineDemo.api.setGeometry, preset)


def setMode(mode):
	"""TAKE MANUAL and BACK TO AUTO."""
	mapping = {"Line/Mode": mode}
	if mode == "Auto":
		mapping.update({"Robot/JogUp": False, "Robot/JogDown": False})
	_request(mapping)


def resetAxis():
	"""Clear the robot's fault."""
	_request({"Robot/Fault": False, "Robot/FaultText": "", "Faults/RobotAxisFault": False})


def setGripper(closed, vacuum=None):
	"""Cups down or up, and the vacuum in kPa if given."""
	mapping = {"Robot/GripperClosed": bool(closed)}
	if vacuum is not None:
		mapping["Robot/Vacuum_kPa"] = float(vacuum)
	_request(mapping)


def _refused(why):
	system.perspective.openPopup("notDone", "Machine/NotDone", title="Not done", modal=True, params={"why": why},
	                             showCloseIcon=True, draggable=False, resizable=False, viewportBound=True,
	                             position={"width": 420, "height": 210})


def startLine():
	"""Release every stop the operator has set and put the line in Auto."""
	mapping = MachineDemo.plant.operatorRelease()
	mapping["Line/Mode"] = "Auto"
	_request(mapping)


def stopLine():
	"""Stop the line until startLine()."""
	_request({"Operator/LineStopped": True})


def stopZone(zone, stopped):
	"""Stop one zone ("Z1".."Z8"), or let it run again."""
	_request({"Operator/%sStopped" % zone: bool(stopped)})


def setMotors(on):
	"""Switch the robot's motors on or off."""
	_request({"Operator/MotorsOff": not on})


def ejectPallet(station):
	"""Take the pallet on one station away and leave an empty one."""
	_request({"Operator/Eject%d" % station: True})


def seekLift(target):
	"""Move the lift to a position in mm; a jog, a stop or an open interlock cancels it."""
	_request({"Robot/JogUp": False, "Robot/JogDown": False,
	          "Operator/SeekTo_mm": float(target), "Operator/SeekLift": True})


def stopMotion():
	"""Stop the lift where it is."""
	_do(_stopMotion)


def _stopMotion():
	# Each bit by itself: one that is missing or refuses must not keep the others from being cleared.
	P = MachineDemo.plant
	paths = ["Robot/JogUp", "Robot/JogDown", "Operator/SeekLift"]
	quals = system.tag.writeBlocking([P.tag(p) for p in paths], [False] * len(paths))
	bad = ["%s: %s" % (p, q) for p, q in zip(paths, quals) if not q.isGood() and system.tag.exists(P.tag(p))]
	if bad:
		raise P.NotDone("Not everything was stopped. %s" % "; ".join(bad))
	P.act(dict((p, False) for p in paths))


def jogStart(component, direction, event):
	"""A press on a hold-to-run jog button: direction 1 is up, -1 is down."""
	_do(MachineDemo.jog.start, component, direction, event)


def jogStop(component, event):
	"""The jog button was let go, or the pointer left it."""
	_do(MachineDemo.jog.stop, component, event)


def jogOther(component, event):
	"""Anything pressed on the page, which ends a jog if it is a second finger or button."""
	_do(MachineDemo.jog.other, component, event)


def jogLost(component):
	"""The jog button was greyed out while it may have been held."""
	_do(MachineDemo.jog.lost, component)


def alarmMessages(evts):
	"""The Manual view's 20 message rows from liveAlarms() rows: standing alarms, else one "Cell healthy" row, padded with blanks."""
	rows = []
	for a in evts:
		txt = str(a.get("label") or a.get("name") or "Alarm")
		if txt.startswith("Palletiser / "):
			txt = txt[13:]
		if not a.get("acked"):
			txt = txt + "  (unacked)"
		elif not a.get("active"):
			txt = txt + "  (cleared)"
		rows.append({"time": str(a.get("time") or ""), "level": str(a.get("priority") or "").upper(), "text": txt})
	rows = rows[:20]
	if not rows:
		rows.append({"time": system.date.format(system.date.now(), "HH:mm:ss"), "level": "INFO", "text": "Cell healthy - no alarms standing"})
	while len(rows) < 20:
		rows.append({"time": "", "level": "", "text": ""})
	return rows


def alarmTotals(rows):
	"""liveAlarms() rows counted by priority, plus total, active and unacked."""
	out = {"Critical": 0, "High": 0, "Medium": 0, "Low": 0, "Diagnostic": 0, "total": 0, "active": 0, "unacked": 0}
	for a in rows:
		pri = str(a.get("priority") or "Low")
		if pri not in out:
			pri = "Low"
		out[pri] = out[pri] + 1
		out["total"] = out["total"] + 1
		if a.get("active"):
			out["active"] = out["active"] + 1
		if not a.get("acked"):
			out["unacked"] = out["unacked"] + 1
	return out


def alarmBanner(rows):
	"""The Overview alarm bar from liveAlarms() rows: text, counts and colours for the most urgent one."""
	out = {"text": "No active alarms on this machine", "sub": "0 alarms - 0 unacknowledged", "colour": "var(--md-ink-quiet, #8b98a3)", "bg": "var(--md-panel, #1d232a)", "border": "var(--md-line, #2c343d)", "time": "", "n": 0, "active": 0}
	if not rows:
		return out
	order = {"Diagnostic": 0, "Low": 1, "Medium": 2, "High": 3, "Critical": 4}
	best = None
	bestscore = -1
	bestpri = 0
	unacked = 0
	active = 0
	for a in rows:
		if not a.get("acked"):
			unacked = unacked + 1
		pri = order.get(str(a.get("priority") or "Low"), 1)
		if a.get("active"):
			active = active + 1
			score = 100 + pri * 2
		else:
			score = pri * 2
		if not a.get("acked"):
			score = score + 1
		if score > bestscore:
			bestscore = score
			bestpri = pri
			best = a
	if best is None:
		return out
	lbl = str(best.get("label") or "")
	nm = str(best.get("name") or "Alarm")
	if not lbl:
		lbl = nm
	st = str(best.get("state") or "")
	colour = "var(--md-info, #6cc4e8)"
	bg = "var(--md-panel, #1d232a)"
	border = "var(--md-line, #2c343d)"
	if bestpri >= 3:
		colour = "var(--md-fault-ink, #ff8d92)"
		bg = "var(--md-fault-bg-2, #2e1a1d)"
		border = "var(--md-fault-line, #c2444c)"
	elif bestpri == 2:
		colour = "var(--md-warn, #eebf5e)"
		bg = "var(--md-warn-bg-2, #2b2418)"
		border = "var(--md-warn-line, #7d6427)"
	if not best.get("active"):
		# A cleared alarm is amber until acknowledged, then quiet: it wants attention, not action.
		bg = "var(--md-panel, #1d232a)"
		border = "var(--md-line, #2c343d)"
		if best.get("acked"):
			colour = "var(--md-ink-quiet, #8b98a3)"
		else:
			colour = "var(--md-warn, #eebf5e)"
	out["text"] = lbl + "  -  " + st
	out["sub"] = "%d alarms - %d active - %d unacknowledged" % (len(rows), active, unacked)
	out["colour"] = colour
	out["bg"] = bg
	out["border"] = border
	out["time"] = str(best.get("time") or "")
	out["n"] = len(rows)
	out["active"] = active
	return out


ALARM_TAGS = ["Line/AlarmTotals", "Line/AlarmMessages", "Line/AlarmBanner"]

_published = {"values": None, "at": 0}


def publishAlarms():
	"""Write the Alarms counts, Manual message rows and Overview banner to their tags from one alarm query."""
	try:
		rows = MachineDemo.plant.liveAlarms()
		vals = [alarmTotals(rows), alarmMessages(rows), alarmBanner(rows)]
		now = system.date.toMillis(system.date.now())
		enc = system.util.jsonEncode(vals)
		# Rewritten every 10 s even when unchanged: a re-run setup resets the tags to their defaults.
		if enc == _published["values"] and now - _published["at"] < 10000:
			return
		if MachineDemo.plant.writePaths(ALARM_TAGS, [system.util.jsonEncode(v) for v in vals]) == len(ALARM_TAGS):
			_published["values"] = enc
			_published["at"] = now
	except (Exception, Throwable) as e:
		MachineDemo.plant.LOG.warn("publishAlarms failed: %s" % e)


def simCommand(custom, call, *args):
	"""Run a CAD sim-alarm command and report the outcome in the CadSim view's custom props."""
	try:
		call(*args)
	except (Throwable, Exception) as e:
		custom.status = u"Failed: %s" % e
		custom.ok = False
		return
	custom.status = u""
	custom.ok = True
	custom.rev = (custom.rev or 0) + 1


def simRaise(custom):
	"""Raise a simulated alarm on the CadSim view's chosen part and report the slot used."""
	try:
		slot = MachineDemo.cad.simRaise(custom.part, custom.priority)
	except (Throwable, Exception) as e:
		custom.status = u"Not raised: %s" % e
		custom.ok = False
		return
	custom.status = u"%s alarm raised on %s (slot %d)." % (custom.priority, custom.part, slot)
	custom.ok = True
	custom.rev = (custom.rev or 0) + 1


def uploadModel(custom, upload):
	"""Store an uploaded CAD file under the CadModels view's name; return the cadModelChanged payload, or None."""
	name = custom.name
	try:
		r = MachineDemo.cad.save(upload.name, upload.getBytes(), name)
	except (Throwable, Exception) as e:
		custom.status = u"Not stored: %s" % e
		custom.ok = False
		return None
	custom.status = u"%s %s - %s, %d part file(s). It is showing now." % (
		r["name"], "replaced" if r["replaced"] else "stored", r["kind"].upper(), r["parts"])
	custom.ok = True
	custom.rev = (custom.rev or 0) + 1
	custom.name = ""
	return {"model": r["name"]}


def deleteModel(custom):
	"""Delete the chosen uploaded model on the second press; return the cadModelChanged payload, or None."""
	name = custom.delModel
	if not name:
		custom.status = u"Choose an uploaded model to delete."
		custom.ok = False
		return None
	if custom.armed != name:
		custom.armed = name
		return None
	try:
		MachineDemo.cad.delete(name)
	except (Throwable, Exception) as e:
		custom.status = u"Not deleted: %s" % e
		custom.ok = False
		return None
	custom.armed = ""
	custom.status = u"%s deleted." % name
	custom.ok = True
	custom.rev = (custom.rev or 0) + 1
	custom.delModel = None
	return {"deleted": name}


def applyModelChange(custom, payload):
	"""Follow a cadModelChanged message on the CAD page: show the new model, or the built-in one if ours was deleted."""
	custom.rev = (custom.rev or 0) + 1
	if payload.get('deleted') and custom.model == payload['deleted']:
		custom.model = '_builtin'
	elif payload.get('model'):
		custom.model = payload['model']



def webdevUrl(resource, query):
	"""Path to this project's WebDev resource with query appended; works under any project name."""
	return "/system/webdev/" + system.project.getProjectName() + "/" + resource + query


def account(session):
	"""The header's account control: sign in, or the account popup for whoever is signed in."""
	if not session.props.auth.authenticated:
		system.perspective.login()
		return
	system.perspective.togglePopup("account", "Machine/Account", title="Account", modal=False,
	                               showCloseIcon=False, draggable=False, resizable=False,
	                               overlayDismiss=True, viewportBound=True,
	                               position={"right": 12, "top": 64, "width": 280, "height": 190})


def accountRoles(roles):
	"""The signed-in user's roles as one line."""
	names = [unicode(getattr(r, "value", r)) for r in (roles or [])]
	return u", ".join(names) or u"no role"


def rebuildTags(custom):
	"""Rebuild every tag from the RebuildTags popup and show what was done there."""
	try:
		custom.reply = MachineDemo.setup.rebuildTags()
	except (Throwable, Exception) as e:
		custom.reply = u"Not rebuilt: %s" % e
