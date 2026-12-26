import config from "@adbayb/stack/oxlint";

const PACKAGE_NAME = "vertical-slice-architecture";
const SOURCE = `${PACKAGE_NAME}/src`;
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
								"Slices must not import each other. Share through the feature model or store.",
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
		// Shared feature files must not depend on the slices that use them.
		restrictImports(
			[`${SOURCE}/bookmarks/bookmark.ts`, `${SOURCE}/bookmarks/bookmark-store.ts`],
			[...PARENT_IMPORTS, ...CHILD_IMPORTS],
		),
		restrictImports(
			[`${SOURCE}/bookmarks/*/**`],
			[...PARENT_IMPORTS, "!../bookmark", "!../bookmark-store"],
		),
		restrictImports([`${SOURCE}/hosts/**`], [...PARENT_IMPORTS, "!../../index"]),
	],
};
