/**
 * Handles the 'location' header in a redirect response by converting it to an absolute URL.
 * @param mainResponse The response object containing the redirect.
 * @param mainRequestOrigin The origin of the original request.
 * @param targetURL The URL of the target server.
 */

export function handleRedirectHeader(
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
