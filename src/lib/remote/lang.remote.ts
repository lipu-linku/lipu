import { command, getRequestEvent, query } from "$app/server";
import { error } from "@sveltejs/kit";
import * as z from "zod";

import { getAvailableLocales } from "#lib/server/locale.ts";

export const getLocales = query(async () => {
	const { fetch } = getRequestEvent();
	const available = await getAvailableLocales(fetch);
	return available?.locales ?? error(502, "Could not fetch languages");
});

export const updateLocale = command(z.string(), async (locale) => {
	const { cookies } = getRequestEvent();
	cookies.set("lang", locale, {
		path: "/",
		maxAge: 60 * 60 * 24 * 365,
		sameSite: "lax",
	});
});
