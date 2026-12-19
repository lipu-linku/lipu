import { getSandbox, getWords } from "#lib/remote/words.remote.ts";
import { FALLBACK_LOCALE } from "#lib/server/locale.ts";

import type { RequestHandler } from "./$types";

export const GET = (async () => {
	const [words, sandbox] = await Promise.all([
		getWords(FALLBACK_LOCALE),
		getSandbox(FALLBACK_LOCALE),
	]);

	return new Response(render([...Object.keys(words), ...Object.keys(sandbox)]), {
		headers: {
			"Content-Type": "application/xml",
		},
	});
}) satisfies RequestHandler;

const render = (words: string[]) =>
	`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://linku.la/</loc></url>
<url><loc>https://linku.la/about</loc></url>
<url><loc>https://linku.la/sandbox</loc></url>
<url><loc>https://linku.la/fonts</loc></url>
<url><loc>https://linku.la/tools</loc></url>
${words.map((word) => `<url><loc>https://linku.la/words/${encodeURIComponent(word)}</loc></url>`).join("")}
</urlset>`;
