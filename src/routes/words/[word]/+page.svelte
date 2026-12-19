<script lang="ts">
	import { browser } from "$app/env";
	import { page } from "$app/state";
	import BackIcon from "~icons/lucide/arrow-left";
	import CodeIcon from "~icons/lucide/code-xml";
	import CopyIcon from "~icons/lucide/copy";
	import InfoIcon from "~icons/lucide/info";
	import GraphIcon from "~icons/lucide/line-chart";
	import ShareIcon from "~icons/lucide/share-2";

	import AudioButton from "#lib/components/AudioButton.svelte";
	import Collapsible from "#lib/components/Collapsible.svelte";
	import { Button, buttonVariants } from "#lib/components/ui/button/index.ts";
	import * as Card from "#lib/components/ui/card/index.ts";
	import * as DropdownMenu from "#lib/components/ui/dropdown-menu/index.ts";
	import * as Tooltip from "#lib/components/ui/tooltip/index.ts";
	import { getGlyph } from "#lib/remote/glyphs.remote.ts";
	import { getLocales } from "#lib/remote/lang.remote.ts";
	import { getWord } from "#lib/remote/words.remote.ts";
	import { useLocale } from "#lib/state.svelte.ts";
	import { cn, copy } from "#lib/utils.ts";

	import GlyphCard from "./GlyphCard.svelte";
	import UsageGraph from "./UsageGraph.svelte";

	const { params } = $props();
	const lang = useLocale();
	const word = $derived(await getWord({ word: params.word, locale: lang.current }));

	const usageScore = $derived(Object.values(word.usage).at(-1));

	const { definition, commentary, etymology } = $derived(word.translations);

	const hasRepresentations = $derived(
		word.glyph_ids.length ||
			// word.representations.sitelen_emosi ||
			// word.representations.sitelen_jelo?.length ||
			word.representations.sitelen_sitelen ||
			word.representations.ucsur,
	);

	const pu_verbatim = $derived(
		word.pu_verbatim?.[
			lang.current in word.pu_verbatim
				? (lang.current as keyof (typeof word)["pu_verbatim"])
				: ("en" as const)
		],
	);

	const locales = await getLocales();
	const locale = $derived(locales[lang.current]?.locale ?? "en");
	const listFormat = $derived(new Intl.ListFormat([locale, "en"], { style: "narrow" }));

	const usageToIndex = (usage: number) => {
		if (usage > 80) return "⁵";
		if (usage > 60) return "⁴";
		if (usage > 40) return "³";
		if (usage > 20) return "²";
		if (usage > 10) return "¹";
		return "½";
	};

	function copyCodepoint() {
		const codepoint = word.representations.ucsur;
		if (codepoint) return copy(String.fromCodePoint(parseInt(codepoint.slice(2), 16)));
	}

	async function getSemanticSpace(source: string) {
		const [url, id] = source.split("#");
		const response = await fetch(url);
		if (!response.ok) throw new Error(response.statusText);

		const doc = new DOMParser().parseFromString(await response.text(), "text/html");
		const paragraphs = doc.querySelectorAll(`details > summary#${CSS.escape(id)} ~ p`);
		if (!paragraphs.length) throw new Error(`No semantic space definition for ${id}`);
		return Array.from(paragraphs, (p) => p.textContent)
			.join("\n\n")
			.trim();
	}
</script>

<svelte:head>
	<title>lipu Linku · {word.word}</title>
	<meta name="description" content={definition} />
	<meta property="og:title" content="lipu Linku · {word.word}" />
	<meta property="og:description" content={definition} />
	<meta
		property="og:image"
		content="https://raw.githubusercontent.com/lipu-linku/ijo/main/sitelenpona/sitelen-seli-kiwen/{word.word}.png"
	/>
</svelte:head>

