// @vitest-environment happy-dom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { GetProductsView } from "./get-products-view";

describe(GetProductsView, () => {
	afterEach(cleanup);

	test("should apply the search, category, and sort chosen by the user", () => {
		renderView();
		fireEvent.change(screen.getByLabelText("Category"), { target: { value: "Fiction" } });
		expect(getTitles()).toStrictEqual(["A Map of Small Things", "The Weather Inside"]);

		fireEvent.change(screen.getByLabelText("Sort by"), {
			target: { value: "price-descending" },
		});

		expect(getTitles()).toStrictEqual(["The Weather Inside", "A Map of Small Things"]);

		fireEvent.change(screen.getByLabelText("Sort by"), {
			target: { value: "price-ascending" },
		});

		expect(getTitles()).toStrictEqual(["A Map of Small Things", "The Weather Inside"]);
		fireEvent.change(screen.getByLabelText("Search books"), { target: { value: "weather" } });
		expect(getTitles()).toStrictEqual(["The Weather Inside"]);
	});

	test("should tell when no book matches", () => {
		renderView();
		fireEvent.change(screen.getByLabelText("Search books"), { target: { value: "unknown" } });
		expect(getTitles()).toStrictEqual([]);
		expect(screen.getByText("No books found")).toBeDefined();
	});
});

const renderView = () => {
	render(
		<GetProductsView
			actionSlot={({ title }) => {
				return <span data-testid="action">{title}</span>;
			}}
		/>,
	);
};

const getTitles = () => {
	return screen.queryAllByTestId("action").map((action) => {
		return action.textContent;
	});
};
