import { describe, expect, test } from "vitest";
import { getProducts } from "./get-products";

describe(getProducts, () => {
	test("should search product titles, authors, categories, and descriptions", () => {
		const results = getProducts({ search: "  MARA VENN " });

		expect(
			results.map(({ id }) => {
				return id;
			}),
		).toStrictEqual(["quiet-algorithm", "patient-machines"]);
	});

	test("should filter by category and sort by ascending price", () => {
		const results = getProducts({ category: "Fiction", sort: "price-ascending" });

		expect(
			results.map(({ priceCents }) => {
				return priceCents;
			}),
		).toStrictEqual([1600, 1750]);
	});

	test("should sort by descending price without changing the featured order", () => {
		const featured = getProducts();
		const results = getProducts({ sort: "price-descending" });

		expect(results[0]?.priceCents).toBe(2950);
		expect(getProducts()).toStrictEqual(featured);
	});
});
