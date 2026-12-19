import adapter from "@sveltejs/adapter-cloudflare";
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
import { withPwa } from "@vite-pwa/sveltekit";
import Icons from "unplugin-icons/vite";
import { defineConfig } from "vite";

export default defineConfig({
	plugins: [
		tailwindcss(),
		Icons({
			compiler: "svelte",
			defaultClass: "icon",
		}),
		withPwa(
			{
				adapter: adapter(),
				alias: { $lib: "src/lib" },
				preprocess: vitePreprocess(),
				serviceWorker: { register: false },
				experimental: { remoteFunctions: true },
				compilerOptions: { experimental: { async: true } },
			},
			{
				strategies: "generateSW",
				registerType: "autoUpdate",
				scope: "/",
				base: "/",
				generateSW: {
					globPatterns: ["client/**/*.{js,css,html,ico,png,svg,webmanifest}"],
					modifyURLPrefix: { "client/": "" },
					navigateFallback: null,
				},
				manifest: {
					name: "lipu Linku",
					short_name: "Linku",
					description: "An interactive Toki Pona dictionary",
					theme_color: "#979797",
					icons: [
						{
							src: "pwa-192x192.png",
							sizes: "192x192",
							type: "image/png",
						},
						{
							src: "pwa-512x512.png",
							sizes: "512x512",
							type: "image/png",
						},
						{
							src: "maskable-icon-512x512.png",
							sizes: "512x512",
							type: "image/png",
							purpose: "maskable",
						},
					],
					start_url: "/",
					scope: "/",
					display: "standalone",
				},
				devOptions: {
					type: "module",
					enabled: false,
					navigateFallback: "/",
				},
				pwaAssets: {
					config: true,
				},
			},
		),
	],
});
