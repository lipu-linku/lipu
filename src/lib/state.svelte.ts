import type { UsageCategory } from "@kulupu-linku/sona/v2/utils";
import { PersistedState } from "runed";
import { createSearchParamsSchema } from "runed/kit";
import { createContext } from "svelte";

import { fromEntries, keys } from "#lib/utils.ts";

export class LocaleState {
	current = $state("en");

	constructor(initial: string) {
		this.current = initial;
	}
}

export const [useLocale, setLocaleContext] = createContext<LocaleState>();

export const queryParamsSchema = createSearchParamsSchema({
	q: { type: "string", default: "" },
});

export const displayMethod = new PersistedState<"grid" | "compact">("display_method", "grid");

export const defaultCategories: Record<Exclude<UsageCategory, "sandbox">, boolean> = {
	core: true,
	common: true,
	uncommon: false,
	obscure: false,
};

export const categories = new PersistedState("categories", defaultCategories, {
	serializer: {
		deserialize: (list) => {
			const enabled = list.split(",");
			return fromEntries(keys(defaultCategories).map((key) => [key, enabled.includes(key)]));
		},
		serialize: (value) =>
			keys(value)
				.filter((key) => value[key])
				.join(",") || "none",
	},
});

export const writingSystem = new PersistedState<"sitelen_pona" | "sitelen_sitelen">(
	"writing_system",
	"sitelen_pona",
	{
		serializer: {
			deserialize: (s) =>
				s.replace(/^"+/g, "").replace(/"+$/g, "") as "sitelen_pona" | "sitelen_sitelen",
			serialize: (s) => s.replace(/^"+/g, "").replace(/"+$/g, ""),
		},
	},
);

export const sortingMethod = new PersistedState<"alphabetical" | "usage">(
	"sorting_method",
	"alphabetical",
);

export const sortingDirection = new PersistedState<"descending" | "ascending">(
	"sorting_direction",
	"ascending",
);

export const etymologiesEnabled = new PersistedState("etymologies_enabled", false);

export const defaultFontSentence = "󱦀󱥾󱤧󱦅󱤉󱦁 · jan li pana e moku tawa sina";
export const fontSentence = new PersistedState("font_sentence", defaultFontSentence);
