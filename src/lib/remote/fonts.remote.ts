import { getRequestEvent, query } from "$app/server";
import { client } from "@kulupu-linku/sona/v2/client";
import { error } from "@sveltejs/kit";

import { entries } from "#lib/utils.ts";

const openLicenses = ["GPL", "MIT", "OFL", "CC"];

export const getFonts = query(async () => {
	const { fetch } = getRequestEvent();
	const res = await client({ fetch }).v2.fonts.$get();
	if (!res.ok) error(502, "Could not fetch fonts");
	return entries(await res.json()).filter(([, it]) =>
		openLicenses.some((l) => it.license.startsWith(l)),
	);
});
