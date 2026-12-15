function getDefaultPath(pathname: string): string {
	const lastSlash = pathname.lastIndexOf('/')
	return lastSlash > 0 ? pathname.slice(0, lastSlash) : '/'
}

function rewriteCookie(cookie: string, targetUrl: URL): string {
	const [rawMainCookie = '', ...attributes] = cookie
		.split(';')
		.map(part => part.trim())

	const mainCookie = rawMainCookie.replace(/^__Host-/, '__ProxyHost-')

	let path = getDefaultPath(targetUrl.pathname)
	const keptAttributes: string[] = []
	for (const attribute of attributes) {
		const separator = attribute.indexOf('=')
		const name = (
			separator === -1 ? attribute : attribute.slice(0, separator)
		).toLowerCase()
		const value = separator === -1 ? '' : attribute.slice(separator + 1)

		if (name === 'domain' || name === 'samesite' || name === 'secure') continue
		if (name === 'path') {
			if (value.startsWith('/')) path = value
			continue
		}
		keptAttributes.push(attribute)
	}

	const scopedPath = `/${targetUrl.origin}${path === '/' ? '' : path}`

	return [
		mainCookie,
		...keptAttributes,
		`Path=${scopedPath}`,
		'SameSite=None',
		'Secure'
	].join('; ')
}

/**
 * Rewrites the 'set-cookie' headers in the response to ensure they are scoped to the proxy's origin.
 * @param mainResponse The response object containing the cookies.
 * @param targetUrl The URL of the target server.
 */
export function handleSetCookieHeaders(
	mainResponse: Response,
	targetUrl: URL
): void {
	const cookies = mainResponse.headers.getSetCookie()
	mainResponse.headers.delete('set-cookie')
	for (const cookie of cookies) {
		mainResponse.headers.append('set-cookie', rewriteCookie(cookie, targetUrl))
	}
}
