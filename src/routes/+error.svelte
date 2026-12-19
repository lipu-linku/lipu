<script lang="ts">
	import { page } from "$app/state";

	import { Button } from "#lib/components/ui/button/index.ts";
</script>

<main class="mx-auto flex min-h-dvh max-w-[33%] flex-col items-center justify-center gap-4">
	<h1 class="text-5xl font-semibold">Error {page.status}</h1>
	<p class="text-xl wrap-anywhere">{page.error?.message}</p>

	{#if page.error?.closest?.length}
		<p>Did you mean:</p>
		<ul class="flex flex-wrap items-center justify-center gap-2">
			{#each page.error.closest as word}
				<li>
					<Button size="sm" variant="outline" href="/words/{word}">{word}</Button>
				</li>
			{/each}
		</ul>
	{/if}

	<Button href="/" variant="outline">Go Home</Button>
</main>
