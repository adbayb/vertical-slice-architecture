/** Current bookmarks and the item to toggle. */
export type ToggleBookmarkInput = Readonly<{
	bookmarks: readonly ToggleBookmarkItem[];
	item: ToggleBookmarkItem;
}>;

/** Minimal item details required to add or remove a bookmark. */
export type ToggleBookmarkItem = Readonly<{
	id: string;
	title: string;
}>;

/**
 * Returns the next bookmark records after toggling one item.
 *
 * @param input - Current bookmarks and the item to toggle.
 * @returns The updated bookmark records.
 */
export const toggleBookmark = (input: ToggleBookmarkInput): readonly ToggleBookmarkItem[] => {
	const { bookmarks, item } = input;

	if (
		bookmarks.some(({ id }) => {
			return id === item.id;
		})
	) {
		return bookmarks.filter((bookmark) => {
			return bookmark.id !== item.id;
		});
	}

	return [...bookmarks, item];
};
