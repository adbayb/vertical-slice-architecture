import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const hostRoot = fileURLToPath(new URL("src/hosts/web", import.meta.url));
const hostOutput = fileURLToPath(new URL("dist/hosts/web", import.meta.url));

export default defineConfig({
	build: {
		// Vite does not empty an output folder outside its root by default.
		emptyOutDir: true,
		outDir: hostOutput,
	},
	plugins: [react()],
	root: hostRoot,
});
