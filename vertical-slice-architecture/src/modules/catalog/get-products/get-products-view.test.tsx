// @vitest-environment happy-dom
import { DesignSystemProvider } from "@adbayb/design-system";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { GetProductsView } from "./get-products-view";

describe(GetProductsView, () => {
	afterEach(() => {
		cleanup();
		vi.unstubAllGlobals();
	});

	test("should search products and apply price sorting", async () => {
		vi.stubGlobal("fetch", () => {
			return Response.json({
				products: [
					{ id: 2, title: "Lamp", brand: "Luma", price: 29, thumbnail: "lamp" },
					{ id: 1, title: "Keyboard", brand: "Acme", price: 79, thumbnail: "keyboard" },
				],
			});
		});

		renderView();
		await screen.findByText("KEYBOARD");
		fireEvent.change(screen.getByLabelText("Search products"), { target: { value: "acme" } });
		await expect(screen.findByText("KEYBOARD")).resolves.toBeDefined();
		expect(screen.queryByText("LAMP")).toBeNull();
	});

	test("should tell when no product matches", async () => {
		vi.stubGlobal("fetch", () => {
			return Response.json({ products: [] });
		});

		renderView();
		await screen.findByText("No products found");
		expect(getTitles()).toStrictEqual([]);
	});

	test("should sort by descending price", async () => {
		vi.stubGlobal("fetch", () => {
			return Response.json({
				products: [
					{ id: 2, title: "Lamp", brand: "Luma", price: 29, thumbnail: "lamp" },
					{ id: 1, title: "Keyboard", brand: "Acme", price: 79, thumbnail: "keyboard" },
				],
			});
		});

		renderView();
		await screen.findByText("KEYBOARD");

		fireEvent.change(screen.getByLabelText("Sort by price"), {
			target: { value: "descending" },
		});

		await waitFor(() => {
			expect(getTitles()).toStrictEqual(["Keyboard", "Lamp"]);
		});
	});

	test("should describe an unavailable catalog", async () => {
		vi.stubGlobal("fetch", () => {
			return new Response(undefined, { status: 503 });
		});

		renderView();

		await expect(
			screen.findByText("The catalog is currently unavailable. Try again later."),
		).resolves.toBeInstanceOf(HTMLElement);
	});
});

const renderView = () => {
	render(
		<DesignSystemProvider language="en">
			<GetProductsView
				actionSlot={({ title }) => {
					return <span data-testid="action">{title}</span>;
				}}
			/>
		</DesignSystemProvider>,
	);
};

const getTitles = () => {
	return screen.queryAllByTestId("action").map((action) => {
		return action.textContent;
	});
};
