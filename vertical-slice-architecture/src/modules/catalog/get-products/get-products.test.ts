import { describe, expect, test } from "vitest";
import { getProducts, ProductCatalogUnavailableError } from "./get-products";

describe(getProducts, () => {
	const products = [
		{ id: 1, title: "Keyboard", brand: "Acme", price: 79, thumbnail: "keyboard" },
		{ id: 2, title: "Mouse", brand: "ACME", price: 29, thumbnail: "mouse" },
		{ id: 3, title: "Lamp", brand: undefined, price: 45, thumbnail: "lamp" },
	];

	const get = (): Response => {
		return Response.json({ products });
	};

	test("should search title and brand without case or surrounding whitespace", async () => {
		const byBrand = await getProducts({ query: " acMe ", sort: "ascending" }, get);
		const byTitle = await getProducts({ query: "lamp", sort: "default" }, get);

		expect(
			byBrand.map(({ id }) => {
				return id;
			}),
		).toStrictEqual(["2", "1"]);

		expect(
			byTitle.map(({ id }) => {
				return id;
			}),
		).toStrictEqual(["3"]);
	});

	test("should retain source order by default and sort prices in either direction", async () => {
		for (const [sort, expected] of [
			["default", ["1", "2", "3"]],
			["ascending", ["2", "3", "1"]],
			["descending", ["1", "3", "2"]],
		] as const) {
			const matches = await getProducts({ query: "", sort }, get);

			expect(
				matches.map(({ id }) => {
					return id;
				}),
			).toStrictEqual(expected);
		}
	});

	test("should return no products when nothing matches", async () => {
		await expect(
			getProducts({ query: "missing", sort: "default" }, get),
		).resolves.toStrictEqual([]);
	});

	test("should describe an unavailable catalog", async () => {
		await expect(
			getProducts({}, () => {
				throw new Error("HTTP 503");
			}),
		).rejects.toBeInstanceOf(ProductCatalogUnavailableError);
	});
});
