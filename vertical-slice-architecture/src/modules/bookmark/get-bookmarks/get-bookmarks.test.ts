import { describe, expect, test } from "vitest";
import { getBookmarks } from "./get-bookmarks";

describe(getBookmarks, () => {
	test("should return recent bookmarks first without changing the saved items", () => {
		const oldest = { id: "quiet-algorithm", title: "The Quiet Algorithm" };
		const newest = { id: "weather-inside", title: "The Weather Inside" };
		const bookmarks = [oldest, newest];

		expect(getBookmarks({ bookmarks })).toStrictEqual([newest, oldest]);
		expect(bookmarks).toStrictEqual([oldest, newest]);
	});
});
