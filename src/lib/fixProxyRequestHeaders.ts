/**
 * This function modifies the headers of the outgoing fetch request to the target server. It removes the 'Origin' and 'X-Expose-Headers' headers, and if a 'Cookie' header is present, it processes the cookies to replace any '__ProxyHost-' prefixes with '__Host-'.
 */
export function fixProxyRequestHeaders(proxyRequestHeaders: Headers): void {
	proxyRequestHeaders.delete('Origin')
	proxyRequestHeaders.delete('X-Expose-Headers')
	if (proxyRequestHeaders.get('Cookie')) {
		const parsedCookies = proxyRequestHeaders
			.get('Cookie')!
			.split(';')
			.map(cookie => cookie.trim().replace(/^__ProxyHost-/, '__Host-'))
			.join('; ')
		proxyRequestHeaders.set('Cookie', parsedCookies)
	}
}
