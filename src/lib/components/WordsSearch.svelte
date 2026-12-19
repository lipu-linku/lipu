<script lang="ts">
	import { useSearchParams } from "runed/kit";
	import { onDestroy, type Component } from "svelte";
	import NumberDescendingIcon from "~icons/lucide/arrow-down-1-0";
	import DescendingIcon from "~icons/lucide/arrow-down-wide-narrow";
	import AlphabetDescendingIcon from "~icons/lucide/arrow-down-z-a";
	import NumberAscendingIcon from "~icons/lucide/arrow-up-1-0";
	import AscendingIcon from "~icons/lucide/arrow-up-narrow-wide";
	import AlphabetAscendingIcon from "~icons/lucide/arrow-up-z-a";
	import SettingsIcon from "~icons/lucide/settings-2";
	import ResetIcon from "~icons/lucide/undo-2";
	import CloseIcon from "~icons/lucide/x";

	import { Button, buttonVariants } from "#lib/components/ui/button/index.ts";
	import * as Card from "#lib/components/ui/card/index.ts";
	import { Field, FieldLabel, FieldLegend, FieldSet } from "#lib/components/ui/field/index.ts";
	import { Input } from "#lib/components/ui/input/index.ts";
	import * as Select from "#lib/components/ui/select/index.ts";
	import { Switch } from "#lib/components/ui/switch/index.ts";
	import {
		categories,
		defaultCategories,
		etymologiesEnabled,
		queryParamsSchema,
		sortingDirection,
		sortingMethod,
		writingSystem,
	} from "#lib/state.svelte.ts";
	import { cn, keys } from "#lib/utils.ts";

	import { Toggle } from "./ui/toggle";

	let { sandbox = false } = $props();

	const params = useSearchParams(queryParamsSchema, { debounce: 150 });
	onDestroy(() => params.cleanup());

	const inputs: Record<"sidebar" | "mobile", HTMLInputElement | null> = {
		sidebar: null,
		mobile: null,
	};

	const focusSearch = (e: KeyboardEvent) => {
		if (e.key !== "/" || e.ctrlKey || e.altKey || e.metaKey || e.defaultPrevented) return;
		if (!(e.target instanceof Element)) return;
		if (e.target.closest("dialog:modal, input, textarea, [contenteditable]")) return;

		const input = inputs.sidebar?.checkVisibility() ? inputs.sidebar : inputs.mobile;
		if (!input) return;
		e.preventDefault();
		input.focus();
		input.select();
	};

	const resetOptions = () => {
		params.reset();
		if (!sandbox) categories.current = defaultCategories;
	};

	const sortingOptions = {
		alphabetical: {
			label: "Alphabetical",
			ascending_icon: AlphabetAscendingIcon,
			descending_icon: AlphabetDescendingIcon,
		},
		usage: {
			label: "Usage",
			ascending_icon: NumberAscendingIcon,
			descending_icon: NumberDescendingIcon,
		},
	} as const satisfies Record<
		typeof sortingMethod.current,
		{ label: string; descending_icon: Component; ascending_icon: Component }
	>;

	const CurrentSortIcon = $derived(
		sortingOptions[sortingMethod.current][
			sortingDirection.current === "ascending" ? "ascending_icon" : "descending_icon"
		],
	);

	const sortDirectionOptions = {
		ascending: { label: "Ascending", icon: AscendingIcon },
		descending: { label: "Descending", icon: DescendingIcon },
	} as const satisfies Record<typeof sortingDirection.current, { label: string; icon: Component }>;
	const currentSortDir = $derived(sortDirectionOptions[sortingDirection.current]);
</script>

<svelte:window onkeydown={focusSearch} />

<search class="sticky inset-e-0 inset-bs-0 col-3 row-1 hidden h-dvh px-2 py-4 xl:block">
	<form class="flex h-full flex-col gap-4 px-2" role="search">
		{@render inputField("sidebar")}

		<Card.Root>
			<Card.Header>
				<Card.Title>Search Options</Card.Title>
			</Card.Header>

			<Card.Content class="flex flex-col gap-4">
				{@render filters("sidebar")}

				{@render actionButtons()}
			</Card.Content>
		</Card.Root>
	</form>
</search>

<search
	class="fixed inset-s-18 inset-e-4 inset-be-4 z-20 flex items-center gap-2 md:inset-s-auto md:inset-e-4 xl:hidden"
