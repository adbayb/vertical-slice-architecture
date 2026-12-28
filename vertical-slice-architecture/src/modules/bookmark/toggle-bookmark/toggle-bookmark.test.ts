import { describe, expect, test } from "vitest";
import { createBookmarkStore } from "../bookmark";
import { toggleBookmark } from "./toggle-bookmark";

const firstProduct = { id: "first-product", title: "First Product" };
const secondProduct = { id: "second-product", title: "Second Product" };

describe(toggleBookmark, () => {
	test("should save an unsaved item after the existing ones", () => {
		const store = createBookmarkStore();

		toggleBookmark({ item: firstProduct, store });
		toggleBookmark({ item: secondProduct, store });
		expect(store.get()).toStrictEqual([firstProduct, secondProduct]);
	});

	test("should remove a saved item and keep the others", () => {
		const store = createBookmarkStore();

		store.set([firstProduct, secondProduct, firstProduct]);
		toggleBookmark({ item: firstProduct, store });
		expect(store.get()).toStrictEqual([secondProduct]);
	});
});
