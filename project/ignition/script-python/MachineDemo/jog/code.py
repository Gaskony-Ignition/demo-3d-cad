"""
Hold-to-run jog of the lift. The bits may be a PLC's: a jog that was started is always ended,
whatever the tags read and whether the simulation is on or off.
"""

from java.lang import Boolean, Object, String, System as JSystem, Throwable
from java.lang.invoke import MethodHandleProxies, MethodHandles, MethodType
from java.util import Optional, UUID
from java.util.concurrent import ConcurrentHashMap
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


def _store(name):
	# In the gateway's globals, so that a project scan in the middle of a press does not lose it.
	store = system.util.getGlobals()
	if store.get("MachineDemo.jog." + name) is None:
		store["MachineDemo.jog." + name] = ConcurrentHashMap()
	return store["MachineDemo.jog." + name]


def _held():
	"""The jogs under way: {"session page": {"since": ms, "ending": why, or ""}}."""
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
	"""Write both bits False without reading them first; return what was refused, as text."""
	# A PLC tag reads its old value until the next poll, so what it reads now decides nothing.
	quals = system.tag.writeBlocking([P.tag(b) for b in BITS], [False, False])
	return ["%s: %s" % (b, q) for b, q in zip(BITS, quals) if not q.isGood()]


def start(component, direction):
	"""Start a jog for the page component is on: direction 1 is up, -1 is down."""
	key = _key(component)
	pressed = JSystem.currentTimeMillis()
	_lock(key).lock()
	try:
		if pressed - (_store("released").get(_button(component)) or 0) < AFTER_RELEASE_MS:
			return
		# Noted before the bit is written, so there is no moment when it is on and nobody knows.
		_held().put(key, {"since": pressed, "ending": ""})
		try:
			P.act({"Operator/SeekLift": False, BITS[0] if direction > 0 else BITS[1]: True})
		except (Exception, Throwable):
			_end(key, "it did not start")
			raise
	finally:
		_lock(key).unlock()


def stop(component):
	"""End the jog. Clears both bits every time; raise NotDone if they refuse and a jog was under way."""
	key = _key(component)
	_store("released").put(_button(component), JSystem.currentTimeMillis())
	_stop(key, "the button was let go")


def _stop(key, why):
	_lock(key).lock()
	try:
		under_way = _held().containsKey(key)
		bad = _end(key, why)
	finally:
		_lock(key).unlock()
	if bad and under_way:
		raise P.NotDone("The jog bit could not be cleared: %s. It is tried again twice a second. "
		                "Use the machine's own stop." % "; ".join(bad))


def lost(component):
	"""End the jog if this page has one: its button was greyed out, or its view was closed."""
	key = _key(component)
	if _held().containsKey(key):
		_stop(key, "its button was greyed out, or its view was closed")


def _end(key, why):
	"""Clear the bits; forget the jog only when they took it. Return what was refused."""
	bad = _clear()
	if not bad:
		_held().remove(key)
	elif _held().containsKey(key):
		_held().put(key, {"since": _held().get(key)["since"], "ending": why})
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
			if not why and not _pageThere(*key.split(" ")):
				why = "its page is gone"
			if not why and JSystem.currentTimeMillis() - jog["since"] > HOLD_MAX_S * 1000:
				why = "it was held for more than %.0f s" % HOLD_MAX_S
			# A press or a release that is being written has the lock: look again on the next tick.
			if why and _lock(key).tryLock():
				try:
					bad = _end(key, why)
				finally:
					_lock(key).unlock()
				LOG.warn("jog ended, because %s%s" % (why, ": REFUSED, %s" % "; ".join(bad) if bad else ""))
		_forget()
	except (Exception, Throwable) as e:
		LOG.warn("jog watch failed: %s" % e)


def _forget():
	"""Drop the notes of pages that have not touched a jog button for an hour."""
	old = JSystem.currentTimeMillis() - 3600000
	for button in list(_store("released").keySet()):
		key = button.rsplit(" ", 1)[0]
		if _store("released").get(button) < old and not _held().containsKey(key):
			_store("released").remove(button)
			_store("locks").remove(key)


def _pageThere(sessionId, pageId):
	"""Whether the browser page still has its connection to the gateway."""
	try:
		return bool(_connected(sessionId, pageId))
	except (Exception, Throwable) as e:
		# Not on this version of Perspective: a lost page's jog lasts until HOLD_MAX_S.
		LOG.warnf("cannot ask Perspective for page %s: %s", pageId, unicode(e))
		return True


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
	session = context.getSessionMonitor().findSession(UUID.fromString(sessionId))
	page = session.flatMap(asFunction(MethodHandles.insertArguments(findPage, 1, [pageId])))
	return page.map(asFunction(isConnected)).orElse(False)
