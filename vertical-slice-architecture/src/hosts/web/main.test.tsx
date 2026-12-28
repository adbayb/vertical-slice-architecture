// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test, vi } from "vitest";
import { createBookmarkStore } from "../../modules/bookmark";
import { Main } from "./main";

describe(Main, () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	test("should render on the server", () => {
		expect(renderToString(<Main bookmarkStore={createBookmarkStore()} />)).toContain(
			"Products",
		);
	});

	test("should update the catalog and bookmarks when products are saved and removed", async () => {
		vi.stubGlobal("fetch", () => {
			return Response.json({
				products: [
					{ id: 1, title: "Phone", price: 99, thumbnail: "image" },
					{ id: 2, title: "Phone", price: 49, thumbnail: "image" },
				],
			});
		});

		render(<Main bookmarkStore={createBookmarkStore()} />);

		const [firstProduct] = await screen.findAllByRole("button", {
			name: "Bookmark",
		});

		fireEvent.click(firstProduct as HTMLElement);
		expect(firstProduct?.textContent).toBe("Remove");
		expect(screen.getAllByRole("button", { name: "Bookmark" })).toHaveLength(1);
		fireEvent.click(screen.getByRole("button", { name: "Bookmarks (1)" }));

		const readingList = within(await screen.findByRole("dialog"));

		expect(readingList.getByText("Phone")).toBeDefined();
		expect(readingList.getAllByRole("button", { name: "Remove" })).toHaveLength(1);
		fireEvent.click(readingList.getByRole("button", { name: "Remove" }));
		expect(readingList.queryByText("Phone")).toBeNull();
		expect(firstProduct?.textContent).toBe("Bookmark");
	});
});
