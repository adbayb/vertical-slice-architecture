// @vitest-environment happy-dom
import { DesignSystemProvider } from "@adbayb/design-system";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { createBookmarkStore } from "../bookmark";
import { GetBookmarksView } from "./get-bookmarks-view";

describe(GetBookmarksView, () => {
	afterEach(cleanup);

	test("should open an empty reading list and close it", async () => {
		render(
			<DesignSystemProvider language="en">
				<GetBookmarksView
					actionSlot={() => {
						return <span />;
					}}
					store={createBookmarkStore()}
				/>
			</DesignSystemProvider>,
		);

		expect(screen.queryByRole("dialog")).toBeNull();
		fireEvent.click(screen.getByRole("button", { name: "Reading list (0)" }));

		const readingList = await screen.findByRole("dialog");

		expect(readingList.textContent).toContain("Your list is empty.");
		fireEvent.click(screen.getByRole("button", { name: /close/iu }));

		await waitFor(() => {
			expect(screen.queryByRole("dialog")).toBeNull();
		});
	});
});
