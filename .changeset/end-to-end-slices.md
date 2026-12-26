---
"vertical-slice-architecture": minor
---

Run each slice end to end, from its view to its in-memory storage. The host now creates a bookmark store with `createBookmarkStore` and passes it to the bookmark views. `toggleBookmark` is no longer exported.

Update `@adbayb/design-system` to `^0.19.0`.
