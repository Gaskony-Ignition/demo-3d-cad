def doPost(request, session):
	"""Test gateway only, never packaged: call a MachineDemo function, or read, write and break the demo's tags."""
	import traceback
	from java.lang import Throwable
	def plain(x):
		if hasattr(x, 'keys'):
			return dict((unicode(k), plain(x[k])) for k in x.keys())
		if isinstance(x, (list, tuple)) or hasattr(x, 'toArray'):
			return [plain(i) for i in x]
		return x if x is None or isinstance(x, (bool, int, long, float)) else unicode(x)
	body = request.get('postData') or {}
	try:
		if body.get('fn'):
			target = MachineDemo
			for name in body['fn'].split('.'):
				target = getattr(target, name)
			return {'json': {'ok': True, 'result': target(*(body.get('args') or []))}}
		P = MachineDemo.plant
		if body.get('everyAlarm'):
			return {'json': {'ok': True, 'result': [unicode(e.getSource()) for e in system.alarm.queryStatus()]}}
		if 'jogWritesFail' in body:
			# The jog's own tag writes throw, as they do when a provider goes away under them, until told otherwise.
			J = MachineDemo.jog
			class Broken(object):
				def __getattr__(self, name):
					return getattr(system, name)
			class Tag(object):
				def __getattr__(self, name):
					return getattr(system.tag, name)
				def writeBlocking(self, *args):
					raise Exception('the write was lost')
			broken = Broken()
			broken.tag = Tag()
			J.system = broken if body['jogWritesFail'] else system
		if body.get('jogOvertaken'):
			# The gateway runs a quick press and its release in the wrong order, and the press a good while later.
			class Thing(object):
				def __init__(self, **kw):
					self.__dict__.update(kw)
			from java.lang import Thread
			button = Thing(session=Thing(props=Thing(id='00000000-0000-0000-0000-000000000000')), page=Thing(props=Thing(pageId='test')),
				meta=Thing(name='JogUp'), props=Thing(enabled=True))
			MachineDemo.jog.stop(button, Thing(type='pointerup', buttons=0, timeStamp=body.get('released', 2000.0)))
			Thread.sleep(400)
			MachineDemo.jog.start(button, 1, Thing(button=0, isPrimary=True, timeStamp=body['jogOvertaken']))
			on = P.read([body['bit']])[0]
			MachineDemo.jog.lost(button)
			return {'json': {'ok': True, 'result': on}}
		if body.get('addUser'):
			name, password = body['addUser']
			user = system.user.getNewUser('default', name)
			user.set(user.Password, password)
			r = system.user.addUser('default', user)
			return {'json': {'ok': not r.getErrors(), 'error': unicode(list(r.getErrors())), 'result': None}}
		if body.get('exported'):
			# A file of the project as the gateway itself holds it, which is not always what lies in the folder.
			from com.inductiveautomation.ignition.gateway import IgnitionGateway
			from java.io import ByteArrayInputStream, ByteArrayOutputStream
			from java.lang import String
			from java.util.zip import ZipInputStream
			out = ByteArrayOutputStream()
			IgnitionGateway.get().getProjectManager().export(system.util.getProjectName(), out)
			zipped = ZipInputStream(ByteArrayInputStream(out.toByteArray()))
			entry = zipped.getNextEntry()
			while entry is not None and entry.getName() != body['exported']:
				entry = zipped.getNextEntry()
			return {'json': {'ok': entry is not None, 'error': 'not in the project', 'result': entry and unicode(String(zipped.readAllBytes(), 'UTF-8'))}}
		if body.get('scan'):
			system.project.requestScan()
		if body.get('stamps'):
			# When each tag was last written, in ms: a write of the same value moves it too.
			qvs = system.tag.readBlocking([P.tag(t) for t in body['stamps']])
			return {'json': {'ok': True, 'result': [q.timestamp.getTime() if q.timestamp else 0 for q in qvs]}}
		if body.get('journalType'):
			S = MachineDemo.setup
			if body['journalType'] == 'LOCAL':
				S._upsert('alarm-journal', S.JOURNAL, S.JOURNAL_CONFIG_LOCAL, 'Changed by its user')
			return {'json': {'ok': True, 'result': unicode(S._config(S._resource('alarm-journal', S.JOURNAL))['profile']['type'])}}
		if body.get('shelved'):
			return {'json': {'ok': True, 'result': [unicode(a.getPath()) for a in system.alarm.getShelvedPaths()]}}
		if body.get('unshelve'):
			held = [unicode(a.getPath()) for a in system.alarm.getShelvedPaths()]
			if held:
				system.alarm.unshelve(held)
		if body.get('ackAll'):
			ids = [str(e.getId()) for e in system.alarm.queryStatus(source=['prov:%s:/tag:*' % P.PROVIDER], state=['ActiveUnacked', 'ClearUnacked'])]
			if ids:
				system.alarm.acknowledge(ids, 'test gateway', 'test')
		if body.get('configured'):
			# The tag's own configuration, as plain JSON.
			cfg = system.tag.getConfiguration(P.tag(body['configured']), bool(body.get('deep')))[0]
			return {'json': {'ok': True, 'result': plain(cfg)}}
		if body.get('configure'):
			c = body['configure']
			prov = c.get('provider') or P.PROVIDER
			q = system.tag.configure('[%s]%s' % (prov, c.get('parent') or ''), c['tags'], c.get('policy') or 'm')
			return {'json': {'ok': all(x.isGood() for x in q), 'error': unicode([unicode(x) for x in q]), 'result': None}}
		if body.get('deleteTags'):
			system.tag.deleteTags([P.tag(t) for t in body['deleteTags']])
		if body.get('addProvider'):
			MachineDemo.setup._upsert('tag-provider', body['addProvider'], MachineDemo.setup.TAG_PROVIDER_CONFIG, 'Not the demo: made by a test')
		if body.get('deleteResource'):
			typeId, name = body['deleteResource']
			res = MachineDemo.setup._resource(typeId, name)
			system.config.delete(moduleId='ignition', typeId=typeId, name=name, signature=res.getSignature(), actor='test')
		if body.get('write'):
			P.write(body['write'])
		return {'json': {'ok': True, 'values': P.read(list(body['read'])) if body.get('read') else []}}
	except (Exception, Throwable):
		return {'json': {'ok': False, 'error': traceback.format_exc()}}
