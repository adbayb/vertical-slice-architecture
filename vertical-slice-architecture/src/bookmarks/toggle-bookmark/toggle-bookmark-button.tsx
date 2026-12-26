import { Button } from "@adbayb/design-system";
import { useSyncExternalStore } from "react";
import type { BookmarkStore } from "../bookmark-store";
import { isBookmarked, toggleBookmark } from "./toggle-bookmark";

type ToggleBookmarkButtonProps = {
	readonly id: string;
	readonly title: string;
	readonly store: BookmarkStore;
};

/**
 * Renders the action for adding or removing an item from the reading list.
 *
 * @param props - The item to toggle and the bookmark store.
 * @returns A button that toggles the bookmark.
 */
export const ToggleBookmarkButton = (props: ToggleBookmarkButtonProps) => {
	const { id, title, store } = props;
	const bookmarks = useSyncExternalStore(store.subscribe, store.get, store.get);
	const isSaved = isBookmarked(bookmarks, id);

	return (
		<Button
			onPress={() => {
				toggleBookmark({ item: { id, title }, store });
			}}
			variant={isSaved ? "secondary" : "primary"}
		>
			{isSaved ? "Saved" : "Save for later"}
		</Button>
	);
};
