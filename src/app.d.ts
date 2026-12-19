/// <reference types="unplugin-icons/types/svelte" />
/// <reference types="vite-plugin-pwa/svelte" />
/// <reference types="vite-plugin-pwa/info" />
/// <reference types="vite-plugin-pwa/pwa-assets" />

// See https://kit.svelte.dev/docs/types#app
// for information about these interfaces
declare global {
	namespace App {
		interface Error {
			closest?: string[];
		}
		interface Locals {
			locale: string;
		}
		interface PageData {
			locale: string;
		}
	}
}

export {};
