import type { Product } from "./product";
import { productCatalog } from "./product-catalog";

/** The ordering applied to matching catalog entries. */
export type ProductSort = "featured" | "price-ascending" | "price-descending";

/** Search, category, and sort criteria for the catalog query. */
type GetProductsInput = Readonly<{
	category?: string;
	search?: string;
	sort?: ProductSort;
}>;

/**
 * Returns the catalog entries matching the supplied search, category, and price order.
 *
 * @param input - Search, category, and sort criteria.
 * @returns Matching products in featured or requested price order.
 */
export const getProducts = (input: GetProductsInput = {}): readonly Product[] => {
	const { category, search = "", sort = "featured" } = input;
	const normalizedSearch = search.trim().toLocaleLowerCase("en-US");

	const matchingProducts = productCatalog.filter((product) => {
		const matchesCategory = category === undefined || product.category === category;

		const searchableText =
			`${product.title} ${product.author} ${product.category} ${product.description}`.toLocaleLowerCase(
				"en-US",
			);

		return matchesCategory && searchableText.includes(normalizedSearch);
	});

	if (sort === "price-ascending") {
		return matchingProducts.toSorted((left, right) => {
			return left.priceCents - right.priceCents;
		});
	}

	if (sort === "price-descending") {
		return matchingProducts.toSorted((left, right) => {
			return right.priceCents - left.priceCents;
		});
	}

	return matchingProducts;
};
