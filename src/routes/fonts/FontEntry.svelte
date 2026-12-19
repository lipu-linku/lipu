<script lang="ts">
	import type { Font } from "@kulupu-linku/sona/v2";
	import { useIntersectionObserver } from "runed";
	import { onDestroy } from "svelte";
	import { fly } from "svelte/transition";
	import DownloadIcon from "~icons/lucide/download";
	import RepoIcon from "~icons/lucide/file-code";
	import WebIcon from "~icons/lucide/globe";

	import { Button } from "#lib/components/ui/button/index.ts";
	import * as Card from "#lib/components/ui/card/index.ts";
	import { fontSentence } from "#lib/state.svelte.ts";

	interface Props {
		font: Font;
		authors: Intl.ListFormat;
		month: Intl.DateTimeFormat;
	}

	const { font, authors, month }: Props = $props();

	let cardElement = $state<HTMLDivElement | null>(null);
	let fontFace: FontFace | undefined;
	let loaded = $state(false);
	let malformed = $state(false);

	const fontDescription = $derived(
		[
			font.author.length && `Created by ${authors.format(font.author)}`,
			font.last_updated && `Updated on ${month.format(new Date(font.last_updated))}`,
			font.license && `Licensed as ${font.license}`,
		]
			.filter(Boolean)
			.join(" · "),
	);

	useIntersectionObserver(
		() => cardElement,
		async ([entry]) => {
			if (!entry?.isIntersecting || fontFace) return;
			fontFace = new FontFace(
				font.name,
				`url("https://raw.githubusercontent.com/lipu-linku/ijo/main/nasinsitelen/${encodeURIComponent(font.filename)}")`,
			);
			document.fonts.add(fontFace);
			try {
				await fontFace.load();
				loaded = true;
			} catch (error) {
				console.error(error);
				malformed = true;
			}
		},
		{ once: true },
	);

	onDestroy(() => {
		if (fontFace) document.fonts.delete(fontFace);
	});
</script>

<Card.Root bind:ref={cardElement} class={["wrap-anywhere", malformed && "hidden"]}>
	<Card.Header class="grid-cols-[1fr_auto]">
		<Card.Title class="text-2xl">{font.name}</Card.Title>
		<Card.Description class="col-span-full">{fontDescription}</Card.Description>
		<nav class="col-start-2 row-start-1 flex items-center gap-2">
			{#if font.links.repo}
				<Button
					variant="outline"
					size="icon"
					aria-label="Repository for {font.name}"
					href={font.links.repo}
					target="_blank"
					rel="noopener noreferrer"
				>
					<RepoIcon />
				</Button>
			{/if}
			{#if font.links.webpage}
				<Button
					variant="outline"
					size="icon"
					aria-label="Website for {font.name}"
					href={font.links.webpage}
					target="_blank"
					rel="noopener noreferrer"
				>
					<WebIcon />
				</Button>
			{/if}
			<Button
				variant="outline"
				size="icon"
				aria-label="Download {font.name}"
				href="https://raw.githubusercontent.com/lipu-linku/ijo/main/nasinsitelen/{font.filename}"
				download
			>
				<DownloadIcon />
			</Button>
		</nav>
	</Card.Header>

	<Card.Content class="text-3xl">
		{#if loaded}
			<span transition:fly={{ y: 10, duration: 200 }} style="font-family: '{font.name}'">
				{fontSentence.current.trim()}
			</span>
		{:else}
			Loading...
		{/if}
	</Card.Content>
</Card.Root>
