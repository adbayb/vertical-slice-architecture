<br>
<div align="center">
    <h1>📦 vertical-slice-architecture</h1>
    <strong>An architectural approach to build modular, maintainable, and feature-oriented systems.</strong>
</div>
<br>
<br>

## ✨ Features

- Organizes the catalog around `get-products`, `toggle-bookmark`, and `get-bookmarks` feature slices.
- Keeps each slice's UI, behavior, and tests together, with no feature-to-feature imports.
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

    Vite starts the host from `src/host/` and prints the local URL.

3. Run the slice tests:

    ```bash
    pnpm --filter vertical-slice-architecture test
    ```

The package entrypoint exposes the views, bookmark action, and `Bookmark` type used by the host. Query helpers remain internal to their slices. Bookmarks in the showcase live in React state and reset when the page reloads.

<br>

## 🌍 Ecosystem

- TypeScript and React slices: `src/`
- Composition host and Vite entrypoint: `src/host/`
- Vitest tests colocated with each package slice
- UI components from `@adbayb/design-system`

<br>

## 🏗️ Architecture

This project uses Vertical Slice Architecture (VSA) to group code by capability. A slice keeps the code that changes together, including its behavior, UI, and tests. The host is the composition root: it connects slices into one runnable application and owns application-wide bookmark state.

```mermaid
flowchart TD
    Host["host: composes views and owns bookmark state"]
    Host --> ProductsView["get-products: UI"]
    ProductsView --> ProductsQuery["get-products: query"]
    Host --> BookmarksView["get-bookmarks: UI"]
    BookmarksView --> BookmarksQuery["get-bookmarks: query"]
    Host --> Toggle["toggle-bookmark: state transition and button"]
```

The source tree makes those boundaries visible:

```text
src/
  get-products/
    get-products.ts             # catalog query and filtering
    get-products-view.tsx       # search, category, sort, and product UI
    get-products.test.ts
    index.ts                    # slice surface used by the package entrypoint
  toggle-bookmark/
    toggle-bookmark.ts          # immutable add/remove transition
    toggle-bookmark-button.tsx
    toggle-bookmark.test.ts
    index.ts
  get-bookmarks/
    get-bookmarks.ts            # newest-first bookmark query
    get-bookmarks-view.tsx      # reading-list UI and drawer state
    get-bookmarks.test.ts
    index.ts
  host/
    app.tsx                     # composition and application state
    main.tsx                    # browser entry point
    index.html
    styles.css
  index.ts                      # minimal package entrypoint
vite.config.ts                  # serves and builds src/host
tsconfig.host.json              # type-checks the host and Vite config
vitest.config.ts                # keeps slice tests rooted at the package
```

### Slice responsibilities and communication

- `get-products` owns the in-memory catalog query, search, category filtering, price sorting, and product view. Its query function is an implementation detail used by that view.
- `toggle-bookmark` owns the pure state transition and the button that requests it. The transition returns a new bookmark list rather than mutating its input.
- `get-bookmarks` owns the newest-first query and the reading-list view, including whether its drawer is open.
- `host` owns the session's bookmark state and composes the three views. It passes a callback slot to the catalog and reading-list views so they can render the toggle button without importing one another.

The bookmark slices use small `{ id, title }` contracts. The host supplies the saved snapshots to the reading-list view and applies the toggle command to its state. The similar shapes in the two slices are intentionally local: neither feature needs to import the other's model. That duplication keeps the feature dependency graph simple and makes each contract independently changeable.

The public `src/index.ts` re-exports only what the host currently consumes: `GetProductsView`, `GetBookmarksView`, `Bookmark`, `toggleBookmark`, and `ToggleBookmarkButton`. Query helpers, their input types, and product implementation types stay inside their slices. Each slice `index.ts` exposes only the pieces needed by the package entrypoint. Tests for internal queries import their implementation directly; the toggle test uses the slice entrypoint because the command is part of the public surface.

