<br>
<div align="center">
    <h1>🏗️ Vertical Slice Architecture</h1>
    <strong>An architectural approach to build modular, maintainable, and feature-oriented systems.</strong>
</div>
<br>
<br>

## ✨ Overview

The website implements the same example use cases as [Hexagonal Architecture](https://github.com/adbayb/hexagonal-architecture): browse products from [DummyJSON](https://dummyjson.com/), search titles and brands, sort prices, and bookmark products. Open the bookmarks drawer to view or remove saved products. Bookmarks live in memory and disappear when the page is reloaded.

The workspace uses the [Stack single-project template](https://github.com/adbayb/stack/tree/main/stack/templates/single-project), React, the [design system](https://github.com/adbayb/design-system), Vite, Vitest, pnpm, and Turborepo.

The application is organized into `catalog` and `bookmark` modules. Each feature slice groups its view, handler, model dependencies, and tests. The React host is the composition root and imports module entrypoints rather than feature internals.

<br>

## 🚀 Usage

Use Node.js and pnpm versions matching the root `package.json` `devEngines`.

1. Install the locked dependencies:

    ```bash
    pnpm install --frozen-lockfile
    ```

2. Start the development server and open the URL printed by Vite:

    ```bash
    pnpm watch
    ```

    The workspace starts the host from `src/hosts/web/`. To build the production website:

    ```bash
    pnpm build
    ```

3. Run the complete checks:

    ```bash
    pnpm test
    pnpm check
    ```

<br>

## 🏗️ Architecture

This project uses Vertical Slice Architecture (VSA) to group code by capability. A slice keeps the code that changes together, including its behavior, UI, and tests. The host is the composition root: it creates the bookmark store and connects the slices into one runnable application. It holds no feature rule.

### When Vertical Slice Architecture fits

VSA fits applications whose capabilities change through distinct user-facing requests. A slice gives one use case a clear home for behavior, UI, tests, and the few shared dependencies it needs.

The trade-offs are that cross-cutting changes can span several slices and that an entity slice becomes a coordination point for its feature slices. Shared rules should live in a module-owned entity slice or a small helper instead of being copied into every feature.

The catalog uses external I/O to fetch products from DummyJSON. The example does not need durable persistence or complex domain invariants, so its catalog handler calls the service directly instead of introducing additional layers. A complex slice can introduce those concerns locally without reorganizing the rest of the application.

#### Comparison with other architecture styles

These styles answer different questions and can be combined:

| Style                        | Main organizing question                                                                      | Relationship to this example                                                                                                                                                                                                  |
| ---------------------------- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layered architecture         | Which technical role owns this code, such as controllers, services, or repositories?          | VSA groups by capability instead of creating application-wide horizontal folders. A slice can still have layers when its complexity justifies them.                                                                           |
| Clean Architecture           | Which way may source dependencies point across entities, use cases, adapters, and frameworks? | Clean Architecture is a dependency and layer strategy. It can be applied inside each slice of a rule-heavy module, but this small example does not need its full set of layers.                                               |
| Hexagonal Architecture       | Which ports isolate the business rules from drivers and driven technologies?                  | A slice can use ports and adapters when it needs swappable I/O or isolated business logic. This example calls DummyJSON directly from the catalog slice.                                                                      |
| Self-contained Systems (SCS) | Which independently operated system owns its UI, logic, and data?                             | A request slice is not automatically an SCS. This example is one application. Splitting catalog or bookmarks into separate SCSs would require separate ownership of data and behavior plus stable API or messaging contracts. |

The key distinction is that VSA is primarily a way to organize application code by capability. It does not require each feature to have identical layers, does not force a service/repository structure, and does not imply a microservice or deployment boundary. For this application's simple slices, the vertical folder is the sufficient boundary; a slice with rules to isolate can hold a hexagon, and a rule-heavy module can apply Clean layers to its slices.

### Overview

Modules group business areas. Feature slices group a request, entity slices hold a shared model or store, and components implement each role.

The diagram shows how the host connects these modules and slices:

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
        ProductsQuery --> Product["product slice: model"]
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

#### Levels of organization

| Level     | Groups                        | Main question                             | Dependency rule in this example                                                                                       | Example                     |
| --------- | ----------------------------- | ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | --------------------------- |
| Module    | Slices of one business area   | Which part of the business is this?       | Modules do not import each other; the host composes their entry points.                                               | `catalog`, `bookmark`       |
| Slice     | One request or entity         | What capability or shared entity is this? | Feature slices use their module's entity slice, not sibling feature slices; entity slices do not import other slices. | `get-products`, `bookmark`  |
| Component | A role within a slice or host | How is that capability implemented?       | Components collaborate inside their owning slice; imports across slices use the allowed entry points.                 | View, handler, model, store |

The levels serve different purposes: modules group business areas, slices keep a change near its use case, and components implement the behavior. Unlike the [Clean Architecture example](https://github.com/adbayb/clean-architecture), these components do not have a prescribed inward layer order. Unlike the [Hexagonal Architecture example](https://github.com/adbayb/hexagonal-architecture), a slice here need not define ports and adapters; `getProducts` calls the supplied fetch implementation directly.

#### Folder structure

The folders mirror the levels above, making those boundaries visible:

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
        get-bookmarks-view.tsx      # view: bookmarks drawer state
        get-bookmarks.ts            # handler: newest-first query on the saved items
        get-bookmarks.test.ts
        get-bookmarks-view.test.tsx
        index.ts
      bookmark.test.ts              # scenario across both feature slices
      index.ts                      # module surface used by the host
    catalog/                        # module
      product/                      # entity slice
        product.ts                  # model
        index.ts
      get-products/                 # feature slice (query)
        get-products-view.tsx       # view: search, sort, loading, and products
        get-products.ts             # handler: title/brand search and price sorting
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
vite.config.ts                    # serves src/hosts/web and builds it to dist/hosts/web
tsconfig.json                     # type-checks source and Vite config
vitest.config.ts                  # keeps slice tests rooted at the package
```

#### How the levels interact at runtime

To illustrate how the levels interact at runtime, the diagram below follows one module, catalog, through one request: loading products.

The catalog view calls `getProducts`, which fetches, filters, and sorts products before the view renders them. Search or sort changes run the query again. When the catalog view loads:

```mermaid
sequenceDiagram
    participant View as Catalog view<br/>(view)
    participant Handler as getProducts<br/>(handler)
    participant API as DummyJSON API

    View->>Handler: getProducts({query, sort})
    Handler->>API: GET /products/
    API-->>Handler: products or error
    Handler-->>View: matching products
```

#### Design principles

- Keep application behavior together with the use case that changes it.
- Give each request a handler in its own feature slice.
- Maximize cohesion within a slice and minimize coupling between slices.
- Organize by capability rather than by technical role.
- Keep modules independent and compose them only at the host.
- Choose the simplest implementation that satisfies the use case.
- Share models and storage through explicit entity slices, not through cross-module imports.
- Refactor when complexity or repeated rules justify a new abstraction.
- Test behavior at the slice level and integrate public contracts at the module and host levels.

### Modules

The application is a modular monolith: one package and one deployment, split into modules by business area. A module owns its data, vocabulary, and public `index.ts`; a slice owns one use case or entity. Module folders use singular nouns, such as `catalog/` and `bookmark/`. The host composes the modules through their public entry points.

A module can choose its own internal design. A module with complex rules could adopt Clean Architecture layers while the others stay simple, as long as its `index.ts` keeps the same contract.

Modules stay folders here. Separate packages would add build and version work, which pays off only when modules need separate releases or stricter isolation than lint provides.

The [folder structure](#folder-structure) above shows every module, slice, and host folder.

#### Host (composition root)

The React host in `hosts/web/` is the composition root: `index.tsx` creates the bookmark store and starts the application, and `main.tsx` composes the views of every module, passing the store to the bookmark views and an action slot to the catalog and bookmark views. It imports module entry points, never feature internals, and holds no feature rule.

#### Shared code

This example has no cross-module shared directory. Keep code in its owning slice or module until multiple consumers need the same behavior; some duplication is cheaper than coordinating a premature abstraction. Within a module, feature slices can share a model or store through an entity slice.

If several modules need the same stable, domain-independent primitive, such as a small pure formatting or validation function with identical semantics, a narrowly scoped shared entry point can be an alternative to duplication. Low update frequency reduces coordination but does not remove coupling: agree on ownership and test the consumers when its contract changes. Avoid a catch-all utility module, shared mutable state, and business models whose meaning differs between modules. An intentionally shared domain model is a separate shared-kernel decision that requires coordination between its owners.

Place such code under `vertical-slice-architecture/src/shared/<slice>/`, alongside `modules/` and `hosts/`. Name each shared slice with a singular noun or noun phrase describing its responsibility, in kebab-case, for example `shared/text-normalization/`. Expose its supported API through its own `index.ts`; keep unrelated primitives in separate slices rather than a single shared barrel.

This is guidance for a future need, not a directory or exception implemented here. Before adding one, update the import rules and verify that allowed shared imports pass while cross-module and cross-feature imports still fail.

#### Interaction patterns

| Need                                      | Pattern                                                                                                 | Trade-off                                                          |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| Share state within a module               | Feature slices use their module's entity slice, as the bookmark features use the bookmark store.        | Changes to the entity slice can affect every consumer.             |
| Place one feature's UI inside another     | The host supplies a consumer-owned slot, as it does for bookmark actions in catalog and bookmark views. | The host must wire and test each composition.                      |
| Pass data between modules                 | The host can map public contracts into each module's vocabulary.                                        | Keep mapping simple and business rules in their owning modules.    |
| Share a generic primitive between modules | A small shared entry point can serve real consumers, after the boundary rules are adapted.              | Changes require coordination; this example does not implement one. |

These are choices for this example, not universal VSA requirements. A direct dependency on a stable public contract can be simpler when the benefit outweighs coupling, but it would require relaxing this repository's current rules. Events can support independent reactions when eventual consistency is acceptable; they also need explicit delivery, duplicate-handling, and ordering decisions. Do not introduce a bus solely to avoid an import.

#### Single-module applications

With only one identified module, omit the `modules/` level: a folder with a single child adds nesting without separating anything. Capabilities belong to the same module when they share a language, data, and an owner, and usually change together. A second module that is only planned does not count.

`src/shared/` is optional in a single-module application (see [Shared code](#shared-code) above); if added, adapt the flat-layout import rules to allow its entry points and verify allowed shared imports and forbidden cross-feature imports.

Flattening removes the module level and its `index.ts`, not the slices:

```text
src/                              # application source
  get-products/                   # feature slice (query)
    get-products-view.tsx         # view
    get-products.ts               # handler
    index.ts                      # slice public surface
  product/                        # entity slice, once two feature slices share it
    product.ts                    # model
    index.ts
  shared/                         # optional shared primitives
  hosts/web/                      # imports each slice's index.ts
```

Adapt `oxlint.config.ts`, whose patterns locate slices under `modules/<module>/`: remove that segment and let the host import the slices. A pattern that matches nothing stops applying silently, so check that a forbidden import still fails. When a second module is identified, move the slices into `modules/<module>/` and add its `index.ts`.

### Slices

Each module contains feature slices and entity slices. Their names distinguish a request from the model and storage shared within the module:

| Element       | Naming convention         | Examples                                              | Contains                                                          |
| ------------- | ------------------------- | ----------------------------------------------------- | ----------------------------------------------------------------- |
| Feature slice | Verb phrase: the use case | `toggle-bookmark/`, `get-bookmarks/`, `get-products/` | The view and handler of one use case, with their tests.           |
| Entity slice  | Singular noun: the entity | `bookmark/`, `product/`                               | The model, storage, and shared rules that the feature slices use. |

Use kebab-case for folders and file names unless tooling mandates another name. Here, `get` names a query that returns data without changing state; `toggle` names a command that changes state.

Because this application has two modules, every slice lives in one, even when a module has a single use case, as `catalog` does. VSA requires neither modules nor entity slices. They are conventions shared with the neighboring [Clean Architecture example](https://github.com/adbayb/clean-architecture), so both repositories can be compared module by module. One name differs: the bookmarks drawer is `get-bookmarks` here and `view-bookmarks` there, because this example uses `get` for every query. With these conventions, each slice has a predictable location, and adding a second use case does not move the first one. An entity slice must not become an entity-wide service that implements every use case.

The host creates the bookmark store and passes it to the bookmark views. It also passes a callback slot to the catalog and bookmarks views so they can render the toggle button without importing its slice.

The catalog gets its products from DummyJSON and preserves source order as the default price sort. The bookmark module accepts any item with an `id` and `title`, not just products, and stores items in memory until the page reloads.

The two bookmark feature slices never import each other. They share the `Bookmark` model and the store through the `bookmark` entity slice, which documents that items are kept from oldest to newest. That order is a documented convention, not a guarantee of the store: the command appends, and the query reverses. `bookmark.test.ts` runs both together to protect it, and `main.test.tsx` checks the rendered result. Changing the entity slice affects both feature slices; changing a view or a handler affects only its own slice, except for the stored order that both handlers rely on.

`oxlint.config.ts` enforces these boundaries. A feature slice can only import the entity slice of its own module, through its `index.ts`. An entity slice cannot import other slices, modules never import each other, and the host can only import module entrypoints. When you add a module or an entity slice, register it in `ENTITY_SLICES` there; until then, lint rejects imports of that entity slice. The rules assume flat slices: before adding subfolders inside a slice, such as a hexagon or Clean Architecture layers, extend them to allow imports within that slice.

The `catalog` entrypoint exposes `GetProductsView`, which accepts an `actionSlot` for each product. The `bookmark` entrypoint exposes `ToggleBookmarkButton`, `GetBookmarksView`, `createBookmarkStore`, and the `Bookmark` and `BookmarkStore` types. `GetBookmarksView` also accepts an `actionSlot`; the host creates one store and passes it to both bookmark views. Tests for handlers import them directly.

This follows [Jimmy Bogard's description of Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/): maximize cohesion within a slice, minimize coupling between slices, and choose the simplest implementation that fits each capability. VSA does not require a universal ban on cross-slice imports. This example forbids feature-to-feature imports and shares a small model and store through an entity slice instead.

The import lint is stricter than the article, which finds "rigid rules around dependency management" rarely useful. It is a choice of this example, not a VSA rule: it keeps the scope of a team or an agent explicit. Relax it when a rule costs more than it protects.

### Components

These components have different responsibilities, but they are not mandatory architecture layers:

| Component | Responsibility                                              | Example                         |
| --------- | ----------------------------------------------------------- | ------------------------------- |
| View      | Renders and handles user interaction.                       | `GetProductsView`               |
| Handler   | Performs a request and receives its dependencies as needed. | `getProducts`, `toggleBookmark` |
| Model     | Describes the data used by a module's feature slices.       | `Product`, `Bookmark`           |
| Store     | Owns bookmark state and notifies subscribers.               | `createBookmarkStore`           |
| Host      | Creates the store and composes module views.                | `hosts/web/`                    |

A slice's `index.ts` is its public surface; the module's `index.ts` exposes what the host needs. These entry points are boundaries, not layers that every request must cross.

#### Naming conventions

Paths below are relative to the slice directory, except the host. Component files are named after their slice, in kebab-case; components and types are PascalCase, handlers are camelCase verbs, and the store factory is `create<Entity>Store`:

| Component | File                                            | Example                                   |
| --------- | ----------------------------------------------- | ----------------------------------------- |
| View      | `<feature>-view.tsx`, `<feature>-button.tsx`    | `GetProductsView`, `ToggleBookmarkButton` |
| Handler   | `<feature>.ts`                                  | `getProducts`, `toggleBookmark`           |
| Model     | `<entity>.ts` in the entity slice               | `Product`, `Bookmark`                     |
| Store     | `<entity>-store.ts` in the entity slice         | `createBookmarkStore`                     |
| Host      | `hosts/web/index.tsx`, `hosts/web/main.tsx`     | `Main`                                    |
| Test      | Colocated `<name>.test.ts` or `<name>.test.tsx` | `get-products.test.ts`                    |

### Implementation choices

#### Development strategy

To add a use case, follow the [CONTRIBUTING.md recipe](https://github.com/adbayb/vertical-slice-architecture/blob/main/CONTRIBUTING.md#how-to-add-a-use-case).

Existing slices should not change. If they do, check whether the new behavior belongs to one of them, or whether a rule must move to the entity slice.

##### Parallel work

These boundaries also help scope multi-agent work. Assign independent slices to agents with explicit paths and expected contracts. Colocating behavior, UI, and tests lets each agent focus on the relevant capability, potentially reducing context and making changes easier to review.

Parallel work still needs coordination. Give shared entity slices, module entrypoints, host wiring, lint configuration, and the lockfile an integration owner. Use separate branches or worktrees for concurrent writers, run focused tests while working, and run workspace checks after integration. Folder boundaries do not prevent conflicting edits, and splitting dependent tasks can cost more coordination than it saves.

#### Testing strategy

Tests are colocated with the code they exercise. Handler tests call functions directly, view tests render components, module tests run slices together, and the host test covers the rendered application.

Run a focused slice or module suite while working:

```bash
pnpm --filter vertical-slice-architecture exec vitest run src/modules/bookmark
pnpm --filter vertical-slice-architecture exec vitest run src/modules/catalog
```

Run `pnpm test` and `pnpm check` after integrating changes. Vitest keeps tests rooted at the package, and `oxlint.config.ts` checks module and slice import boundaries.

#### Request handlers and command-query separation

[Bogard organizes vertical slices around distinct requests](https://www.jimmybogard.com/vertical-slice-architecture/), grouping the concerns that change together. Here, each feature slice has a handler function for its use case, alongside its view and tests. The view handles interaction and rendering; the handler owns the operation's application logic.

| Slice             | Handler          | Request                                                                            |
| ----------------- | ---------------- | ---------------------------------------------------------------------------------- |
| `get-products`    | `getProducts`    | Finds products from DummyJSON, searching title and brand and sorting by price.     |
| `get-bookmarks`   | `getBookmarks`   | Queries the supplied bookmarks, returning them newest first without changing them. |
| `toggle-bookmark` | `toggleBookmark` | Commands the bookmark store to save or remove an item.                             |

This follows command-query separation (CQS): queries return data without changing state, while commands change state. Separating these operations alone does not require a message bus, a handler class, separate databases, or a full CQRS architecture.

The toggle slice also owns `isBookmarked`, used by its handler and button. The bookmarks view owns its drawer state.

The handlers use small procedures similar to [Transaction Script](https://martinfowler.com/eaaCatalog/transactionScript.html): `getProducts` reads the catalog, `getBookmarks` receives its input, and `toggleBookmark` works directly with the supplied store. Tests call each handler directly; the module and host tests cover interactions across slices.

#### Composition and internal design

The composition root creates the bookmark store and wires views. React function components use callback slots to compose actions without importing another slice. The observable store refreshes views through `useSyncExternalStore`.

VSA does not require every slice to use Transaction Script or the same internal design. Start with the simplest implementation, then extract helpers or a domain model when rules grow or recur. The catalog handler accepts a fetch implementation for tests without adding repository or service layers.

Each slice can pick the pattern that matches what is hard in it:

| What is hard                               | Pattern                                                                                                                                                       | Example                                     |
| ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- |
| Nothing, or the order of the steps         | [Transaction Script](https://martinfowler.com/eaaCatalog/transactionScript.html): one procedure per request                                                   | The three feature slices of this repository |
| One decision with many cases               | [Functional core](https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell): a pure function decides, the handler does the I/O | A refund amount                             |
| Rules that several operations must respect | [Domain Model](https://martinfowler.com/eaaCatalog/domainModel.html): the entity slice owns the rules                                                         | An order lifecycle                          |
| Volume, or a chain of transformations      | [Pipeline](https://www.enterpriseintegrationpatterns.com/patterns/messaging/PipesAndFilters.html): small steps over a stream                                  | A file import                               |
| View state                                 | [Model-View-ViewModel](https://learn.microsoft.com/en-us/dotnet/architecture/maui/mvvm): view state and transitions, tested without rendering                 | A multi-step form with undo                 |

Only Transaction Script is implemented here; the other rows are options for harder slices. When rules must also run without real I/O, or several drivers call them, move to a [hexagon](https://github.com/adbayb/hexagonal-architecture). When a rule-heavy module also needs an output layer or one recipe for many contributors, consider [Clean Architecture](https://github.com/adbayb/clean-architecture). Either change stays inside the slice or module, behind the same `index.ts`.

#### Class-based and functional approaches

VSA decides how to organize capabilities. It does not prescribe classes or functions. This example is functional because its current behavior is small:

- Handlers receive the data or store they need as arguments, or fetch the catalog. They keep no state between calls.
- The bookmark store is the only stateful part. A factory function keeps its state private, and each test creates its own store.
- React components and hooks already use a function-oriented model. The views own their local drawer or filter state.

##### Models

Models are readonly data shared within a module:

```ts
export type Product = Readonly<{
	id: string;
	title: string;
	brand: string | undefined;
	price: number;
	thumbnail: string;
}>;
```

##### Handlers

The handler receives its input and fetch implementation as arguments and keeps no state between calls:

```ts
export const getProducts = async (
	input: GetProductsInput = {},
	get: CatalogGet = globalThis.fetch,
): Promise<readonly Product[]> => {
	const response = await get(PRODUCTS_URL, {
		signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
	});
	// Validate and map the response, filter by query, then sort by price.
};
```

##### Stores

The store factory keeps bookmark state in a closure private to the created store:

```ts
export const createBookmarkStore = (): BookmarkStore => {
	const listeners = new Set<() => void>();
	let current: readonly Bookmark[] = [];

	return {
		get() {
			return current;
		},
		set(bookmarks) {
			current = bookmarks;

			for (const listener of listeners) {
				listener();
			}
		},
		subscribe(listener) {
			listeners.add(listener);

			return () => {
				listeners.delete(listener);
			};
		},
	};
};
```

##### Views

The view owns its filter state and calls the handler whenever it changes:

```tsx
export const GetProductsView = (props: GetProductsViewProps) => {
	const [query, setQuery] = useState("");
	const [sort, setSort] = useState<ProductSort>("default");

	useEffect(() => {
		void (async () => {
			setItems(await getProducts({ query, sort }));
		})();
	}, [query, sort]);

	// Render the filters and products from items.
};
```

##### Hosts

The host creates the store once and passes it to the composition root:

```tsx
createRoot(root).render(
	<StrictMode>
		<Main bookmarkStore={createBookmarkStore()} />
	</StrictMode>,
);
```

Classes would be reasonable inside a slice if it acquired stateful collaborators, lifecycle management, rich invariants that need encapsulation, or multiple interchangeable implementations behind a contract. Constructor injection can make those dependencies explicit. A class does not, by itself, make a slice more independent or more testable, and adding one around a simple data transformation would add ceremony without an invariant to protect.

The neighboring [Clean Architecture example](https://github.com/adbayb/clean-architecture) chooses classes for different reasons: its entities, interactors, controllers, presenters, and gateways model explicit roles, constructor-owned dependencies, and domain invariants. Its README also demonstrates functional factories and compares the trade-offs. Those choices are appropriate to that example and are not requirements of VSA. The two approaches can be combined: organize by slice, then choose classes or functions inside each slice based on the behavior being modeled.

## 📚 Resources

- [Vertical Slice Architecture by Jimmy Bogard](https://www.jimmybogard.com/vertical-slice-architecture/)
- [Contoso University by Jimmy Bogard](https://github.com/jbogard/ContosoUniversityDotNetCore-Pages): a Vertical Slice Architecture implementation by the author of the article
- [Clean Architecture example](https://github.com/adbayb/clean-architecture)
- [Hexagonal Architecture example](https://github.com/adbayb/hexagonal-architecture)
- [Stack single-project template](https://github.com/adbayb/stack/tree/main/stack/templates/single-project): workspace bootstrap and tooling
- [Design system](https://github.com/adbayb/design-system): shared React components

<br>

## ✍️ Contribution

Keep behavior and tests next to the slice they cover. Run `pnpm fix` to format and lint the workspace, then `pnpm test` and `pnpm check` before submitting changes. Use Conventional Commits and add a changeset for non-internal changes.

See [CONTRIBUTING.md](https://github.com/adbayb/vertical-slice-architecture/blob/main/CONTRIBUTING.md) for repository guidance.

<br>

## 📖 License

[MIT](https://github.com/adbayb/vertical-slice-architecture/blob/main/LICENSE "License MIT")

<br>
