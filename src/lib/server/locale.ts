import type { Languages } from "@kulupu-linku/sona/v2";
import { client } from "@kulupu-linku/sona/v2/client";

export const FALLBACK_LOCALE = "en";

const AVAILABLE_TTL = 1000 * 60 * 60; // 1 hour

let availableCache:
	| {
			locales: Languages;
			ids: Set<string>;
			tags: Map<string, string>;
			expires: number;
	  }
	| undefined;

export async function getAvailableLocales(fetch: typeof globalThis.fetch) {
	if (availableCache && availableCache.expires > Date.now()) return availableCache;

	try {
		const res = await client({ fetch }).v2.languages.$get();
		if (!res.ok) return availableCache;
		const locales = await res.json();
		const ids = new Set(Object.keys(locales));
		if (!ids.size) return availableCache;
		const tags = new Map<string, string>();
		for (const [id, language] of Object.entries(locales)) {
			tags.set(id.toLowerCase().replaceAll("_", "-"), id);
			tags.set(language.locale.toLowerCase(), id);
		}
		availableCache = { locales, ids, tags, expires: Date.now() + AVAILABLE_TTL };
	} catch {
		// Keep the last good list on transient API failures.
	}
	return availableCache;
}

/**
 * Resolves the best supported locale for a request from, in order of priority:
 * an explicit cookie, the `Accept-Language` header (q-value sorted, with
 * base-language fallback), and finally {@link FALLBACK_LOCALE}.
 */
export function negotiateLocale({
	available,
	tags,
	cookie,
	acceptLanguage,
}: {
	available: Set<string>;
	tags?: Map<string, string>;
	cookie: string | undefined;
	acceptLanguage: string | null;
}): string {
	if (cookie && available.has(cookie)) return cookie;

	// Case-insensitive lookup from a normalized tag back to the canonical id.
	const canonical = tags ?? new Map([...available].map((id) => [id.toLowerCase(), id]));

	for (const tag of parseAcceptLanguage(acceptLanguage)) {
		const exact = canonical.get(tag);
		if (exact) return exact;

		const base = canonical.get(tag.split("-")[0]!);
		if (base) return base;
	}

	return available.has(FALLBACK_LOCALE)
		? FALLBACK_LOCALE
		: (available.values().next().value ?? FALLBACK_LOCALE);
}

/** Parses an `Accept-Language` header into tags ordered by descending q-value. */
function parseAcceptLanguage(header: string | null): string[] {
	if (!header) return [];

	return header
		.split(",")
		.map((part) => {
			const [tag, ...params] = part.trim().split(";");
			const q = params.map((p) => p.trim()).find((p) => /^q=/i.test(p));
			const quality = q ? Number.parseFloat(q.slice(2)) : 1;
			return { tag: tag!.trim().toLowerCase(), quality: Number.isFinite(quality) ? quality : 0 };
		})
		.filter((entry) => entry.tag && entry.tag !== "*" && entry.quality > 0)
		.sort((a, b) => b.quality - a.quality)
		.map((entry) => entry.tag);
}
