/** Search, category, and sort criteria for the catalog query. */
export type GetProductsInput = Readonly<{
	category?: string;
	search?: string;
	sort?: ProductSort;
}>;

/** A book in the in-memory catalog. Prices use integer US cents. */
export type Product = Readonly<{
	id: string;
	title: string;
	description: string;
	author: string;
	category: string;
	cover: "blue" | "green" | "orange" | "violet";
	priceCents: number;
}>;

/** The ordering applied to matching catalog entries. */
export type ProductSort = "featured" | "price-ascending" | "price-descending";

const products: readonly Product[] = [
	{
		id: "quiet-algorithm",
		title: "The Quiet Algorithm",
		description: "A practical guide to building software with room to think.",
		author: "Mara Venn",
		category: "Technology",
		cover: "blue",
		priceCents: 2400,
	},
	{
		id: "gardens-tomorrow",
		title: "Gardens of Tomorrow",
		description: "Small gardens, resilient cities, and the future we can grow.",
		author: "Eli Rowan",
		category: "Nature",
		cover: "green",
		priceCents: 1850,
	},
	{
		id: "small-things",
		title: "A Map of Small Things",
		description: "A tender story about finding your way home by helping others.",
		author: "Nora Bell",
		category: "Fiction",
		cover: "orange",
		priceCents: 1600,
	},
	{
		id: "clear-decisions",
		title: "Clear Decisions",
		description: "A field guide to making thoughtful choices in uncertain work.",
		author: "Jonah Wells",
		category: "Business",
		cover: "violet",
		priceCents: 2950,
	},
	{
		id: "patient-machines",
		title: "Patient Machines",
		description: "How teams can make dependable tools that stay easy to change.",
		author: "Mara Venn",
		category: "Technology",
		cover: "orange",
		priceCents: 2200,
	},
	{
		id: "weather-inside",
		title: "The Weather Inside",
		description: "A quiet novel about memory, weather, and second chances.",
		author: "Iris North",
		category: "Fiction",
		cover: "blue",
		priceCents: 1750,
	},
	{
		id: "good-enough-forest",
		title: "A Good Enough Forest",
		description: "An invitation to notice the wild places close to home.",
		author: "Eli Rowan",
		category: "Nature",
		cover: "violet",
		priceCents: 2100,
	},
	{
		id: "working-together",
		title: "Working Together, Apart",
		description: "Simple habits for teams working across time and distance.",
		author: "Jonah Wells",
		category: "Business",
		cover: "green",
		priceCents: 2650,
	},
];

/**
 * Returns the catalog entries matching the supplied search, category, and price order.
 *
 * @param input - Search, category, and sort criteria.
 * @returns Matching products in featured or requested price order.
 */
export const getProducts = (input: GetProductsInput = {}): readonly Product[] => {
	const { category, search = "", sort = "featured" } = input;
	const normalizedSearch = search.trim().toLocaleLowerCase("en-US");

	const matchingProducts = products.filter((product) => {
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
