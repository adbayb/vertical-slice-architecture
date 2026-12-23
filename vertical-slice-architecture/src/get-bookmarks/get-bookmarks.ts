/** A saved item owned by the bookmark feature. */
export type Bookmark = Readonly<{
	id: string;
	title: string;
}>;

/** Saved items provided to the reading-list query. */
export type GetBookmarksInput = Readonly<{
	bookmarks: readonly Bookmark[];
}>;

/**
 * Returns saved items with the most recently bookmarked item first.
 *
 * @param input - The bookmark records to return.
 * @returns Saved items in reverse bookmark order.
 */
export const getBookmarks = (input: GetBookmarksInput): readonly Bookmark[] => {
	const { bookmarks } = input;

	return bookmarks.toReversed();
};
