import type { Handle } from "@sveltejs/kit/hooks";

import { FALLBACK_LOCALE, getAvailableLocales, negotiateLocale } from "#lib/server/locale.ts";

const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

export const handle = (async ({ event, resolve }) => {
	const route = event.route.id;
	if (
		route?.startsWith("/(redirects)/") ||
		(route?.startsWith("/(api)/") && route !== "/(api)/suggestions.json")
	) {
		event.locals.locale = FALLBACK_LOCALE;
		return resolve(event);
	}

	const available = await getAvailableLocales(event.fetch);
	if (!available) {
		event.locals.locale = FALLBACK_LOCALE;
		return resolve(event);
	}
	const cookieLocale = event.cookies.get("lang");

	const locale = negotiateLocale({
		available: available.ids,
		tags: available.tags,
		cookie: cookieLocale,
		acceptLanguage: event.request.headers.get("accept-language"),
	});

	// Only write the cookie when it doesn't already match, so we don't reset its
	// expiry (and emit a Set-Cookie) on every single request.
	if (cookieLocale !== locale) {
		event.cookies.set("lang", locale, {
			path: "/",
			maxAge: LOCALE_COOKIE_MAX_AGE,
			sameSite: "lax",
		});
	}

	event.locals.locale = locale;

	return await resolve(event);
}) satisfies Handle;
