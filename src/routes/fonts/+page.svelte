<script lang="ts">
	import KeyboardIcon from "~icons/lucide/keyboard";
	import KeyboardOffIcon from "~icons/lucide/keyboard-off";
	import ResetIcon from "~icons/lucide/rotate-cw";

	import logo from "#lib/assets/icon-light.png?url";
	import { Button } from "#lib/components/ui/button/index.ts";
	import { Input } from "#lib/components/ui/input/index.ts";
	import { getFonts } from "#lib/remote/fonts.remote.ts";
	import { getLocales } from "#lib/remote/lang.remote.ts";
	import { defaultFontSentence, fontSentence, useLocale } from "#lib/state.svelte.ts";

	import FontEntry from "./FontEntry.svelte";
	import SitelenKeyboard from "./SitelenKeyboard.svelte";

	const lang = useLocale();
	const [fonts, locales] = await Promise.all([getFonts(), getLocales()]);
	const locale = $derived(locales[lang.current]?.locale ?? "en");
	const authors = $derived(new Intl.ListFormat(locale));
	const month = $derived(
		new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", timeZone: "UTC" }),
	);

	let keyboardOpen = $state(false);
	let fontSentenceInput = $state<HTMLInputElement | null>(null);

	$effect(() => {
		if (window.matchMedia("(width >= 48rem)").matches) keyboardOpen = true;
	});
</script>

<svelte:head>
	<title>lipu Linku · Fonts</title>
	<meta name="description" content="Browse fonts for Toki Pona" />
	<meta name="og:title" content="lipu Linku · Fonts" />
	<meta name="og:description" content="Browse fonts for Toki Pona" />
	<meta name="og:image" content={logo} />
</svelte:head>

<main class="w-full space-y-2 p-4">
	<div class="flex items-center gap-2">
		<Input
			class="font-sitelen-seli-juniko md:text-2xl"
			aria-label="Font preview text"
			bind:value={fontSentence.current}
			bind:ref={fontSentenceInput}
		/>
		<Button
			class="aspect-square"
			size="icon"
			variant="outline"
			aria-label={keyboardOpen ? "Hide sitelen pona keyboard" : "Show sitelen pona keyboard"}
			aria-expanded={keyboardOpen}
			onclick={() => (keyboardOpen = !keyboardOpen)}
		>
			{#if !keyboardOpen}
				<KeyboardIcon />
			{:else}
				<KeyboardOffIcon />
			{/if}
		</Button>
		<Button
			class="aspect-square"
			size="icon"
			variant="outline"
			aria-label="Reset font preview text"
			onclick={() => (fontSentence.current = defaultFontSentence)}
		>
			<ResetIcon />
		</Button>
	</div>

	{#if keyboardOpen}
		<SitelenKeyboard bind:value={fontSentence.current} bind:input={fontSentenceInput} />
	{/if}

	<!-- that's a fancier space-y-2 that ignores hidden font cards -->
	<ul class="flex flex-col *:not-last:not-has-[&.hidden]:mb-2">
		{#each fonts as [id, font] (id)}
			<li>
				<FontEntry {font} {authors} {month} />
			</li>
		{/each}
	</ul>
</main>
