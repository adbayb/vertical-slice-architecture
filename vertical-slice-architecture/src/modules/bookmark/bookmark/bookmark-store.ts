import type { Bookmark } from "./bookmark";

/** Storage shared by the bookmark slices. Items are kept from oldest to newest. */
export type BookmarkStore = Readonly<{
	/** Returns the same reference until the next `set`. */
	get: () => readonly Bookmark[];
	set: (bookmarks: readonly Bookmark[]) => void;
	/** Calls the listener after each `set` and returns the function that stops it. */
	subscribe: (listener: () => void) => () => void;
}>;

/**
 * Creates an empty in-memory store. Its content is lost when the page reloads.
 *
 * @returns A store independent from any other created store.
 */
export const createBookmarkStore = (): BookmarkStore => {
	const listeners = new Set<() => void>();
	let current: readonly Bookmark[] = [];

	return {
		get() {
			return current;
		},
		set(bookmarks) {
			current = bookmarks;

			for (const listener of listeners) {
				listener();
			}
		},
		subscribe(listener) {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
	};
};
