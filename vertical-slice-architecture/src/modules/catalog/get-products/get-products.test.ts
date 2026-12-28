import { describe, expect, test } from "vitest";
import { getProducts } from "./get-products";

describe(getProducts, () => {
	test.each([
		{ expectedIds: ["patient-machines"], field: "title", search: "patient machines" },
		{
			expectedIds: ["quiet-algorithm", "patient-machines"],
			field: "author",
			search: "  MARA VENN ",
		},
		{
			expectedIds: ["clear-decisions", "working-together"],
			field: "category",
			search: "business",
		},
		{ expectedIds: ["good-enough-forest"], field: "description", search: "wild places" },
	])("should search products by $field", ({ expectedIds, search }) => {
		const results = getProducts({ search });

		expect(
			results.map(({ id }) => {
				return id;
			}),
		).toStrictEqual(expectedIds);
	});

	test("should filter by category and sort by ascending price", () => {
		const results = getProducts({ category: "Technology", sort: "price-ascending" });

		expect(
			results.map(({ priceCents }) => {
				return priceCents;
			}),
		).toStrictEqual([2200, 2400]);
	});

	test("should sort by descending price without changing the featured order", () => {
		const featured = getProducts();
		const results = getProducts({ sort: "price-descending" });

		expect(results[0]?.priceCents).toBe(2950);
		expect(getProducts()).toStrictEqual(featured);
	});
});
