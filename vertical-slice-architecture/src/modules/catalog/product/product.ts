/** A book in the catalog. Prices use integer US cents. */
export type Product = Readonly<{
	id: string;
	title: string;
	description: string;
	author: string;
	category: string;
	cover: "blue" | "green" | "orange" | "violet";
	priceCents: number;
}>;
