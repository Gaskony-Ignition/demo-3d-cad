"""
Hold-to-run jog of the lift, by mouse, finger or pen. The bits may be a PLC's: a jog that was started is
always ended, whatever the tags read and whether the simulation is on or off; and nothing but a press and
the end of its own jog writes them. When in doubt the lift stays still.
"""

from java.lang import Boolean, Integer, Object, String, System as JSystem, Throwable
from java.lang.invoke import MethodHandleProxies, MethodHandles, MethodType
from java.util import Optional, UUID
from java.util.concurrent import ConcurrentHashMap
from java.util.concurrent.atomic import AtomicReference
from java.util.concurrent.locks import ReentrantLock
from java.util.function import Function

P = MachineDemo.plant
LOG = system.util.getLogger("MachineDemo.jog")

BITS = ["Robot/JogUp", "Robot/JogDown"]

# The longest one press may last, s.
HOLD_MAX_S = 30.0

# A press that arrives this soon after a release of the same button does not start a jog, ms. Perspective runs the
# scripts of a quick press and its release side by side, in either order: when it cannot be known
# which came last, the lift stays still.
AFTER_RELEASE_MS = 250

# How late the gateway may get to a release whose page is being loaded again, ms.
LOAD_MARGIN_MS = 1000


def _store(name):
	# In the gateway's globals, so that a project scan in the middle of a press does not lose it.
	# In one step: two scripts that are the first to ask must not get one each.
	return system.util.getGlobals().setdefault("MachineDemo.jog." + name, ConcurrentHashMap())


def _held():
	"""The jogs under way: {"session page": {"since": ms, "ending": why, or "", "on": _connection()}}."""
	return _store("held")


def _lock(key):
	"""One page's presses and releases take turns, so that a release is never overtaken by its press."""
	locks = _store("locks")
	locks.putIfAbsent(key, ReentrantLock())
	return locks.get(key)


def _key(component):
	return "%s %s" % (component.session.props.id, component.page.props.pageId)


def _button(component):
	# By button: on a touch panel, going from one to the other leaves the first as the second is pressed.
	return "%s %s" % (_key(component), component.meta.name)


def _clear():
	"""Write both bits False without reading them first; return what was refused or failed, as text."""
	# A PLC tag reads its old value until the next poll, so what it reads now decides nothing.
	try:
		quals = system.tag.writeBlocking([P.tag(b) for b in BITS], [False, False])
	except (Exception, Throwable) as e:
		# Nobody knows what arrived: the same as refused, so it is tried again.
		return ["%s: the write failed, %s" % (" and ".join(BITS), e)]
	return ["%s: %s" % (b, q) for b, q in zip(BITS, quals) if not q.isGood()]


def start(component, direction, event):
	"""A press on a jog button: start a jog for the page component is on, 1 is up and -1 is down.

	event: the button's onPointerDown, which a mouse, a finger and a pen all give."""
	key = _key(component)
	pressed = JSystem.currentTimeMillis()
	lock = _lock(key)
	lock.lock()
	try:
		if _held().containsKey(key):
			# A second finger or button, or a jog whose end was refused: end it, and start nothing.
			_stop(key, "something else was pressed")
			return
		if event.button != 0 or not event.isPrimary or not component.props.enabled:
			return
		if _released(component, pressed, event):
			LOG.info("a press of %s was not taken: it came with a release" % component.meta.name)
			return
		if [k for k in list(_held().keySet()) if (_held().get(k) or {}).get("ending")]:
			raise P.NotDone("An earlier jog has not been cleared yet. It is tried again twice a second. "
			                "Use the machine's own stop.")
		# Noted before the bit is written, so there is no moment when it is on and nobody knows.
		_held().put(key, {"since": pressed, "ending": "", "on": _connection(*key.split(" "))})
		try:
			P.act({"Operator/SeekLift": False, BITS[0] if direction > 0 else BITS[1]: True})
		except (Exception, Throwable):
			_end(key, "it did not start")
			raise
	finally:
		lock.unlock()


def _released(component, pressed, event):
	"""Whether the button was let go just before this press, or after it: its release may have been the quicker one."""
	last = _store("releases").get(_button(component))
	if last is None:
		return False
	ago = pressed - last["at"]
	# The browser's own clock says which came first. It counts from when the page was loaded: a page that is
	# younger than the last release was loaded again since, and its times say nothing about that release.
	return ago < AFTER_RELEASE_MS or ago + LOAD_MARGIN_MS < event.timeStamp <= last["stamp"]


def stop(component, event):
	"""End this page's jog, if it has one. Raise NotDone if the bits refuse to be cleared."""
	# A pointer that only passes over the button leaves it with nothing pressed.
	if event.buttons or event.type != "pointerleave":
		_store("releases").put(_button(component), {"at": JSystem.currentTimeMillis(), "stamp": event.timeStamp})
	_stop(_key(component), "the button was let go")


