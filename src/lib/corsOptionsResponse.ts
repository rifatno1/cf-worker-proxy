/**
 * Creates a CORS preflight response with appropriate headers.
 * @param headers The headers from the incoming request.
 * @returns A Response object with CORS headers set for preflight requests.
 */
export function corsOptionsResponse(headers: Headers): Response {
	const origin = headers.get('Origin') ?? '*'
	const responseHeaders = new Headers({
		'Access-Control-Allow-Origin': origin,
		'Access-Control-Allow-Methods':
			'GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS',
		'Access-Control-Allow-Headers':
			headers.get('Access-Control-Request-Headers') ?? '*',
		'Access-Control-Max-Age': '86400'
	})
	if (origin !== '*') {
		responseHeaders.set('Access-Control-Allow-Credentials', 'true')
		responseHeaders.set('Vary', 'Origin')
	}

	return new Response(null, {
		status: 204,
		headers: responseHeaders
	})
}