This follows [Jimmy Bogard's description of Vertical Slice Architecture](https://www.jimmybogard.com/vertical-slice-architecture/): maximize cohesion within a slice, minimize coupling between slices, and choose the simplest implementation that fits each capability. VSA does not require a universal ban on cross-slice imports. This example chooses not to use them because the contracts are small and the features are independently understandable.

### Patterns and implementation choices

The example uses a small set of patterns that solve present needs:

| Pattern or choice                          | Where it appears                                            | Why it fits                                                                                                |
| ------------------------------------------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Vertical slice / package by feature        | `get-products/`, `toggle-bookmark/`, `get-bookmarks/`       | A change to one capability has a clear home for its behavior, UI, and tests.                               |
| Composition root                           | `host/app.tsx`                                              | One outer module wires the views and owns shared application state.                                        |
| Transaction Script-style procedures        | `get-products.ts`, `get-bookmarks.ts`, `toggle-bookmark.ts` | Each small operation keeps its logic in a single function rather than a layered domain model.              |
| Pure functions for queries and transitions | `get-products.ts`, `get-bookmarks.ts`, `toggle-bookmark.ts` | Inputs and outputs are explicit, results are deterministic, and tests need no database or framework setup. |
| Function components and callback slots     | Slice views and `actionSlot` props                          | Views can compose a consumer-provided action without importing another slice.                              |
| Immutable state updates                    | `toggleBookmark` and host state update                      | The command returns the next value and React receives a new state reference.                               |
| Deliberate contract duplication            | Bookmark item shapes in the two bookmark slices             | The slices stay independent rather than sharing a cross-feature model for two fields.                      |

### What design pattern do the slices use?

As [Martin Fowler describes Transaction Script](https://martinfowler.com/eaaCatalog/transactionScript.html), it "organizes all this logic primarily as a single procedure, making calls directly to the database or through a thin database wrapper." Each procedure handles one request and may validate input or perform calculations. Shared subtasks can be extracted into helper functions. A script may use a database transaction, but the pattern alone does not guarantee atomicity.

The slice functions use a similar, simplified style: each handles one operation, while the React views and host handle presentation and state. For example, `toggleBookmark` checks the supplied list for an item's ID and returns a new list with that item added or all matching items removed:

```ts
import { toggleBookmark } from "vertical-slice-architecture";

const item = { id: "quiet-algorithm", title: "The Quiet Algorithm" };
const saved = toggleBookmark({ bookmarks: [], item }); // [item]
const removed = toggleBookmark({ bookmarks: saved, item }); // []
```

The function does not mutate its input, store the result, or access a database. The host applies the returned list to React state, which resets on reload. Similarly, `getProducts` filters and sorts the in-memory catalog, and `getBookmarks` returns bookmarks in reverse order.

This approach keeps small operations easy to follow and test without adding layers. As business rules grow or recur across operations, separate helpers or a domain model may be useful to avoid duplicating rules. VSA organizes code by capability; it does not require every slice to use Transaction Script or prevent a slice from using another internal design.

There is no external I/O, persistence, or complex business invariant in this showcase. The slices are small, so they do not use Hexagonal Architecture or MVC, and repository, service, port, adapter, event-bus, and dependency-injection layers would add indirection without protecting a real boundary. If a slice later gains complex rules or replaceable I/O, those concerns can be introduced inside that slice without reorganizing the other slices.

### Why this example uses functions instead of classes?

VSA decides how to organize capabilities. It does not prescribe classes or functions. This example is functional because its current behavior is small and mostly stateless:

- Queries accept data and return data. They do not retain identity or mutable state between calls.
- `toggleBookmark` is a deterministic state transition. The host owns the state and supplies the current value.
- React components and hooks already use a function-oriented model. The view owns its local drawer or filter state; the host owns bookmark state.
- Tests can exercise the query and transition functions directly without constructing an object graph.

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

VSA can make agent tasks easier to scope because a slice directory groups the code, tests, and UI for one capability. An implementation task can name one slice, ask an agent to work there, and ask it to run the slice tests. The agent can often avoid loading unrelated features, which can reduce context and make the change easier to review. Small duplicated contracts may cost a few extra lines while avoiding a shared model change that would coordinate several slices.

This is a useful fit for multi-agent work, not an agent-specific architecture or a guarantee of conflict-free edits. The same boundaries help human contributors. The gains depend on tasks being genuinely independent:

- Assign separate agents to separate slices when the requirements do not depend on each other.
- Keep changes to `src/index.ts`, host wiring, package configuration, and cross-slice contracts with one integration owner. These are shared coordination points.
- State each agent's owned paths and expected public contract. A folder boundary is a convention unless tooling or review enforces it.
- Run the slice tests while working, then run the workspace checks and tests after integration.
- Use separate branches or worktrees for concurrent writers. Separate folders reduce overlap, but do not isolate a shared working tree or prevent two agents from editing the same file.
- Avoid splitting one tightly coupled feature across agents merely to increase parallelism. Coordination, conflict resolution, duplicated exploration, and extra context can cost more tokens than the parallel work saves.

Current tooling includes delegated subagents and, in some products, coordinated agent teams and worktree-based parallel sessions. Claude Code documents agent teams as experimental, recommends them for independently owned tasks, and warns about extra coordination and token costs when tasks depend on one another or edit the same files. GitHub Copilot also supports agentic research, implementation, tests, and review in repository workflows. These are tooling capabilities, not properties guaranteed by VSA. VSA makes ownership boundaries easier to name; task decomposition, workspace isolation, contract ownership, and verification remain necessary.

### Self-contained Systems and deployment boundaries

A request slice is not automatically a [Self-contained System](https://scs-architecture.org/). This showcase is one application with its UI, catalog data, and bookmark state in one runtime. If catalog or bookmarks later become separate SCSs, each should own its domain data, logic, and UI, then integrate through stable APIs or asynchronous messaging rather than sharing business code or depending on another system during its request flow.

### References

- [Vertical Slice Architecture by Jimmy Bogard](https://www.jimmybogard.com/vertical-slice-architecture/)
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
