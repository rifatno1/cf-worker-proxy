import { handleSetCookieHeaders } from './lib/handleSetCookieHeaders'
import { getTargetUrl } from './lib/getTargetUrl'
import { fixProxyRequestHeaders } from './lib/fixProxyRequestHeaders'
import { handleErrorResponse } from './lib/handleErrorResponse'
import { setCorsHeaders } from './lib/setCorsHeaders'
import { handleRedirectHeader } from './lib/handleRedirectHeader'
import { corsOptionsResponse } from './lib/corsOptionsResponse'
import { homeText } from './lib/homeText'

export default {
	async fetch(mainRequest: Request): Promise<Response> {
		if (mainRequest.method === 'OPTIONS') {
			return corsOptionsResponse(mainRequest.headers)
		}

		const mainRequestUrl = new URL(mainRequest.url)
		if (mainRequestUrl.pathname === '/') {
			return new Response(homeText(mainRequestUrl.origin))
		}

		const targetUrl = getTargetUrl(mainRequestUrl)
		if (targetUrl instanceof Error) {
			return handleErrorResponse(mainRequest.headers, targetUrl.message, {
				status: 400
			})
		}

		try {
			const proxyRequest = new Request(targetUrl, mainRequest)
			fixProxyRequestHeaders(proxyRequest.headers)

			const proxyResponse = await fetch(proxyRequest)
			const mainResponse = new Response(proxyResponse.body, proxyResponse)

			setCorsHeaders(mainRequest.headers, mainResponse.headers)
			handleRedirectHeader(mainResponse, mainRequestUrl.origin, targetUrl)
			handleSetCookieHeaders(mainResponse, targetUrl)

			return mainResponse
		} catch (error) {
			console.error(error)
			return handleErrorResponse(mainRequest.headers, 'Proxy request failed', {
				status: 502
			})
		}
	}
} satisfies ExportedHandler<Env>
