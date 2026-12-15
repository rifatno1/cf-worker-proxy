export function setCorsHeaders(
	mainRequestHeaders: Headers,
	mainResponseHeaders: Headers
): void {
	const origin = mainRequestHeaders.get('Origin') ?? '*'
	mainResponseHeaders.set('Access-Control-Allow-Origin', origin)
	if (origin !== '*') {
		mainResponseHeaders.set('Access-Control-Allow-Credentials', 'true')
		mainResponseHeaders.append('Vary', 'Origin')
	}
	if (mainRequestHeaders.get('X-Expose-Headers')) {
		mainResponseHeaders.set(
			'Access-Control-Expose-Headers',
			mainRequestHeaders.get('X-Expose-Headers')!
		)
		mainResponseHeaders.append('Vary', 'X-Expose-Headers')
	}
}
