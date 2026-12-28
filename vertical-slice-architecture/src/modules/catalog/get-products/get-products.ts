import type { Product } from "../product";

export type GetProductsInput = Readonly<{
	query?: string;
	sort?: ProductSort;
}>;

export type ProductSort = "ascending" | "default" | "descending";

const PRODUCTS_URL = "https://dummyjson.com/products/";
const REQUEST_TIMEOUT_MS = 10_000;

type CatalogGet = (input: string, init?: RequestInit) => Promise<Response> | Response;

export class ProductCatalogUnavailableError extends Error {
	public constructor(message: string, options?: ErrorOptions) {
		super(message, options);
		this.name = "ProductCatalogUnavailableError";
	}
}

const toProduct = (input: unknown): Product => {
	if (
		typeof input !== "object" ||
		input === null ||
		!("id" in input) ||
		!("title" in input) ||
		!("price" in input) ||
		!("thumbnail" in input) ||
		typeof input.id !== "number" ||
		typeof input.title !== "string" ||
		typeof input.price !== "number" ||
		typeof input.thumbnail !== "string" ||
		("brand" in input && input.brand !== undefined && typeof input.brand !== "string")
	) {
		throw new Error("The product service returned an invalid product");
	}

	return {
		id: String(input.id),
		title: input.title,
		brand: "brand" in input && typeof input.brand === "string" ? input.brand : undefined,
		price: input.price,
		thumbnail: input.thumbnail,
	};
};

/**
 * Finds products from the catalog and applies title, brand, and price criteria.
 *
 * @param input - Search and sort criteria.
 * @param get - Fetch implementation used to request the catalog.
 * @returns Matching products in the requested order.
 */
export const getProducts = async (
	input: GetProductsInput = {},
	get: CatalogGet = globalThis.fetch,
): Promise<readonly Product[]> => {
	const { query = "", sort = "default" } = input;

	try {
		const response = await get(PRODUCTS_URL, {
			signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
		});

		if (!response.ok) {
			throw new Error(`The product service returned HTTP ${response.status}`);
		}

		const body: unknown = await response.json();

		if (
			typeof body !== "object" ||
			body === null ||
			!("products" in body) ||
			!Array.isArray(body.products)
		) {
			throw new Error("The product service returned an invalid catalog");
		}

		const term = query.trim().toLocaleLowerCase("en-US");

		const matching = body.products.map(toProduct).filter((product) => {
			return (
				product.title.toLocaleLowerCase("en-US").includes(term) ||
				product.brand?.toLocaleLowerCase("en-US").includes(term) === true
			);
		});

		if (sort === "ascending") {
			return matching.toSorted((left, right) => {
				return left.price - right.price;
			});
		}

		if (sort === "descending") {
			return matching.toSorted((left, right) => {
				return right.price - left.price;
			});
		}

		return matching;
	} catch (error: unknown) {
		throw new ProductCatalogUnavailableError("The product catalog is unavailable", {
			cause: error,
		});
	}
};
