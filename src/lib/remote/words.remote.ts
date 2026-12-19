import { getRequestEvent, query } from "$app/server";
import { client } from "@kulupu-linku/sona/client";
import { error } from "@sveltejs/kit";
import { distance } from "fastest-levenshtein";
import z from "zod";

const localeSchema = z.string().optional();

export const getWords = query(localeSchema, async (locale) => {
	const { fetch, locals } = getRequestEvent();
	const localeId = locale ?? locals.locale;

	const res = await client({ fetch }).v2.words.$get({ query: { lang: localeId } });
	if (!res.ok) error(502, "Could not fetch words");
	return res.json();
});

export const getSandbox = query(localeSchema, async (locale) => {
	const { fetch, locals } = getRequestEvent();

	const localeId = locale ?? locals.locale;

	const res = await client({ fetch }).v2.sandbox.words.$get({ query: { lang: localeId } });
	if (!res.ok) error(502, "Could not fetch sandbox words");
	return res.json();
});

export const getWord = query.batch(
	z.object({
		word: z.string(),
		locale: localeSchema,
	}),
	async (data) => {
		const { locale: defaultLocale } = getRequestEvent().locals;
		const groups = Map.groupBy(data, ({ locale }) => locale ?? defaultLocale);
		const dictionaries = new Map(
			await Promise.all(
				[...groups].map(async ([locale, requests]) => {
					const words = await getWords(locale);
					const needsSandbox = requests.some(({ word }) => !Object.hasOwn(words, word));
					return [
						locale,
						needsSandbox ? { ...words, ...(await getSandbox(locale)) } : words,
					] as const;
				}),
			),
		);

		return ({ word, locale }) => {
			const words = dictionaries.get(locale ?? defaultLocale)!;
			if (Object.hasOwn(words, word)) return words[word];

			const closest = Object.keys(words)
				.map((key) => ({ key, distance: distance(key, word) }))
				.filter(({ key, distance }) => distance < 3 || key.startsWith(word))
				.sort((a, b) => a.distance - b.distance)
				.slice(0, 15)
				.map(({ key }) => key);

			// long queries should display less results
			if (word.length >= 10) closest.pop();

			// prioritize kijetesantakalu for long queries
			if (word.length >= 15) closest.push("kijetesantakalu");

			error(404, { message: `Word ${word} not found!`, closest });
		};
	},
);
