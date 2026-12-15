/**
 * Gets the target URL from the main request URL.
 * @returns The target URL, or null if the URL is invalid, or false if the URL points to the same origin.
 */

function getTargetUrl(mainRequestUrl: URL): URL | null | false {
	try {
		const { origin, href: url } = mainRequestUrl
		const target = new URL(url.slice(origin.length + 1))
		if (target.origin === origin) return false
		if (target.protocol !== 'http:' && target.protocol !== 'https:') return null
		return target
	} catch {
		return null
	}
}

function corsOptionsResponse(headers: Headers): Response {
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

function setCorsHeaders(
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

function handleRedirectHeader(
	mainResponse: Response,
	mainRequestOrigin: string,
	targetURL: URL
): void {
	const redirectLocation = mainResponse.headers.get('location')
	if (redirectLocation) {
		const absoluteRedirectLocation = new URL(
			redirectLocation,
			targetURL
		).toString()
		mainResponse.headers.set(
			'location',
			`${mainRequestOrigin}/${absoluteRedirectLocation}`
		)
	}
}

export default {
	async fetch(mainRequest: Request): Promise<Response> {
		if (mainRequest.method === 'OPTIONS')
			return corsOptionsResponse(mainRequest.headers)

		const mainRequestUrl = new URL(mainRequest.url)
		const targetUrl = getTargetUrl(mainRequestUrl)
		if (!targetUrl) {
			const mainResponse = new Response(
				targetUrl === false
					? `Can't proxy myself. URL: ${mainRequest.url}`
					: `Invalid URL: ${mainRequest.url}`,
				{
					status: 400
				}
			)
			setCorsHeaders(mainRequest.headers, mainResponse.headers)
			return mainResponse
		}

		try {
			const proxyRequest = new Request(targetUrl, mainRequest)
			proxyRequest.headers.delete('Origin')
			proxyRequest.headers.delete('X-Expose-Headers')
			const proxyResponse = await fetch(proxyRequest)

			const mainResponse = new Response(proxyResponse.body, proxyResponse)

			setCorsHeaders(mainRequest.headers, mainResponse.headers)
			handleRedirectHeader(mainResponse, mainRequestUrl.origin, targetUrl)

			return mainResponse
		} catch (error) {
			console.error(error)
			const mainResponse = new Response('Proxy request failed', { status: 502 })
			setCorsHeaders(mainRequest.headers, mainResponse.headers)
			return mainResponse
		}
	}
} satisfies ExportedHandler<Env>
