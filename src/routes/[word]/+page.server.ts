import { resolve } from "$app/paths";
import { getWord } from "$lib/remote/words.remote";
import { redirect } from "@sveltejs/kit";

import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params, locals }) => {
	await getWord({ word: params.word, locale: locals.locale });
	redirect(308, resolve(`/words/[word]`, params));
};
