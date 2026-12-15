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
