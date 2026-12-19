<script lang="ts">
	import type { WordAudio } from "@kulupu-linku/sona/v2";
	import SpeakerIcon from "~icons/lucide/volume-2";

	import { Button } from "#lib/components/ui/button/index.ts";

	interface Props {
		audio: WordAudio;
	}

	const { audio }: Props = $props();

	async function play() {
		try {
			await new Audio(audio[Math.floor(Math.random() * audio.length)].link).play();
		} catch {
			window.alert("Could not play the pronunciation. Please try again.");
		}
	}
</script>

{#if audio.length > 0}
	<Button
		aria-label="Play pronunciation"
		size="icon"
		variant="outline"
		class="align-middle"
		onclick={play}
	>
		<SpeakerIcon />
	</Button>
{/if}
