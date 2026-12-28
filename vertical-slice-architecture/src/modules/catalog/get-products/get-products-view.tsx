import {
	Box,
	Callout,
	Card,
	EmptyState,
	Field,
	Grid,
	Select,
	Skeleton,
	Stack,
	TextInput,
} from "@adbayb/design-system";
import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import type { Product } from "../product";
import { getProducts, ProductCatalogUnavailableError } from "./get-products";
import type { GetProductsInput, ProductSort } from "./get-products";

type GetProductsViewProps = {
	readonly actionSlot: (product: Pick<Product, "id" | "title">) => ReactElement;
};

/**
 * Displays the catalog query and its filters.
 *
 * @param props - The action rendered for each product.
 * @returns The product filters and results.
 */
export const GetProductsView = (props: GetProductsViewProps) => {
	const { actionSlot } = props;
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState<ProductSort>("default");
	const [items, setItems] = useState<readonly Product[]>([]);
	const [isLoading, setIsLoading] = useState(true);
	const [productError, setProductError] = useState("");

	useEffect(() => {
		let active = true;
		const input: GetProductsInput = { query, sort };

		const updateProducts = async () => {
			try {
				const products = await getProducts(input);

				if (active) {
					setItems(products);
					setProductError("");
					setIsLoading(false);
				}
			} catch (error: unknown) {
				if (active) {
					setItems([]);

					setProductError(
						error instanceof ProductCatalogUnavailableError
							? "The catalog is currently unavailable. Try again later."
							: "Unable to load products",
					);

					setIsLoading(false);
				}
			}
		};

		void updateProducts();

		return () => {
			active = false;
		};
	}, [query, sort]);

	const renderCatalog = () => {
		if (productError && !isLoading) {
			return <Callout variant="danger">{productError}</Callout>;
		}

		if (isLoading) {
			return (
				<Skeleton
					height="200px"
					width="100%"
				/>
			);
		}

		if (items.length === 0) {
			return (
				<EmptyState
					title="No products found"
					description="Try another search term."
				/>
			);
		}

		return (
			<Grid
				alignItems="stretch"
				gap={4}
				minColumnWidth="220px"
			>
				{items.map((product) => {
					return (
						<Card
							key={product.id}
							title={product.title.toLocaleUpperCase()}
							eyebrow={new Intl.NumberFormat("en-US", {
								currency: "USD",
								style: "currency",
							}).format(product.price)}
							footer={actionSlot(product)}
						>
							<Box
								as="img"
								alt={product.title.toLocaleUpperCase()}
								height="200px"
								src={product.thumbnail}
								unsafe_style={{ objectFit: "contain" }}
								width="100%"
							/>
						</Card>
					);
				})}
			</Grid>
		);
	};

	return (
		<Stack
			alignItems="stretch"
			gap={8}
		>
			<Card
				title="Filters"
				description="Narrow down the catalog."
			>
				<Grid
					gap={4}
					minColumnWidth="200px"
				>
					<Field label="Search products">
						<TextInput
							onChange={(value) => {
								if (value !== query) {
									setIsLoading(true);
									setQuery(value);
								}
							}}
							type="search"
							value={query}
						/>
					</Field>
					<Field label="Sort by price">
						<Select
							onChange={(value) => {
								const next: ProductSort =
									value === "ascending" || value === "descending"
										? value
										: "default";

								if (next !== sort) {
									setIsLoading(true);
									setSort(next);
								}
							}}
							options={[
								{ label: "Default", value: "default" },
								{ label: "Low to high", value: "ascending" },
								{ label: "High to low", value: "descending" },
							]}
							value={sort}
						/>
					</Field>
				</Grid>
			</Card>
			{renderCatalog()}
		</Stack>
	);
};
