import { Button, Drawer, Stack, Typography } from "@adbayb/design-system";
import { useState, useSyncExternalStore } from "react";
import type { ReactElement } from "react";
import type { Bookmark } from "../bookmark";
import type { BookmarkStore } from "../bookmark-store";
import { getBookmarks } from "./get-bookmarks";

type GetBookmarksViewProps = {
	readonly actionSlot: (bookmark: Bookmark) => ReactElement;
	readonly store: BookmarkStore;
};

/**
 * Displays the saved items owned by the bookmark feature.
 *
 * @param props - The action rendered next to each item and the bookmark store.
 * @returns The reading-list drawer.
 */
export const GetBookmarksView = (props: GetBookmarksViewProps) => {
	const { actionSlot, store } = props;
	const [isOpen, setIsOpen] = useState(false);
	const bookmarks = useSyncExternalStore(store.subscribe, store.get, store.get);
	const savedItems = getBookmarks({ bookmarks });

	return (
		<>
			<Button
				onPress={() => {
					setIsOpen(true);
				}}
				variant="secondary"
			>
				Reading list ({savedItems.length})
			</Button>
			<Drawer
				title={`Reading list (${savedItems.length})`}
				isOpen={isOpen}
				onClose={() => {
					setIsOpen(false);
				}}
			>
				<Stack
					alignItems="stretch"
					gap={4}
				>
					{savedItems.length === 0 ? (
						<Typography variant="caption">
							Your list is empty. Save a book from the catalog to keep it close.
						</Typography>
					) : (
						savedItems.map((bookmark) => {
							return (
								<Stack
									key={bookmark.id}
									alignItems="center"
									gap={6}
									justifyContent="space-between"
									orientation="horizontal"
									paddingVertical={3}
								>
									<Typography variant="body">{bookmark.title}</Typography>
									{actionSlot(bookmark)}
								</Stack>
							);
						})
					)}
				</Stack>
			</Drawer>
		</>
	);
};
