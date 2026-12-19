<script lang="ts">
	import { slide } from "svelte/transition";

	import { Button } from "#lib/components/ui/button/index.ts";
	import { ucsur_map } from "#lib/ucsur.ts";

	type Props = {
		value: string;
		input: HTMLInputElement | null;
	};

	let { value = $bindable(""), input = $bindable() }: Props = $props();

	const keys = Object.entries(ucsur_map).filter(([key]) => !["(", ")", "{", "}"].includes(key));
</script>

<div
	transition:slide
	class="grid grid-cols-[repeat(auto-fit,minmax(2.25rem,1fr))] grid-rows-[repeat(auto-fit,minmax(2.25rem,1fr))] gap-1.5 md:p-1"
>
	{#each keys as [word, data] (word)}
		<Button
			title={"title" in data ? data.title : data.label}
			class="font-sitelen-seli-kiwen text-2xl"
			variant="secondary"
			size="icon"
			onclick={() => {
				value += data.codepoint;
				input?.focus();
			}}
		>
			{data.label}
		</Button>
	{/each}
</div>
