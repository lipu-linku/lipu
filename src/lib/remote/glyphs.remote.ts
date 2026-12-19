import { getRequestEvent, query } from "$app/server";
import { client } from "@kulupu-linku/sona/client";
import { error } from "@sveltejs/kit";
import * as z from "zod";

export const getGlyphs = query(async () => {
	const { fetch, locals } = getRequestEvent();

	const res = await client({ fetch }).v2.glyphs.$get({ query: { lang: locals.locale } });
	if (!res.ok) error(502, "Could not fetch glyphs");
	return res.json();
});

export const getSandboxGlyphs = query(async () => {
	const { fetch, locals } = getRequestEvent();

	const res = await client({ fetch }).v2.sandbox.glyphs.$get({ query: { lang: locals.locale } });
	if (!res.ok) error(502, "Could not fetch sandbox glyphs");
	return res.json();
});

export const getGlyph = query.batch(z.string(), async (glyphs) => {
	const main = await getGlyphs();
	const list = glyphs.every((glyph) => Object.hasOwn(main, glyph))
		? main
		: { ...main, ...(await getSandboxGlyphs()) };

	return (glyph) =>
		Object.hasOwn(list, glyph) ? list[glyph] : error(404, `Glyph ${glyph} not found`);
});
