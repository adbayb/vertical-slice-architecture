# Bookmark module

Lets users save items to a reading list, view the list, and remove items from it.

## Slices

| Slice              | Type              | Role                                                    |
| ------------------ | ----------------- | ------------------------------------------------------- |
| `toggle-bookmark/` | Feature (command) | Saves an item, or removes it when it is already saved   |
| `get-bookmarks/`   | Feature (query)   | Shows the reading list, newest first                    |
| `bookmark/`        | Entity            | Defines a bookmark and stores the saved items in memory |

## Public surface

Exported by `index.ts`:

- `ToggleBookmarkButton`: button that toggles one item
- `GetBookmarksView`: reading list, with an `actionSlot` for the action shown next to each item
- `createBookmarkStore` and `BookmarkStore`: storage that the host creates once and passes to both views
- `Bookmark`: a saved item, with its `id` and `title`

## Rules

- The store keeps items from oldest to newest. `toggleBookmark` appends and `getBookmarks` reverses, so change them together. `bookmark.test.ts` protects this order.
- A bookmark can refer to any item with an `id` and a `title`. This module knows nothing about products.
- Saved items are lost when the page reloads.

## Tests

From the repository root:

```bash
pnpm --filter vertical-slice-architecture exec vitest run src/modules/bookmark
```
