import { setCorsHeaders } from './setCorsHeaders'

export function handleErrorResponse(
	mainRequestHeaders: Headers,
	body?: BodyInit | null,
	init?: ResponseInit
): Response {
	const mainResponse = new Response(body, init)
	setCorsHeaders(mainRequestHeaders, mainResponse.headers)
	return mainResponse
}
