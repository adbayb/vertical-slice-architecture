<br>
<div align="center">
    <h1>📦 vertical-slice-architecture</h1>
    <strong>An architectural approach to build modular, maintainable, and feature-oriented systems.</strong>
</div>
<br>
<br>

## ✨ Features

- Organizes the application into `catalog` and `bookmark` modules, made of the `get-products`, `toggle-bookmark`, and `get-bookmarks` feature slices.
- Runs each feature slice end to end, from its view to its handler, model, and in-memory storage, with no imports between feature slices.
- Includes a React host with product search, category filtering, price sorting, and a session-only reading list.

<br>

## 🚀 Usage

Use Node.js and pnpm versions matching the root `package.json` `devEngines`.

1. Install the workspace dependencies:

    ```bash
    pnpm install --frozen-lockfile
    ```

2. Start the catalog showcase:

    ```bash
    pnpm watch
    ```

    Vite starts the host from `src/hosts/web/` and prints the local URL.

3. Run the slice tests:

    ```bash
    pnpm --filter vertical-slice-architecture test
    ```

The package entrypoint exposes the views, the bookmark action, the bookmark store factory, and the types used by the host. Handlers remain internal to their slices. Bookmarks in the showcase live in memory and reset when the page reloads.

<br>

## 🌍 Ecosystem

- TypeScript and React slices: `src/`
- Composition host and Vite entrypoint: `src/hosts/web/`
- Vitest tests colocated with each package slice
- UI components from `@adbayb/design-system`

<br>

## 🏗️ Architecture

This project uses Vertical Slice Architecture (VSA) to group code by capability. A slice keeps the code that changes together, including its behavior, UI, and tests. The host is the composition root: it creates the bookmark store and connects the slices into one runnable application. It holds no feature rule.

```mermaid
flowchart TD
    Host["host: creates the store and composes views"]
    Host --> ProductsView
    Host --> ToggleView
    Host --> BookmarksView
    subgraph Catalog["catalog module"]
        subgraph GetProducts["get-products slice"]
            ProductsView["view"] --> ProductsQuery["query"]
        end
        ProductsQuery --> Product["product slice: model and in-memory catalog"]
    end
    subgraph Bookmarks["bookmark module"]
        subgraph Toggle["toggle-bookmark slice"]
            ToggleView["button"] --> ToggleCommand["command"]
        end
        subgraph Get["get-bookmarks slice"]
            BookmarksView["view"] --> BookmarksQuery["query"]
        end
        ToggleCommand --> Store["bookmark slice: model and in-memory store"]
        BookmarksView --> Store
    end
```

The source tree makes those boundaries visible:

```text
src/
  modules/
    bookmark/                       # module: one business area
      bookmark/                     # entity slice
        bookmark.ts                 # model
        bookmark-store.ts           # infrastructure: in-memory storage
        bookmark-store.test.ts
        index.ts
      toggle-bookmark/              # feature slice (command)
        toggle-bookmark-button.tsx  # view
        toggle-bookmark.ts          # handler: saves or removes an item in the store
        toggle-bookmark.test.ts
        index.ts
      get-bookmarks/                # feature slice (query)
        get-bookmarks-view.tsx      # view: reading list and drawer state
        get-bookmarks.ts            # handler: newest-first query on the saved items
        get-bookmarks.test.ts
        get-bookmarks-view.test.tsx
        index.ts
      bookmark.test.ts              # scenario across both feature slices
      index.ts                      # module surface used by the package entrypoint
    catalog/                        # module
      product/                      # entity slice
        product.ts                  # model
        product-catalog.ts          # infrastructure: in-memory catalog
        index.ts
      get-products/                 # feature slice (query)
        get-products-view.tsx       # view: search, category, sort, and products
        get-products.ts             # handler: filtering and sorting
        get-products.test.ts
        get-products-view.test.tsx
        index.ts
      index.ts
  hosts/                          # one folder per way to run the application
    web/
      main.tsx                    # composes the views of every module
      main.test.tsx               # rendered scenario across every slice
      index.tsx                   # browser entry point: creates the store
      index.html
      styles.css
  index.ts                        # minimal package entrypoint
vite.config.ts                    # serves src/hosts/web and builds it to dist/hosts/web
tsconfig.host.json                # type-checks the host and Vite config
vitest.config.ts                  # keeps slice tests rooted at the package
```

