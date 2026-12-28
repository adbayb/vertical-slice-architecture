import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBookmarkStore } from "../../modules/bookmark";
import { Main } from "./main";

const root = document.querySelector("#root");

if (!root) {
	throw new Error("The application root element is missing.");
}

createRoot(root).render(
	<StrictMode>
		<Main bookmarkStore={createBookmarkStore()} />
	</StrictMode>,
);
