def handleTimerEvent():
	"""End lost jogs, run one cell simulation step and publish the alarm summary tags (500 ms, shared thread, fixed delay)."""
	MachineDemo.jog.watch()
	MachineDemo.sim.tick()
	MachineDemo.ui.publishAlarms()
