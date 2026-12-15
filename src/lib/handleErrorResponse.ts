import { setCorsHeaders } from './setCorsHeaders'

/**
 * Handles an error response by creating a new Response object with the specified body and init options, and setting the appropriate CORS headers.
 * @param mainRequestHeaders The headers of the original request.
 * @param body The body of the error Response.
 * @param init The init options for the error Response.
 * @returns The error response with CORS headers set.
 */
export function handleErrorResponse(
	mainRequestHeaders: Headers,
	body?: BodyInit | null,
	init?: ResponseInit
): Response {
	const mainResponse = new Response(body, init)
	setCorsHeaders(mainRequestHeaders, mainResponse.headers)
	return mainResponse
}
