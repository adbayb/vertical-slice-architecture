import { describe, expect, test } from "vitest";
import { createBookmarkStore } from "./bookmark-store";
import { getBookmarks } from "./get-bookmarks/get-bookmarks";
import { toggleBookmark } from "./toggle-bookmark/toggle-bookmark";

describe("bookmarks", () => {
	test("should list a re-saved item first", () => {
		const firstBook = { id: "first-book", title: "First Book" };
		const secondBook = { id: "second-book", title: "Second Book" };
		const store = createBookmarkStore();

		toggleBookmark({ item: firstBook, store });
		toggleBookmark({ item: secondBook, store });
		expect(getBookmarks({ bookmarks: store.get() })).toStrictEqual([secondBook, firstBook]);
		toggleBookmark({ item: firstBook, store });
		toggleBookmark({ item: firstBook, store });
		expect(getBookmarks({ bookmarks: store.get() })).toStrictEqual([firstBook, secondBook]);
	});
});
