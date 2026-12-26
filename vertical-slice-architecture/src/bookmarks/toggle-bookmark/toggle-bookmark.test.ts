import { describe, expect, test } from "vitest";
import { createBookmarkStore } from "../bookmark-store";
import { toggleBookmark } from "./toggle-bookmark";

const firstBook = { id: "first-book", title: "First Book" };
const secondBook = { id: "second-book", title: "Second Book" };

describe(toggleBookmark, () => {
	test("should save an unsaved item after the existing ones", () => {
		const store = createBookmarkStore();

		toggleBookmark({ item: firstBook, store });
		toggleBookmark({ item: secondBook, store });
		expect(store.get()).toStrictEqual([firstBook, secondBook]);
	});

	test("should remove a saved item and keep the others", () => {
		const store = createBookmarkStore();

		store.set([firstBook, secondBook, firstBook]);
		toggleBookmark({ item: firstBook, store });
		expect(store.get()).toStrictEqual([secondBook]);
	});
});
