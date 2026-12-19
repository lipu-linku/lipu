import type { Word } from "@kulupu-linku/sona";
import MiniSearch from "minisearch";

import { categories, sortingDirection, sortingMethod } from "#lib/state.svelte.ts";

// adapted directly from jan Tani's excellent nimi.li project with their permission:
// https://github.com/cubedhuang/sona-nimi/blob/master/src/routes/(words)/%2Bpage.svelte

const normalizeTerm = (q: string) =>
	q
		.normalize("NFD")
		.replace(/[\u0300-\u036f]/g, "")
		.toLowerCase()
		.trim();

function wordComparator() {
	const dir = sortingDirection.current === "ascending" ? 1 : -1;
	if (sortingMethod.current === "usage") {
		return (a: Word, b: Word) =>
			dir * ((Object.values(a.usage).at(-1) ?? 0) - (Object.values(b.usage).at(-1) ?? 0));
	}
	return (a: Word, b: Word) => dir * a.word.toLowerCase().localeCompare(b.word.toLowerCase());
}

function buildMiniSearch(words: Word[]) {
	const ms = new MiniSearch<Word>({
		fields: [
			"word",
			"ku_data",
			"source_language",
			"author",
			"see_also",
			"translations.definition",
			"translations.etymology",
			"translations.commentary",
		],
		processTerm: normalizeTerm,
		extractField: (word, field) => {
			if (field === "ku_data") return Object.keys(word.ku_data ?? {}).join(", ");
			if (field.startsWith("translations.")) {
				return word.translations[field.slice(13) as keyof Word["translations"]];
			}
			const value = word[field as keyof Word];
			return Array.isArray(value) ? value.join(", ") : value;
		},
		searchOptions: {
			boost: { word: 100, "translations.definition": 5 },
			prefix: true,
			fuzzy: 0.2,
		},
	});
	ms.addAll(words);
	return ms;
}

function rankedMatches(index: MiniSearch<Word>, words: Record<string, Word>, query: string) {
	const compare = wordComparator();
	return index
		.search(query)
		.sort((a, b) => b.score - a.score || compare(words[a.id], words[b.id]))
		.map(({ id }) => words[id]);
}

export function searchWords(words: Record<string, Word>, query: string): Word[] {
	const all = Object.values(words);
	return query.trim()
		? rankedMatches(buildMiniSearch(all), words, query)
		: all.sort(wordComparator());
}

/**
 * Reactive search pipeline. Construct it synchronously during component init
 * (so internal $effects in dependencies are not orphaned), pass getter
 * functions for the inputs that change, then read `.results` in your template.
 *
 * The MiniSearch index is rebuilt only when the filtered word set changes —
 * NOT on every keystroke.
 */
export class WordSearch {
	#words: () => Record<string, Word>;
	#q: () => string;

	constructor(words: () => Record<string, Word>, q: () => string) {
		this.#words = words;
		this.#q = q;
	}

	#filtered = $derived.by(() => {
		const enabled = categories.current;
		return Object.values(this.#words()).filter(
			(w) => w.usage_category === "sandbox" || enabled[w.usage_category],
		);
	});

	#index = $derived.by(() => buildMiniSearch(this.#filtered));

	results = $derived.by(() => {
		const q = this.#q().trim();
		return q
			? rankedMatches(this.#index, this.#words(), q)
			: this.#filtered.toSorted(wordComparator());
	});
}
