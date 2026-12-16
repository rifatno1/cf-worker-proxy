export function homeText(origin: string): string {
	return [
		'Proxy through Cloudflare worker.',
		`Usage: ${origin}/<target-url>`,
		'Just append the target URL after the origin of this worker, and it will proxy the request to that URL.',
		'Main purpose of this proxy is to bypass CORS restrictions.',
		'',
		'It is not made for heavy usage and limited by Cloudflare free worker plan limits. Please use it responsibly.',
		'Do not use it for illegal activities. You are responsible for your own actions.',
		'The author is not responsible for any illegal activities you do with this proxy.',
		'',
		'Want to deploy your own? Check out the source code at: https://github.com/rifatno1/cf-worker-proxy.',
		'Clone the repository and deploy it to your own Cloudflare worker. Please give a star if you like it.'
	].join('\n')
}
