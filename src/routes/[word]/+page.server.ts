import { resolve } from "$app/paths";
import { redirect } from "@sveltejs/kit";

import { getWord } from "#lib/remote/words.remote.ts";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, locals }) => {
	await getWord({ word: params.word, locale: locals.locale });
	redirect(308, resolve(`/words/[word]`, params));
};
