import config from "@adbayb/stack/oxlint";

const PACKAGE_NAME = "vertical-slice-architecture";
const SOURCE = `${PACKAGE_NAME}/src`;
const MODULES = `${SOURCE}/modules`;

/** The entity slices of each module. Register new modules and entity slices here. */
const ENTITY_SLICES = {
	bookmark: ["bookmark"],
	catalog: ["product"],
};

const PARENT_IMPORTS = ["..", "../**", "./..", "./../**", PACKAGE_NAME, `${PACKAGE_NAME}/**`];
const CHILD_IMPORTS = ["./*/**"];

const restrictImports = (files: string[], group: string[]) => {
	return {
		files,
		rules: {
			"no-restricted-imports": [
				"error",
				{
					patterns: [
						{
							group,
							message:
								"Feature slices and modules must not import each other. Share through an entity slice, and import a slice or a module through its index.",
						},
					],
				},
			],
		},
	};
};

export default {
	...config,
	overrides: [
		...config.overrides,
		restrictImports([`${SOURCE}/**`], PARENT_IMPORTS),
		// Entrypoints and other files outside slices only use the index of a module or a slice.
		restrictImports([`${SOURCE}/*`], [...PARENT_IMPORTS, "./modules/*/**"]),
		restrictImports([`${MODULES}/*/*`], [...PARENT_IMPORTS, ...CHILD_IMPORTS]),
		// Scenario tests of a module run the internal handlers of its slices.
		restrictImports([`${MODULES}/*/*.test.ts`], PARENT_IMPORTS),
		...Object.entries(ENTITY_SLICES).flatMap(([module, entitySlices]) => {
			return [
				// Feature slices can only import the entity slices of their module.
				restrictImports(
					[`${MODULES}/${module}/*/**`],
					[
						...PARENT_IMPORTS,
						...entitySlices.map((entitySlice) => {
							return `!../${entitySlice}`;
						}),
					],
				),
				// Entity slices do not depend on other slices.
				restrictImports(
					entitySlices.map((entitySlice) => {
						return `${MODULES}/${module}/${entitySlice}/**`;
					}),
					PARENT_IMPORTS,
				),
			];
		}),
		restrictImports(
			[`${SOURCE}/hosts/**`],
			[
				...PARENT_IMPORTS,
				...Object.keys(ENTITY_SLICES).map((module) => {
					return `!../../modules/${module}`;
				}),
			],
		),
	],
};
