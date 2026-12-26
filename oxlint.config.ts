import config from "@adbayb/stack/oxlint";

const PACKAGE_NAME = "vertical-slice-architecture";
const SOURCE = `${PACKAGE_NAME}/src`;
const MODULES = `${SOURCE}/modules`;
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
		restrictImports([`${MODULES}/*/index.ts`], [...PARENT_IMPORTS, ...CHILD_IMPORTS]),
		// Feature slices can only import the entity slice of their module.
		restrictImports([`${MODULES}/bookmark/*/**`], [...PARENT_IMPORTS, "!../bookmark"]),
		restrictImports([`${MODULES}/catalog/*/**`], [...PARENT_IMPORTS, "!../product"]),
		// Entity slices do not depend on the slices that use them.
		restrictImports(
			[`${MODULES}/bookmark/bookmark/**`, `${MODULES}/catalog/product/**`],
			PARENT_IMPORTS,
		),
		restrictImports([`${SOURCE}/hosts/**`], [...PARENT_IMPORTS, "!../../index"]),
	],
};
