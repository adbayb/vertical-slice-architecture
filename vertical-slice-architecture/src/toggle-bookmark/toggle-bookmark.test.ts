import { describe, expect, test } from "vitest";
import { toggleBookmark } from "./index";

describe(toggleBookmark, () => {
	test("should add an unsaved product without changing the current IDs", () => {
		const bookmarks = [{ id: "first-book", title: "First Book" }];

		expect(
			toggleBookmark({
				bookmarks,
				item: { id: "second-book", title: "Second Book" },
			}),
		).toStrictEqual([
			{ id: "first-book", title: "First Book" },
			{ id: "second-book", title: "Second Book" },
		]);

		expect(bookmarks).toStrictEqual([{ id: "first-book", title: "First Book" }]);
	});

	test("should remove every occurrence of a saved product", () => {
		expect(
			toggleBookmark({
				bookmarks: [
					{ id: "first-book", title: "First Book" },
					{ id: "second-book", title: "Second Book" },
					{ id: "first-book", title: "First Book" },
				],
				item: { id: "first-book", title: "First Book" },
			}),
		).toStrictEqual([{ id: "second-book", title: "Second Book" }]);
	});
});
