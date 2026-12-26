import { Card, EmptyState, Field, Grid, Select, Stack, TextInput } from "@adbayb/design-system";
import { useState } from "react";
import type { CSSProperties, ReactElement } from "react";
import type { Product } from "../product";
import { getProducts } from "./get-products";
import type { ProductSort } from "./get-products";

type GetProductsViewProps = {
	readonly actionSlot: (product: Pick<Product, "id" | "title">) => ReactElement;
};

const currency = new Intl.NumberFormat("en-US", {
	currency: "USD",
	style: "currency",
});

const sortOptions = [
	{ label: "Featured", value: "featured" },
	{ label: "Price: low to high", value: "price-ascending" },
	{ label: "Price: high to low", value: "price-descending" },
];

const coverBackgrounds: Record<Product["cover"], CSSProperties> = {
	blue: { background: "linear-gradient(145deg, #375b73, #182d3e)" },
	green: { background: "linear-gradient(145deg, #637c62, #293b34)" },
	orange: { background: "linear-gradient(145deg, #c3744f, #633c37)" },
	violet: { background: "linear-gradient(145deg, #767099, #37334f)" },
};

/**
 * Displays the catalog query and its filters.
 *
 * @param props - The action slot supplied by the application host.
 * @returns The product search, filters, and matching product cards.
 */
export const GetProductsView = (props: GetProductsViewProps) => {
	const { actionSlot } = props;
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState("");
	const [sort, setSort] = useState<ProductSort>("featured");
	const products = getProducts();

	const categories = [
		...new Set(
			products.map((product) => {
				return product.category;
			}),
		),
	].toSorted();

	const results = getProducts({
		search,
		sort,
		...(category === "" ? {} : { category }),
	});

	return (
		<Stack
			alignItems="stretch"
			gap={6}
		>
			<Card
				title="Browse the catalog"
				description="Search by title, author, or topic, then choose how to sort the results."
			>
				<Grid
					gap={4}
					minColumnWidth="200px"
				>
					<Field label="Search books">
						<TextInput
							onChange={setSearch}
							type="search"
							value={search}
						/>
					</Field>
					<Field label="Category">
						<Select
							onChange={setCategory}
							options={[
								{ label: "All categories", value: "" },
								...categories.map((value) => {
									return { label: value, value };
								}),
							]}
							value={category}
						/>
					</Field>
					<Field label="Sort by">
						<Select
							onChange={(value) => {
								if (value === "price-ascending" || value === "price-descending") {
									setSort(value);
								} else {
									setSort("featured");
								}
							}}
							options={sortOptions}
							value={sort}
						/>
					</Field>
				</Grid>
			</Card>
			{results.length === 0 ? (
				<EmptyState
					title="No books found"
					description="Try another search or choose a different category."
				/>
			) : (
				<Grid
					alignItems="stretch"
					gap={4}
					minColumnWidth="240px"
				>
					{results.map((product) => {
						return (
							<Card
								key={product.id}
								title={product.title}
								description={product.description}
								eyebrow={`${product.author} · ${currency.format(product.priceCents / 100)}`}
								footer={actionSlot(product)}
							>
								<div
									aria-hidden="true"
									style={{
										...coverBackgrounds[product.cover],
										borderRadius: "4px",
										boxShadow:
											"inset 0 0 0 1px rgb(255 255 255 / 15%), 0 8px 18px rgb(25 32 38 / 12%)",
										color: "#fff",
										display: "flex",
										flexDirection: "column",
										justifyContent: "space-between",
										minHeight: "220px",
										padding: "20px",
									}}
								>
									<span>{product.category}</span>
									<strong>{product.title}</strong>
									<small>{product.author}</small>
								</div>
							</Card>
						);
					})}
				</Grid>
			)}
		</Stack>
	);
};
