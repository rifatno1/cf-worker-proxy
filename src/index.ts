function getTargetUrl(url: string): URL | null {
	try {
		const { origin } = new URL(url)
		const target = new URL(url.slice(origin.length + 1))
		if (target.origin === origin) return null
		if (target.protocol !== 'http:' && target.protocol !== 'https:') return null
		return target
	} catch {
		return null
	}
}

export default {
	async fetch(req: Request): Promise<Response> {
		const targetUrl = getTargetUrl(req.url)
		if (!targetUrl) {
			return new Response(`Invalid URL: ${req.url}`, { status: 400 })
		}

		try {
			const upstreamRequest = new Request(targetUrl, req)
			const upstreamResponse = await fetch(upstreamRequest)

			const response = new Response(upstreamResponse.body, upstreamResponse)
			const location = response.headers.get('location')
			if (location) {
				const next = new URL(location, targetUrl).href // make location absolute
				response.headers.set('location', `${new URL(req.url).origin}/${next}`)
			}

			return response
		} catch (error) {
			console.error(error)
			return new Response('Upstream request failed', { status: 502 })
		}
	}
} satisfies ExportedHandler<Env>
