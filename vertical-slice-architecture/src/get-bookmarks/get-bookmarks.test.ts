import { describe, expect, test } from "vitest";
import { getBookmarks } from "./get-bookmarks";

describe(getBookmarks, () => {
	test("should return recent bookmarks first without changing the saved items", () => {
		const bookmarks = [
			{ id: "quiet-algorithm", title: "The Quiet Algorithm" },
			{ id: "weather-inside", title: "The Weather Inside" },
		];

		const results = getBookmarks({
			bookmarks,
		});

		expect(
			results.map(({ id }) => {
				return id;
			}),
		).toStrictEqual(["weather-inside", "quiet-algorithm"]);

		expect(
			bookmarks.map(({ id }) => {
				return id;
			}),
		).toStrictEqual(["quiet-algorithm", "weather-inside"]);
	});
});