>
	{@render inputField("mobile", "h-12 dark:bg-secondary")}

	<Button
		command="show-modal"
		commandfor="words-search-options"
		aria-label="Open search options"
		variant="secondary"
		size="icon"
		class="size-12 shadow-2xl"
	>
		<SettingsIcon class="size-6" />
	</Button>

	<dialog
		id="words-search-options"
		aria-labelledby="search-options-title"
		closedby="any"
		class="fixed inset-bs-[unset] w-full max-w-full translate-0 flex-col gap-2 border-bs bg-background/80 p-4 backdrop-blur-lg transition-[translate,display,overlay] duration-200 open:flex open:translate-0 open:starting:translate-y-full"
	>
		<header class="flex items-center justify-between">
			<h1 id="search-options-title" class="text-xl">Search Options</h1>
			<Button
				command="close"
				commandfor="words-search-options"
				aria-label="Close search options"
				variant="ghost"
				size="icon"
			>
				<CloseIcon />
			</Button>
		</header>
		<form class="flex h-full flex-col gap-4 pbs-0" role="search">
			{@render filters("dialog")}
			{@render actionButtons()}
		</form>
	</dialog>
</search>

{#snippet inputField(placement: keyof typeof inputs, className?: string)}
	<Input
		bind:ref={inputs[placement]}
		class={cn("bg-background", className)}
		placeholder="o alasa e nimi"
		type="search"
		name="q"
		required
		autocapitalize="off"
		autocomplete="off"
		bind:value={params.q}
		aria-label={sandbox ? "Search sandbox" : "Search dictionary"}
	/>
{/snippet}

{#snippet filters(prefix: string)}
	{const portalProps = $derived(prefix === "dialog" ? { to: "#words-search-options" } : undefined)}
	{#if !sandbox}
		<FieldSet class="grid grid-cols-2 gap-2">
			<FieldLegend class="sr-only">Usage categories</FieldLegend>
			{#each keys(categories.current) as category}
				<div
					class="flex items-center gap-2"
					style:--category-color="var(--color-category-{category})"
					style:--category-foreground-color="var(--color-category-foreground-{category})"
				>
					<Toggle
						class="
							w-full
							data-[state=on]:border-(--category-color)/30
							data-[state=on]:bg-(--category-color)!
							data-[state=on]:data-[category=core]:text-primary!"
						variant="outline"
						bind:pressed={categories.current[category]}
						data-category={category}
					>
						{category}
					</Toggle>
				</div>
			{/each}
		</FieldSet>

		<Field orientation="horizontal" class="w-fit flex-col gap-4 self-center md:flex-row">
			<FieldLabel for="{prefix}-writing-system" class="font-sitelen-seli-kiwen text-3xl">
				sitelen+pona
			</FieldLabel>
			<Switch
				id="{prefix}-writing-system"
				bind:checked={
					() => writingSystem.current === "sitelen_sitelen",
					(val) => (writingSystem.current = val ? "sitelen_sitelen" : "sitelen_pona")
				}
			/>
			<FieldLabel for="{prefix}-writing-system" class="font-sitelen-sitelen-open text-3xl">
				sitelen suwi
			</FieldLabel>
		</Field>
	{/if}

	<div class="grid gap-2">
		<Select.Root type="single" bind:value={sortingMethod.current}>
			<Select.Trigger
				class={[buttonVariants({ variant: "outline", size: "sm" }), "w-full justify-between"]}
			>
				<CurrentSortIcon />
				{sortingOptions[sortingMethod.current].label}
			</Select.Trigger>
			<Select.Content {portalProps}>
				{#each Object.entries(sortingOptions) as [method, { label, ascending_icon, descending_icon }] (method)}
					{const Icon = $derived(
						sortingDirection.current === "ascending" ? ascending_icon : descending_icon,
					)}
					<Select.Item value={method} {label}><Icon /> {label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
		<Select.Root type="single" bind:value={sortingDirection.current}>
			<Select.Trigger
				class={[buttonVariants({ variant: "outline", size: "sm" }), "w-full justify-between"]}
			>
				<currentSortDir.icon />
				{currentSortDir.label}
			</Select.Trigger>
			<Select.Content {portalProps}>
				{#each Object.entries(sortDirectionOptions) as [direction, { label, icon: Icon }] (direction)}
					<Select.Item value={direction} {label}><Icon /> {label}</Select.Item>
				{/each}
			</Select.Content>
		</Select.Root>
	</div>

	<Field orientation="horizontal" class="w-fit gap-2 self-center">
		<Switch bind:checked={etymologiesEnabled.current} id="{prefix}-etymologies" />
		<FieldLabel for="{prefix}-etymologies">Etymologies</FieldLabel>
	</Field>
{/snippet}

{#snippet actionButtons()}
	<Button class="gap-0" variant="outline" size="sm" onclick={resetOptions}>
		<ResetIcon aria-hidden class="mr-2 inline size-4" />
		<span>Reset</span>
	</Button>
{/snippet}
