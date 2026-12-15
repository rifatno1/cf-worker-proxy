import { handleSetCookieHeaders } from './lib/handleSetCookieHeaders'
import { getTargetUrl } from './lib/getTargetUrl'
import { fixProxyRequestHeaders } from './lib/fixProxyRequestHeaders'
import { handleErrorResponse } from './lib/handleErrorResponse'
import { setCorsHeaders } from './lib/setCorsHeaders'
import { handleRedirectHeader } from './lib/handleRedirectHeader'
import { sendCorsOptionsResponse } from './lib/sendCorsOptionsResponse'

export default {
	async fetch(mainRequest: Request): Promise<Response> {
		if (mainRequest.method === 'OPTIONS') {
			return sendCorsOptionsResponse(mainRequest.headers)
		}

		const mainRequestUrl = new URL(mainRequest.url)
		const targetUrl = getTargetUrl(mainRequestUrl)
		if (!targetUrl) {
			const errorMessage =
				targetUrl === false
					? `Can't proxy myself. URL: ${mainRequest.url}`
					: `Invalid URL: ${mainRequest.url}`
			return handleErrorResponse(mainRequest.headers, errorMessage, {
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
