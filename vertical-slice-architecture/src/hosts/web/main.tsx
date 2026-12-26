import { DesignSystemProvider, Page, PageHeader, Stack } from "@adbayb/design-system";
import { GetBookmarksView, GetProductsView, ToggleBookmarkButton } from "../../index";
import type { Bookmark, BookmarkStore } from "../../index";

type MainProps = {
	readonly bookmarkStore: BookmarkStore;
};

export const Main = (props: MainProps) => {
	const { bookmarkStore } = props;

	const renderBookmarkAction = (item: Bookmark) => {
		return (
			<ToggleBookmarkButton
				id={item.id}
				title={item.title}
				store={bookmarkStore}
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
							store={bookmarkStore}
						/>
					</Stack>
					<GetProductsView actionSlot={renderBookmarkAction} />
				</Stack>
			</Page>
		</DesignSystemProvider>
	);
};
