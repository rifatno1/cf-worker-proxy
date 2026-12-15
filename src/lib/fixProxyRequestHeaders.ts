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
