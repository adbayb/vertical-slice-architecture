import type { Bookmark } from "../bookmark";
import type { BookmarkStore } from "../bookmark-store";

/** The item to toggle and the store that holds the saved items. */
type ToggleBookmarkInput = Readonly<{
	item: Bookmark;
	store: BookmarkStore;
}>;

/**
 * Saves the item as the newest bookmark, or removes it when it is already saved.
 *
 * @param input - The item to toggle and the bookmark store.
 */
export const toggleBookmark = (input: ToggleBookmarkInput) => {
	const { item, store } = input;
	const bookmarks = store.get();

	if (isBookmarked(bookmarks, item.id)) {
		store.set(
			bookmarks.filter((bookmark) => {
				return bookmark.id !== item.id;
			}),
		);

		return;
	}

	store.set([...bookmarks, item]);
};

/**
 * Tells whether an item is already saved.
 *
 * @param bookmarks - The saved items.
 * @param id - The identifier of the item to look for.
 * @returns `true` when a saved item has this identifier.
 */
export const isBookmarked = (bookmarks: readonly Bookmark[], id: Bookmark["id"]) => {
	return bookmarks.some((bookmark) => {
		return bookmark.id === id;
	});
};
