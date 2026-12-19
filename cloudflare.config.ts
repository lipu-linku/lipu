import { defineConfig } from "cf/config";

export default defineConfig({
	worker: {
		name: "lipu",
		compatibilityDate: "2026-05-24",
		compatibilityFlags: ["nodejs_als"],
		observability: {
			enabled: true,
			logs: { enabled: true, invocationLogs: true },
			traces: { enabled: true },
		},
	},
});