### Slice responsibilities and communication

Folder names tell what each level is for:

| Folder        | Named with                         | Examples                                              | Contains                                                         |
| ------------- | ---------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------- |
| Module        | A singular noun: the business area | `bookmark/`, `catalog/`                               | The slices of this area.                                         |
| Feature slice | A verb phrase: the use case        | `toggle-bookmark/`, `get-bookmarks/`, `get-products/` | The view and handler of one use case, with their tests.          |
| Entity slice  | A singular noun: the entity        | `bookmark/`, `product/`                               | The model and storage that the feature slices of the module use. |

The verb also tells the type of a feature slice: `get` is a query and never changes state; any other verb, such as `toggle`, is a command.

Every slice lives in a module, even when a module has a single use case, as `catalog` does. VSA requires neither modules nor entity slices. They are conventions shared with the neighboring [Clean Architecture example](https://github.com/adbayb/clean-architecture), so both repositories can be compared module by module. One name differs: the reading list is `get-bookmarks` here and `view-bookmarks` there, because this example uses `get` for every query. With these conventions, each slice has a predictable location, and adding a second use case does not move the first one. An entity slice must not become an entity-wide service that implements every use case.

- `get-products` owns the search, category filtering, price sorting, and product view. It reads the catalog from the `product` slice.
- `toggle-bookmark` owns the button, the command that saves or removes an item, and the `isBookmarked` rule that both use.
- `get-bookmarks` owns the newest-first query and the reading-list view, including whether its drawer is open.
- `host` creates the bookmark store and passes it to the bookmark views. It also passes a callback slot to the catalog and reading-list views so they can render the toggle button without importing its slice.

Pressing "Save for later" runs one slice from end to end:

1. `ToggleBookmarkButton` calls the `toggleBookmark` command with the item and the store.
2. The command reads the saved items, applies the `isBookmarked` rule, then writes the new list to the store.
3. The store notifies its subscribers. The button updates its label, and the reading list passes the new items to its `getBookmarks` query.

The two bookmark feature slices never import each other. They share the `Bookmark` model and the store through the `bookmark` entity slice, which documents that items are kept from oldest to newest. That order is a documented convention, not a guarantee of the store: the command appends, and the query reverses. `bookmark.test.ts` runs both together to protect it, and `main.test.tsx` checks the rendered result. Changing the entity slice affects both feature slices; changing a view or a handler affects only its own slice.

`oxlint.config.ts` enforces these boundaries. A feature slice can only import the entity slice of its own module, through its `index.ts`. An entity slice cannot import other slices, modules never import each other, and the host can only import the package entrypoint. When you add a module or an entity slice, register it in `ENTITY_SLICES` there; until then, lint rejects imports of that entity slice. The rules assume flat slices: before adding subfolders inside a slice, such as Clean Architecture layers, extend them to allow imports within that slice.

The public `src/index.ts` re-exports only what the host consumes: `GetProductsView`, `GetBookmarksView`, `ToggleBookmarkButton`, `createBookmarkStore`, and the `Bookmark` and `BookmarkStore` types. Tests for handlers import them directly.

This follows [Jimmy Bogard's description of Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/): maximize cohesion within a slice, minimize coupling between slices, and choose the simplest implementation that fits each capability. VSA does not require a universal ban on cross-slice imports. This example chooses not to use them, and shares a small model and store within a module instead.

### Patterns and implementation choices

The example uses a small set of patterns that solve present needs:

| Pattern or choice                      | Where it appears                                            | Why it fits                                                                                            |
| -------------------------------------- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Vertical slice / package by feature    | `modules/*/*/`                                              | A change to one capability has a clear home for its behavior, UI, and tests.                           |
| Composition root                       | `hosts/web/`                                                | The outermost code creates the store and wires the views.                                              |
| Transaction Script-style procedures    | `get-products.ts`, `get-bookmarks.ts`, `toggle-bookmark.ts` | Each small operation keeps its logic in a single function rather than a layered domain model.          |
| Entity slice                           | `bookmark/bookmark/`, `catalog/product/`                    | Feature slices of a module use the same data, so its shape and storage have one owner.                 |
| Direct storage access                  | `toggle-bookmark.ts`                                        | The command reads and writes the store itself. A repository or service layer would only forward calls. |
| Function components and callback slots | Slice views and `actionSlot` props                          | Views can compose a consumer-provided action without importing another slice.                          |
| Observable store                       | `bookmark-store.ts`, bookmark views                         | Views subscribe with React's `useSyncExternalStore`, so a command in one slice refreshes the others.   |

### What design pattern do the slices use?

As [Martin Fowler describes Transaction Script](https://martinfowler.com/eaaCatalog/transactionScript.html), it "organizes all this logic primarily as a single procedure, making calls directly to the database or through a thin database wrapper." Each procedure handles one request and may validate input or perform calculations. Shared subtasks can be extracted into helper functions. A script may use a database transaction, but the pattern alone does not guarantee atomicity.

The slice handlers follow this style, with the in-memory store in place of the database. `toggleBookmark` reads the saved items, applies one rule, and writes the result:

```ts
export const toggleBookmark = (input: ToggleBookmarkInput) => {
	const { item, store } = input;
	const bookmarks = store.get();

	if (isBookmarked(bookmarks, item.id)) {
		store.set(
			bookmarks.filter((bookmark) => {
				return bookmark.id !== item.id;
			}),
		);

		return;
	}

	store.set([...bookmarks, item]);
};
```

Similarly, `getProducts` filters and sorts the in-memory catalog, and `getBookmarks` returns the saved items in reverse order. The view reads them from the store, because React needs that subscription to refresh the list.

This approach keeps small operations easy to follow and test without adding layers. As business rules grow or recur across operations, separate helpers or a domain model may be useful to avoid duplicating rules. VSA organizes code by capability; it does not require every slice to use Transaction Script or prevent a slice from using another internal design.

There is no external I/O, durable persistence, untrusted input, or complex business invariant in this showcase. The slices are small, so they do not use Hexagonal Architecture or MVC, and repository, service, event-bus, and dependency-injection layers would add indirection without protecting a real boundary. Input validation belongs in the handler once a slice receives data from outside the application. If a slice later gains complex rules or replaceable I/O, those concerns can be introduced inside that slice without reorganizing the other slices.

### Why this example uses functions instead of classes?

VSA decides how to organize capabilities. It does not prescribe classes or functions. This example is functional because its current behavior is small:

- Handlers receive the data or store they need as arguments, or read the constant catalog. They keep no state between calls.
- The bookmark store is the only stateful part. A factory function keeps its state private, and each test creates its own store.
- React components and hooks already use a function-oriented model. The views own their local drawer or filter state.

Classes would be reasonable inside a slice if it acquired stateful collaborators, lifecycle management, rich invariants that need encapsulation, or multiple interchangeable implementations behind a contract. Constructor injection can make those dependencies explicit. A class does not, by itself, make a slice more independent or more testable, and adding one around a simple data transformation would add ceremony without an invariant to protect.

The neighboring [Clean Architecture example](https://github.com/adbayb/clean-architecture) chooses classes for different reasons: its entities, interactors, controllers, presenters, and gateways model explicit roles, constructor-owned dependencies, and domain invariants. Its README also demonstrates functional factories and compares the trade-offs. Those choices are appropriate to that example and are not requirements of VSA. The two approaches can be combined: organize by slice, then choose classes or functions inside each slice based on the behavior being modeled.

### How VSA differs from other architecture styles?

These styles answer different questions and can be combined:

| Style                        | Main organizing question                                                                      | Relationship to this example                                                                                                                                                                                                   |
| ---------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Layered architecture         | Which technical role owns this code, such as controllers, services, or repositories?          | VSA groups by capability instead of creating application-wide horizontal folders. A slice can still have layers when its complexity justifies them.                                                                            |
| Clean Architecture           | Which way may source dependencies point across entities, use cases, adapters, and frameworks? | Clean Architecture is a dependency and layer strategy. It can be applied inside a VSA slice, but this small example does not need its full set of layers.                                                                      |
| Hexagonal Architecture       | Which ports isolate the business rules from drivers and driven technologies?                  | A slice can use ports and adapters when it needs swappable I/O or isolated business logic. This example has no external I/O to put behind ports.                                                                               |
| Self-contained Systems (SCS) | Which independently operated system owns its UI, logic, and data?                             | A request slice is not automatically an SCS. This showcase is one application. Splitting catalog or bookmarks into separate SCSs would require separate ownership of data and behavior plus stable API or messaging contracts. |

The key distinction is that VSA is primarily a way to organize application code by capability. It does not require each feature to have identical layers, does not force a service/repository structure, and does not imply a microservice or deployment boundary. For this application's simple slices, the vertical folder is the sufficient boundary; more complex slices can use Clean or Hexagonal structure locally.

### VSA and multi-agent development

VSA can make agent tasks easier to scope because a slice directory groups the code, tests, and UI for one capability. An implementation task can name one slice, ask an agent to work there, and ask it to run the slice tests. The agent can often avoid loading unrelated features, which can reduce context and make the change easier to review. Changes to an entity slice still need coordination between the feature slices of its module.

This is a useful fit for multi-agent work, not an agent-specific architecture or a guarantee of conflict-free edits. The same boundaries help human contributors. The gains depend on tasks being genuinely independent:

- Assign separate agents to separate slices when the requirements do not depend on each other.
- Keep changes to `src/index.ts`, host wiring, package configuration, and cross-slice contracts with one integration owner. These are shared coordination points.
- State each agent's owned paths and expected public contract. Lint enforces the import boundaries here, not who edits which file.
- Run the slice tests while working, then run the workspace checks and tests after integration.
- Use separate branches or worktrees for concurrent writers. Separate folders reduce overlap, but do not isolate a shared working tree or prevent two agents from editing the same file.
- Avoid splitting one tightly coupled feature across agents merely to increase parallelism. Coordination, conflict resolution, duplicated exploration, and extra context can cost more tokens than the parallel work saves.

Current tooling includes delegated subagents and, in some products, coordinated agent teams and worktree-based parallel sessions. Claude Code documents agent teams as experimental, recommends them for independently owned tasks, and warns about extra coordination and token costs when tasks depend on one another or edit the same files. GitHub Copilot also supports agentic research, implementation, tests, and review in repository workflows. These are tooling capabilities, not properties guaranteed by VSA. VSA makes ownership boundaries easier to name; task decomposition, workspace isolation, contract ownership, and verification remain necessary.

### Self-contained Systems and deployment boundaries

A request slice is not automatically a [Self-contained System](https://scs-architecture.org/). This showcase is one application with its UI, catalog data, and bookmark store in one runtime. If catalog or bookmarks later become separate SCSs, each should own its domain data, logic, and UI, then integrate through stable APIs or asynchronous messaging rather than sharing business code or depending on another system during its request flow.

### References

- [Vertical Slice Architecture by Jimmy Bogard](https://www.jimmybogard.com/vertical-slice-architecture/)
- [Contoso University by Jimmy Bogard](https://github.com/jbogard/ContosoUniversityDotNetCore-Pages): a Vertical Slice Architecture implementation by the author of the article
- [Clean Architecture example](https://github.com/adbayb/clean-architecture)
- [Self-contained Systems](https://scs-architecture.org/)
- [Claude Code subagents](https://code.claude.com/docs/en/sub-agents)
- [Claude Code agent teams](https://code.claude.com/docs/en/agent-teams)
- [Parallel Claude Code sessions with worktrees](https://code.claude.com/docs/en/common-workflows#run-parallel-sessions-with-worktrees)
- [GitHub Copilot on GitHub.com and GitHub Mobile](https://docs.github.com/en/copilot/concepts/copilot-surfaces/copilot-on-github)

<br>

## ✍️ Contribution

See the [contribution guide](../CONTRIBUTING.md).

<br>

## 📖 License

[MIT](../LICENSE "License MIT")

<br>
