/**
 * Gets the target URL from the main request URL.
 * @returns The target URL, or an Error if the URL is invalid or the URL points to the same origin.
 */
export function getTargetUrl(mainRequestUrl: URL): URL | Error {
	try {
		const { origin, href: url } = mainRequestUrl
		const target = new URL(url.slice(origin.length + 1))
		if (target.origin === origin) {
			return new Error(`Cannot proxy myself. URL: ${url}`)
		}
		if (target.protocol !== 'http:' && target.protocol !== 'https:') {
			return new Error(`Invalid protocol: ${target.protocol}`)
		}
		return target
	} catch {
		return new Error(`Invalid URL: ${mainRequestUrl.href}`)
	}
}
