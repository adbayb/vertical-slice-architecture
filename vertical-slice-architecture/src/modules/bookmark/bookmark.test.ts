import { describe, expect, test } from "vitest";
import { createBookmarkStore } from "./bookmark";
import { getBookmarks } from "./get-bookmarks/get-bookmarks";
import { toggleBookmark } from "./toggle-bookmark/toggle-bookmark";

describe("bookmark module", () => {
	test("should list a re-saved item first", () => {
		const firstProduct = { id: "first-product", title: "First Product" };
		const secondProduct = { id: "second-product", title: "Second Product" };
		const store = createBookmarkStore();

		toggleBookmark({ item: firstProduct, store });
		toggleBookmark({ item: secondProduct, store });

		expect(getBookmarks({ bookmarks: store.get() })).toStrictEqual([
			secondProduct,
			firstProduct,
		]);

		toggleBookmark({ item: firstProduct, store });
		toggleBookmark({ item: firstProduct, store });

		expect(getBookmarks({ bookmarks: store.get() })).toStrictEqual([
			firstProduct,
			secondProduct,
		]);
	});
});
