<script lang="ts">
	import type { HTMLAttributes } from "svelte/elements";

	interface Props extends HTMLAttributes<HTMLSpanElement> {
		items: string[];
		format?: (items: string[]) => string;
		length?: number;
	}

	const { items, format = (items) => items.join(" "), length = 50, ...rest }: Props = $props();

	let expanded = $state(false);
</script>

<span {...rest}>
	{format(expanded ? items : items.slice(0, length))}

	{#if items.length > length}
		<button
			aria-expanded={expanded}
			class="text-muted-foreground hover:underline"
			onclick={() => (expanded = !expanded)}
		>
			{expanded ? "less" : "...more"}
		</button>
	{/if}
</span>
