def doDelete(request, session):
	"""Refuse with 405: this route only reads."""
	request['servletResponse'].setStatus(405)
	return {'json': {'ok': False, 'error': 'writes are not accepted over HTTP; use the Setup screen or the Designer Script Console'}}
