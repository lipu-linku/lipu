<script lang="ts">
	import { PersistedState } from "runed";
	import CopyIcon from "~icons/lucide/copy";
	import InfoIcon from "~icons/lucide/info";

	import { Button } from "#lib/components/ui/button/index.ts";
	import * as Card from "#lib/components/ui/card/index.ts";
	import { Textarea } from "#lib/components/ui/textarea/index.ts";
	import { ucsur_map } from "#lib/ucsur.ts";
	import { copy } from "#lib/utils.ts";

	let value = new PersistedState("tools-sp-ucsur-value", "");

	const codepointsMap = Object.fromEntries(
		Object.entries(ucsur_map).map(([word, { codepoint }]) => [codepoint, word]),
	);
	const wordsByLength = Object.keys(ucsur_map).toSorted((a, b) => b.length - a.length);
	const codepoints = Object.keys(codepointsMap);
	const regex = new RegExp(
		`(?:(${wordsByLength.map(RegExp.escape).join("|")})) ?|(${codepoints.join("|")})`,
		"g",
	);
	function converter(from: string) {
		return from.replaceAll(regex, (match, word: string, codepoint: string, offset) => {
			if (Object.hasOwn(ucsur_map, word)) return ucsur_map[word].codepoint;

			if (Object.hasOwn(codepointsMap, codepoint)) {
				let word = codepointsMap[codepoint];
				let spaceBefore = !ucsur_map[word].noSpaceBefore;

				let lastCodepoint = from.codePointAt(offset - 1);
				if (lastCodepoint && lastCodepoint >= 0xdc00 && lastCodepoint < 0xe000)
					lastCodepoint = from.codePointAt(offset - 2);

				let lastChar = String.fromCodePoint(lastCodepoint ?? 0);
				let spaceAfterLast = false;
				if (Object.hasOwn(codepointsMap, lastChar)) {
					let lastWord = codepointsMap[lastChar];
					spaceAfterLast = !ucsur_map[lastWord].noSpaceAfter;
				}

				if (spaceBefore && spaceAfterLast) return " " + word;
				return word;
			}
			return match;
		});
	}

	const result = $derived(converter(value.current));
</script>

<Card.Root>
	<Card.Header>
		<div class="flex items-center space-x-1.5">
			<Card.Title id="sp-to-ucsur" class="me-auto text-2xl"><h2>UCSUR Converter</h2></Card.Title>

			<Button
				variant="ghost"
				size="icon"
				aria-label="Copy converted text"
				onclick={() => copy(result)}
			>
				<CopyIcon />
			</Button>
			<Button
				variant="ghost"
				size="icon"
				aria-label="View the UCSUR character chart"
				href="https://www.kreativekorp.com/ucsur/charts/sitelen.html"
				target="_blank"
				rel="noopener noreferrer"
			>
				<InfoIcon />
			</Button>
		</div>

		<Card.Description>
			Converts from latin text to sitelen pona Unicode characters, according to the UCSUR standard
		</Card.Description>
	</Card.Header>

	<Card.Content class="flex h-max flex-col gap-4">
		<Textarea
			aria-label="Text to convert"
			class="font-sitelen-seli-juniko"
			bind:value={value.current}
			placeholder="tomo lipu lon seme"
		/>

		<span class="inline-block min-h-9 font-sitelen-seli-juniko text-base whitespace-pre-line">
			{result}
		</span>
	</Card.Content>
</Card.Root>
