/**
 * Gets the target URL from the main request URL.
 * @returns The target URL, or null if the URL is invalid, or false if the URL points to the same origin.
 */
export function getTargetUrl(mainRequestUrl: URL): URL | null | false {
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
