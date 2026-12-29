def doPost(request, session):
	"""Test gateway only, never packaged: call a MachineDemo function, or read or write the demo's tags."""
	import traceback
	from java.lang import Throwable
	body = request.get('postData') or {}
	try:
		if body.get('fn'):
			target = MachineDemo
			for name in body['fn'].split('.'):
				target = getattr(target, name)
			return {'json': {'ok': True, 'result': target(*(body.get('args') or []))}}
		if body.get('shelved'):
			return {'json': {'ok': True, 'result': [unicode(a.getPath()) for a in system.alarm.getShelvedPaths()]}}
		P = MachineDemo.plant
		if body.get('unshelve'):
			held = [unicode(a.getPath()) for a in system.alarm.getShelvedPaths()]
			if held:
				system.alarm.unshelve(held)
		if body.get('ackAll'):
			ids = [str(e.getId()) for e in system.alarm.queryStatus(source=['prov:%s:/tag:*' % P.PROVIDER], state=['ActiveUnacked', 'ClearUnacked'])]
			if ids:
				system.alarm.acknowledge(ids, 'test gateway', 'test')
		if body.get('configured'):
			cfg = system.tag.getConfiguration(P.tag(body['configured']), False)[0]
			return {'json': {'ok': True, 'result': cfg.get('value')}}
		if body.get('write'):
			P.write(body['write'])
		return {'json': {'ok': True, 'values': P.read(list(body['read'])) if body.get('read') else []}}
	except (Exception, Throwable):
		return {'json': {'ok': False, 'error': traceback.format_exc()}}
