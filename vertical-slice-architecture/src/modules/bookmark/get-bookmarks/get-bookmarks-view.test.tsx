// @vitest-environment happy-dom
import { DesignSystemProvider } from "@adbayb/design-system";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { createBookmarkStore } from "../bookmark";
import { GetBookmarksView } from "./get-bookmarks-view";

describe(GetBookmarksView, () => {
	afterEach(cleanup);

	test("should open an empty bookmarks drawer and close it", async () => {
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
		fireEvent.click(screen.getByRole("button", { name: "Bookmarks (0)" }));

		const readingList = await screen.findByRole("dialog");

		expect(readingList.textContent).toContain("No bookmarks yet.");
		fireEvent.click(screen.getByRole("button", { name: /close/iu }));

		await waitFor(() => {
			expect(screen.queryByRole("dialog")).toBeNull();
		});
	});
});
