import { describe, expect, test } from "vitest";
import type { Bookmark } from "./bookmark";
import { createBookmarkStore } from "./bookmark-store";

const bookmarks = [{ id: "first-product", title: "First Product" }];

describe(createBookmarkStore, () => {
	test("should give listeners the new items until they unsubscribe", () => {
		const store = createBookmarkStore();
		const received: (readonly Bookmark[])[] = [];

		const unsubscribe = store.subscribe(() => {
			received.push(store.get());
		});

		store.set(bookmarks);
		unsubscribe();
		store.set([]);
		expect(received).toStrictEqual([bookmarks]);
		expect(store.get()).toStrictEqual([]);
	});

	test("should return the same reference until the next change", () => {
		const store = createBookmarkStore();

		expect(store.get()).toBe(store.get());
		store.set(bookmarks);
		expect(store.get()).toBe(store.get());
	});
});
