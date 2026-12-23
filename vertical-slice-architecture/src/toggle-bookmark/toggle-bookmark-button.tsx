import { Button } from "@adbayb/design-system";
import type { ToggleBookmarkItem } from "./toggle-bookmark";

type ToggleBookmarkButtonProps = {
	readonly id: string;
	readonly title: string;
	readonly isBookmarked: boolean;
	readonly onToggle: (item: ToggleBookmarkItem) => void;
};

/**
 * Renders the action for adding or removing an item from the reading list.
 *
 * @param props - The item state and callback supplied by the application host.
 * @returns A button that toggles the bookmark.
 */
export const ToggleBookmarkButton = (props: ToggleBookmarkButtonProps) => {
	const { id, title, isBookmarked, onToggle } = props;

	return (
		<Button
			onPress={() => {
				onToggle({ id, title });
			}}
			variant={isBookmarked ? "secondary" : "primary"}
		>
			{isBookmarked ? "Saved" : "Save for later"}
		</Button>
	);
};
