import { DesignSystemProvider, Page, PageHeader, Stack } from "@adbayb/design-system";
import { useState } from "react";
import { GetBookmarksView, GetProductsView, ToggleBookmarkButton, toggleBookmark } from "../index";
import type { Bookmark } from "../index";

export const App = () => {
	const [bookmarks, setBookmarks] = useState<readonly Bookmark[]>([]);

	const onToggleBookmark = (item: Bookmark) => {
		setBookmarks((currentBookmarks) => {
			return toggleBookmark({ bookmarks: currentBookmarks, item });
		});
	};

	const renderBookmarkAction = (item: Bookmark) => {
		return (
			<ToggleBookmarkButton
				id={item.id}
				title={item.title}
				isBookmarked={bookmarks.some((bookmark) => {
					return bookmark.id === item.id;
				})}
				onToggle={onToggleBookmark}
			/>
		);
	};

	return (
		<DesignSystemProvider language="en">
			<Page>
				<Stack
					alignItems="stretch"
					gap={8}
				>
					<Stack
						alignItems="flex-start"
						flexWrap="wrap"
						gap={4}
						justifyContent="space-between"
						orientation="horizontal"
					>
						<PageHeader
							title="Commonplace Books"
							description="A small, thoughtful catalog. Keep the titles you want to return to."
						/>
						<GetBookmarksView
							actionSlot={renderBookmarkAction}
							bookmarks={bookmarks}
						/>
					</Stack>
					<GetProductsView actionSlot={renderBookmarkAction} />
				</Stack>
			</Page>
		</DesignSystemProvider>
	);
};
