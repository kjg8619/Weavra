import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * The Runtime build artifacts among the direct subfolders of `root`, the `packages/*` workspaces: non-private
 * packages as upstream selects them, plus private buildable libraries. Weavra marks every package private, so
 * publication privacy alone would select none of its artifacts.
 * Nested folders are never searched, so leftover build output such as `packages/coding-agent/binaries/<platform>`
 * (which holds copies of the coding-agent's package.json) is not mistaken for a package.
 */
export function getRuntimeArtifactPackages(root = "packages") {
	return readdirSync(root, { withFileTypes: true })
		.filter((entry) => entry.isDirectory() && existsSync(join(root, entry.name, "package.json")))
		.map((entry) => join(root, entry.name))
		.sort()
		.map((directory) => ({
			directory,
			...JSON.parse(readFileSync(join(directory, "package.json"), "utf8")),
		}))
		.filter((pkg) => pkg.private !== true || (typeof pkg.scripts?.build === "string" && (pkg.main || pkg.exports)))
		.map(({ directory, name, version }) => ({ directory, name, version }));
}
