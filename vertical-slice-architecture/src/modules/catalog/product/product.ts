/** A product offered by the catalog, with its price in US dollars. */
export type Product = Readonly<{
	id: string;
	title: string;
	brand: string | undefined;
	price: number;
	thumbnail: string;
}>;
