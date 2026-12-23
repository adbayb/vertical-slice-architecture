import { Button, Drawer, Stack, Typography } from "@adbayb/design-system";
import { useState } from "react";
import type { ReactElement } from "react";
import { getBookmarks } from "./get-bookmarks";
import type { Bookmark } from "./get-bookmarks";

type GetBookmarksViewProps = {
	readonly actionSlot: (bookmark: Bookmark) => ReactElement;
	readonly bookmarks: readonly Bookmark[];
};

/**
 * Displays the saved items owned by the bookmark feature.
 *
 * @param props - The saved items, action slot, and drawer state.
 * @returns The reading-list drawer.
 */
export const GetBookmarksView = (props: GetBookmarksViewProps) => {
	const { actionSlot, bookmarks } = props;
	const [isOpen, setIsOpen] = useState(false);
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
