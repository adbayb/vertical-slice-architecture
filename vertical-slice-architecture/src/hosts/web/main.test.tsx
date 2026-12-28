// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, test } from "vitest";
import { createBookmarkStore } from "../../modules/bookmark";
import { Main } from "./main";

describe(Main, () => {
	afterEach(cleanup);

	test("should render on the server", () => {
		expect(renderToString(<Main bookmarkStore={createBookmarkStore()} />)).toContain(
			"Save for later",
		);
	});

	test("should update the catalog and the reading list when books are saved and removed", async () => {
		render(<Main bookmarkStore={createBookmarkStore()} />);

		const [firstBook, secondBook] = screen.getAllByRole("button", { name: "Save for later" });

		fireEvent.click(firstBook as HTMLElement);
		fireEvent.click(secondBook as HTMLElement);
		expect(firstBook?.textContent).toBe("Saved");
		expect(secondBook?.textContent).toBe("Saved");
		fireEvent.click(screen.getByRole("button", { name: "Reading list (2)" }));

		const readingList = within(await screen.findByRole("dialog"));
		const titles = readingList.getAllByText(/The Quiet Algorithm|Gardens of Tomorrow/u);

		expect(
			titles.map((title) => {
				return title.textContent;
			}),
		).toStrictEqual(["Gardens of Tomorrow", "The Quiet Algorithm"]);

		const [removeNewest] = readingList.getAllByRole("button", { name: "Saved" });

		fireEvent.click(removeNewest as HTMLElement);
		expect(readingList.queryByText("Gardens of Tomorrow")).toBeNull();
		expect(readingList.getByText("The Quiet Algorithm")).toBeDefined();
		expect(secondBook?.textContent).toBe("Save for later");
	});
});
