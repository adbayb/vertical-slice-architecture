# Catalog module

Lets users browse books, search them, filter them by category, and sort them by price.

## Slices

| Slice           | Type            | Role                                                            |
| --------------- | --------------- | --------------------------------------------------------------- |
| `get-products/` | Feature (query) | Shows the books that match the search, category, and sort order |
| `product/`      | Entity          | Defines a product and holds the in-memory catalog               |

## Public surface

Exported by `index.ts`:

- `GetProductsView`: catalog with its filters, with an `actionSlot` for the action shown on each book

## Rules

- Prices are integer US cents.
- The order of the catalog is the "Featured" order.
- This module knows nothing about bookmarks. The host fills `actionSlot` with the bookmark button.

## Tests

From the repository root:

```bash
pnpm --filter vertical-slice-architecture exec vitest run src/modules/catalog
```
