import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const hostRoot = fileURLToPath(new URL("src/host", import.meta.url));

export default defineConfig({
	build: {
		outDir: "dist",
	},
	plugins: [react()],
	root: hostRoot,
});