def other(component, event):
	"""Something was pressed on the page: a second finger or another mouse button ends its jog."""
	# Only a pointer event says whether it is the first finger; a mouse event does not.
	if event.button != 0 or not getattr(event, "isPrimary", True):
		_stop(_key(component), "a second finger or button was pressed")


def lost(component):
	"""End this page's jog, if it has one: its button was greyed out, or its view was closed."""
	_stop(_key(component), "its button was greyed out, or its view was closed")


def _stop(key, why):
	"""End the jog of a page that has one; of a page that has none, write nothing."""
	# Looked up under the lock: a press that is being written has noted its jog by the time this gets in.
	lock = _lock(key)
	lock.lock()
	try:
		bad = _end(key, why) if _held().containsKey(key) else []
	finally:
		lock.unlock()
	if bad:
		raise P.NotDone("The jog bit could not be cleared: %s. It is tried again twice a second. "
		                "Use the machine's own stop." % "; ".join(bad))


def _end(key, why):
	"""Clear the bits; forget the jog only when they took it. Return what was refused."""
	bad = _clear()
	if not bad:
		_held().remove(key)
	elif _held().containsKey(key):
		_held().put(key, dict(_held().get(key), ending=why))
	return bad


def watch():
	"""End every jog whose page is gone, that has lasted too long, or whose end was refused (CellSim timer)."""
	# Nothing is written unless a jog was started here and has not been ended.
	try:
		for key in list(_held().keySet()):
			jog = _held().get(key)
			if jog is None:
				continue
			why = jog["ending"]
			if not why and not _sameConnection(jog.get("on"), _connection(*key.split(" "))):
				why = "its page is gone, or was loaded again"
			if not why and JSystem.currentTimeMillis() - jog["since"] > HOLD_MAX_S * 1000:
				why = "it was held for more than %.0f s" % HOLD_MAX_S
			# A press or a release that is being written has the lock: look again on the next tick.
			lock = _lock(key)
			if why and lock.tryLock():
				try:
					bad = _end(key, why)
				finally:
					lock.unlock()
				LOG.warn("jog ended, because %s%s" % (why, ": REFUSED, %s" % "; ".join(bad) if bad else ""))
		_forget()
	except (Exception, Throwable) as e:
		LOG.warn("jog watch failed: %s" % e)


def _forget():
	"""Drop the notes of pages that have not touched a jog button for an hour."""
	old = JSystem.currentTimeMillis() - 3600000
	for button in list(_store("releases").keySet()):
		key = button.rsplit(" ", 1)[0]
		if _store("releases").get(button)["at"] < old and not _held().containsKey(key):
			_store("releases").remove(button)
			_store("locks").remove(key)


def _sameConnection(then, now):
	# A page that is loaded again keeps its id, and the release of its button may never have been sent.
	return now is None or (now != 0 and then in (None, now))


def _connection(sessionId, pageId):
	"""Which connection to the gateway the browser page has: a number, 0 if it has none, None if nobody can tell."""
	try:
		return _connected(sessionId, pageId)
	except (Exception, Throwable) as e:
		# Not on this version of Perspective: a lost page's jog lasts until HOLD_MAX_S.
		LOG.warnf("cannot ask Perspective for page %s: %s", pageId, unicode(e))
		return None


def _connected(sessionId, pageId):
	# Perspective says when a page's connection is gone only to its own Java classes: its script
	# functions list the page until it times out, a minute later. Its classes cannot be imported
	# here, and a session handed to a script is wrapped, so the two questions are asked in Java.
	from com.inductiveautomation.ignition.gateway import IgnitionGateway
	gateway = IgnitionGateway.get()
	hook = gateway.getModuleManager().getModule("com.inductiveautomation.perspective").getHook()
	loader = Object.getClass(hook).getClassLoader()

	def named(name):
		return loader.loadClass("com.inductiveautomation.perspective.gateway." + name)

	def asFunction(handle):
		return MethodHandleProxies.asInterfaceInstance(Function, handle)

	context = [m for m in named("api.PerspectiveContext").getMethods() if m.getName() == "get"][0].invoke(None, [gateway])
	java = MethodHandles.publicLookup()
	findPage = java.findVirtual(named("session.InternalSession"), "findPage", MethodType.methodType(Optional, String))
	isConnected = java.findVirtual(named("model.PageModel"), "isConnected", MethodType.methodType(Boolean.TYPE))
	field = named("model.PageModel").getDeclaredField("channel")
	field.setAccessible(True)
	inside = java.findVirtual(AtomicReference, "get", MethodType.methodType(Object))
	number = java.findStatic(JSystem, "identityHashCode", MethodType.methodType(Integer.TYPE, Object))
	session = context.getSessionMonitor().findSession(UUID.fromString(sessionId))
	page = session.flatMap(asFunction(MethodHandles.insertArguments(findPage, 1, [pageId])))
	if not page.map(asFunction(isConnected)).orElse(False):
		return 0
	return page.map(asFunction(java.unreflectGetter(field))).map(asFunction(inside)).map(asFunction(number)).orElse(0)