<main class="my-4 grid flex-1 grid-cols-1 gap-4 px-2 pb-2 md:grid-cols-2 md:px-0">
	<header class="flex items-center gap-4 md:col-span-2">
		<Button
			href={word.usage_category === "sandbox" ? "/sandbox" : "/"}
			aria-label="Back to word list"
			class="justify-self-end"
			variant="ghost"
			size="icon"
		>
			<BackIcon />
		</Button>

		<h1 class="align-middle text-4xl font-semibold wrap-anywhere">{word.word}</h1>

		<div class="ml-auto flex items-center gap-2">
			<Button
				href="https://github.com/lipu-linku/sona/blob/main/data/words/{word.id}.toml"
				aria-label="View word source on GitHub"
				variant="outline"
				size="icon"
				target="_blank"
				rel="noopener noreferrer"
			>
				<CodeIcon />
			</Button>
			{#if word.audio}
				<AudioButton audio={word.audio} />
			{/if}
			<DropdownMenu.Root>
				<DropdownMenu.Trigger
					aria-label="Share word"
					class={buttonVariants({ variant: "outline", size: "icon" })}
				>
					<ShareIcon />
				</DropdownMenu.Trigger>
				<DropdownMenu.Content>
					<DropdownMenu.Label>Share word</DropdownMenu.Label>
					<DropdownMenu.Separator />

					<DropdownMenu.Item onclick={() => copy(page.url.toString())}>
						<CopyIcon class="mr-2 inline size-4" />
						Copy URL
					</DropdownMenu.Item>

					{#if word.representations.ucsur}
						<DropdownMenu.Item onclick={copyCodepoint}>
							<span aria-hidden="true" class="mr-2 -ml-1 font-sitelen-seli-kiwen text-2xl">
								sitelen-pona
							</span>
							sitelen pona
						</DropdownMenu.Item>
					{/if}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
		</div>
	</header>

	{@render meaningCard()}

	{#if hasRepresentations}
		{@render representationsCard()}
	{/if}

	{@render infoCard()}

	{#if Object.keys(word.usage).length > 1}
		{@render graphCard()}
	{/if}
</main>

{#snippet meaningCard()}
	<Card.Root class={cn("md:col-span-2", !hasRepresentations && "col-span-1")}>
		<Card.Header>
			<Card.Title class="text-2xl"><h2>Meaning</h2></Card.Title>
		</Card.Header>
		<Card.Content class="flex flex-col gap-3">
			<div class="flex flex-col justify-center gap-2">
				<h3 class="text-xl font-medium">Common Definition</h3>
				<p>{definition}</p>
			</div>

			{#if word.ku_data}
				{const kuString = $derived(
					Object.entries(word.ku_data).map(([def, usage]) => def + usageToIndex(usage)),
				)}
				<div class="flex flex-col justify-center gap-2">
					<h3 class="flex items-center gap-2 text-xl font-medium">
						ku definitions
						<Tooltip.Provider>
							<Tooltip.Root>
								<Tooltip.Trigger
									aria-label="About ku frequency indices"
									class={buttonVariants({ variant: "ghost", size: "icon" })}
								>
									<InfoIcon class="size-4" />
								</Tooltip.Trigger>
								<Tooltip.Content class="max-inline-10ch text-center">
									Each ku definition is assigned a frequency index from ½ to 5, which describes how
									commonly it was translated that way in the toki pona community, according to a
									survey.
								</Tooltip.Content>
							</Tooltip.Root>
						</Tooltip.Provider>
					</h3>

					<Collapsible items={kuString} format={(items) => listFormat.format(items)} />
				</div>
			{/if}

			{#if pu_verbatim}
				<div class="flex flex-col justify-center gap-2">
					<h3 class="text-xl font-medium">pu definition</h3>
					<ul>
						{#each pu_verbatim.split("\n") as line}
							{const [partOfSpeech, ...definition] = $derived(line.split(" "))}

							<li>
								<span class="text-muted-foreground">{partOfSpeech}</span>
								{definition.join(" ")}
							</li>
						{/each}
					</ul>
				</div>
			{/if}

			{#if browser && word.resources?.lipamanka_semantic}
				{const source = $derived(word.resources.lipamanka_semantic)}
				<!-- A failed boundary stays on its fallback unless we reset it for the next word. -->
				{#key source}
					<svelte:boundary>
						{#snippet pending()}{/snippet}
						{#snippet failed()}
							<a class="underline" href={source}>Semantic space by lipamanka</a>
						{/snippet}
						{const semantic = $derived(await getSemanticSpace(source))}
						<div class="flex flex-col justify-center gap-2">
							<h3 class="flex items-center gap-2 text-xl font-medium">
								Semantic space by lipamanka
								<Tooltip.Provider>
									<Tooltip.Root>
										<Tooltip.Trigger
											aria-label="About the semantic space dictionary"
											class={buttonVariants({ variant: "ghost", size: "icon" })}
										>
											<InfoIcon class="size-4" />
										</Tooltip.Trigger>
										<Tooltip.Content>
											This information is sourced from <a
												class="underline"
												href={source}
												target="_blank"
												rel="noopener noreferrer"
											>
												lipamanka's semantic space dictionary
											</a>. If you think something is wrong, please contact it!
										</Tooltip.Content>
									</Tooltip.Root>
								</Tooltip.Provider>
							</h3>

							<Collapsible class="whitespace-pre-line" items={semantic.split(" ")} />
						</div>
					</svelte:boundary>
				{/key}
			{/if}
		</Card.Content>
	</Card.Root>
{/snippet}

{#snippet representationsCard()}
	<Card.Root>
		<Card.Header>
			<Card.Title class="text-2xl"><h2>Usage</h2></Card.Title>
		</Card.Header>
		<Card.Content class="flex flex-col gap-3">
			{#if word.glyph_ids.length > 0}
				{const glyphs = $derived(
					(await Promise.all(word.glyph_ids.map(async (glyph) => await getGlyph(glyph)))).sort(
						(a, b) => {
							if (a.primary) return -1;
							if (b.primary) return 1;
							return a.id.localeCompare(b.id);
						},
					),
				)}

				<div class="grid">
					<h3 class="text-xl font-medium">sitelen pona</h3>
					<ul class="my-2 grid grid-cols-[repeat(auto-fill,minmax(--spacing(16),1fr))] gap-4">
						{#each glyphs as glyph (glyph.id)}
							<GlyphCard {glyph} {listFormat} />
						{/each}
					</ul>
				</div>
			{/if}

			{#if word.representations?.sitelen_sitelen}
				<div class="grid">
					<h3 class="text-xl font-medium">sitelen sitelen</h3>
					<span class="font-sitelen-sitelen-open text-6xl">{word.word}</span>
				</div>
			{/if}

			{#if word.representations?.ucsur}
				<div class="flex flex-col">
					<h3 class="flex items-center gap-2 text-xl font-medium">
						<span>UCSUR Codepoint</span>
						<a
							class="transition-colorsx grid place-items-center rounded-md p-2 hover:bg-accent hover:text-accent-foreground"
							href="https://www.kreativekorp.com/ucsur/charts/sitelen.html"
							aria-label="View the UCSUR chart"
							target="_blank"
						>
							<InfoIcon class="size-4 align-middle" />
						</a>
					</h3>

					<p class="flex items-center gap-2">
						{word.representations.ucsur}
						<Button
							aria-label="Copy sitelen pona"
							class="p-1"
							variant="ghost"
							size="icon"
							onclick={copyCodepoint}
						>
							<CopyIcon />
						</Button>
					</p>
				</div>
			{/if}

			<!-- TODO: find a good way to lazy load the word's luka pona sign by name -->
			<!-- {#if word.luka_pona}
						<div class="flex flex-col justify-center gap-2">
							<h3 class="font-medium text-xl">luka pona</h3>
							<video class="rounded-md" controls muted playsinline preload="metadata">
								<source src={word.luka_pona.mp4} type="video/mp4" />
								<source src={word.luka_pona.gif} type="video/gif" />
							</video>
						</div>
					{/if} -->
		</Card.Content>
	</Card.Root>
{/snippet}

{#snippet infoCard()}
	<Card.Root>
		<Card.Header>
			<Card.Title class="text-2xl"><h2>More Info</h2></Card.Title>
		</Card.Header>
		<Card.Content
			class="grid grid-cols-2 grid-rows-[min-content_1fr] gap-x-6 gap-y-2 wrap-anywhere md:grid-cols-1 lg:grid-cols-2"
		>
			{#if commentary}
				<div class="col-span-full row-span-2 grid grid-rows-subgrid place-items-start">
					<h3 class="text-xl font-medium">Commentary</h3>
					<p>{commentary}</p>
				</div>
			{/if}

			{#if etymology || word.author.length || word.creation_date || word.coined_era}
				<div class="row-span-2 grid grid-rows-subgrid place-items-start">
					<h3 class="text-xl font-medium">Origin</h3>
					<ul class="flex flex-col justify-center gap-2">
						{#if etymology}
							<li class="text-start">
								{etymology}
							</li>
						{/if}
						{#if word.author.length}
							<li>
								<span class="text-muted-foreground">Created by: </span>
								{listFormat.format(word.author)}
							</li>
						{/if}
						{#if word.creation_date || word.coined_era}
							<li>
								<span class="text-muted-foreground">Coined in:</span>
								{[word.creation_date, word.coined_era].filter(Boolean).join(", ")}
							</li>
						{/if}
					</ul>
				</div>
			{/if}

			<div class="row-span-2 grid grid-rows-subgrid place-items-start">
				<h3 class="text-xl font-medium">Usage Data</h3>
				<ul class="flex flex-col justify-center gap-2">
					<li>
						<span class="text-muted-foreground">Category:</span>
						<span
							class="text-(--category-foreground-color)"
							style:--category-foreground-color="var(--color-category-foreground-{word.usage_category})"
						>
							{word.usage_category}
						</span>
					</li>
					{#if usageScore !== undefined}
						<li>
							<span class="text-muted-foreground">Usage:</span>
							{usageScore}%
						</li>
					{/if}
					{#if word.book !== "none"}
						<li>
							<span class="text-muted-foreground">Book:</span>
							{word.book}
						</li>
					{/if}
					{#if word.see_also.length > 0}
						<li>
							<span class="text-muted-foreground">See Also:</span>
							<ul class="inline-flex flex-wrap items-center gap-2">
								{#each word.see_also as other}
									<li>
										<Button href="/words/{other}" variant="outline" size="sm" class="px-2">
											{other}
										</Button>
									</li>
								{/each}
							</ul>
						</li>
					{/if}
				</ul>
			</div>
		</Card.Content>
	</Card.Root>
{/snippet}

{#snippet graphCard()}
	<Card.Root class="md:col-span-2">
		<Card.Header class="flex flex-row justify-between">
			<Card.Title class="text-2xl"><h2>Usage Trend</h2></Card.Title>

			<Button
				variant="outline"
				size="icon"
				href="https://ilo.muni.la/?query={word.word}"
				aria-label="View usage on ilo Muni"
				target="_blank"
				rel="noopener noreferrer"
			>
				<GraphIcon />
			</Button>
		</Card.Header>
		<Card.Content class="p-4 md:px-8">
			<UsageGraph data={word.usage} {locale} />
		</Card.Content>
		{#if Object.keys(word.usage).some((date) => new Date(date) < new Date("2022-01-01"))}
			<Card.Footer>
				<p class="text-sm text-pretty text-muted-foreground">
					Before 2022, the survey asked "Do you consider this word real?"; After 2022, the question
					was changed to "Do you use this word?". Therefore, results before and after 2022, marked
					by the red line, are not comparable.
				</p>
			</Card.Footer>
		{/if}
	</Card.Root>
{/snippet}
