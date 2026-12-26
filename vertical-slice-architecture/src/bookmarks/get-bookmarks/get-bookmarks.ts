import type { Bookmark } from "../bookmark";

/** The saved items, from oldest to newest as the bookmark store keeps them. */
type GetBookmarksInput = Readonly<{
	bookmarks: readonly Bookmark[];
}>;

/**
 * Returns saved items with the most recently bookmarked item first.
 *
 * @param input - The saved items.
 * @returns Saved items from newest to oldest.
 */
export const getBookmarks = (input: GetBookmarksInput): readonly Bookmark[] => {
	return input.bookmarks.toReversed();
};
