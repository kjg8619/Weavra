import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { parseDocument } from "yaml";

const root = fileURLToPath(new URL("../../../", import.meta.url));
const productRoot = fileURLToPath(new URL("../../../../../", import.meta.url));
const scripts = (JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { scripts: Record<string, string> })
	.scripts;
const workflowSource = readFileSync(join(productRoot, ".github/workflows/ci.yml"), "utf8");
const validationSource = readFileSync(join(productRoot, "scripts/validate.mjs"), "utf8");
const workflow = parseDocument(workflowSource).toJS() as {
	on: { push: { branches: string[] }; pull_request: { branches?: string[] } | null };
	jobs: Record<
		string,
		{ defaults: { run: { "working-directory": string } }; steps: Array<{ if?: string; run?: string }> }
	>;
};
const runtimeJob = workflow.jobs["runtime-pi"];
describe("FIX-01/02 installation and non-mutating CI contract", () => {
	it("installs the Weavra devlop branch, distinguishes main and historical RC, and keeps rebuild guidance", () => {
		const readme = readFileSync(join(root, "README.md"), "utf8");
		expect(readme).toContain("git clone --branch devlop --single-branch");
		expect(readme).toContain("upstream/base Pi");
		expect(readme).toContain("current Weavra development");
		expect(readme).toContain("immutable historical RC baseline");
		expect(readme).toContain("다시 build");
	});
	it("retains all shared checks while removing only Biome write from CI", () => {
		expect(scripts.check).toBe("node scripts/biome-check.mjs --write && npm run check:base");
		expect(scripts["check:ci"]).toBe("node scripts/biome-check.mjs && npm run check:base");
		expect(scripts["check:base"].split(" && ")).toEqual([
			"npm run check:pinned-deps",
			"npm run check:runtime-deps",
			"npm run check:ts-imports",
			"npm run check:entry-graphs",
			"npm run check:install-lock:coding-agent",
			"tsc --noEmit",
			"tsc --noEmit -p packages/coding-agent/examples/tsconfig.json",
			"npm run check:browser-smoke",
		]);
	});
	it("non-write Biome fails an unformatted fixture without fixing its bytes", () => {
		const cwd = mkdtempSync(join(tmpdir(), "weavra-ci-format-"));
		try {
			const source = "export const example={value:1};\n";
			writeFileSync(join(cwd, "fixture.js"), source);
			const args = scripts["check:ci"].split(" && ")[0].split(" ").slice(1);
			const result = spawnSync(process.execPath, [join(root, args[0]), ...args.slice(1)], {
				cwd,
				encoding: "utf8",
				timeout: 10000,
			});
			expect(result.error).toBeUndefined();
			expect(result.status).not.toBe(0);
			expect(result.stdout + result.stderr).toContain("format");
			expect(readFileSync(join(cwd, "fixture.js"), "utf8")).toBe(source);
		} finally {
			rmSync(cwd, { recursive: true, force: true });
		}
	});
	it("runs main/devlop push and PR with isolated tests and a final tracked-source guard", () => {
		expect(workflow.on.push.branches).toEqual(expect.arrayContaining(["main", "devlop"]));
		expect(workflow.on).toHaveProperty("pull_request");
		if (workflow.on.pull_request?.branches) {
			expect(workflow.on.pull_request.branches).toEqual(expect.arrayContaining(["main", "devlop"]));
		}
		expect(runtimeJob.defaults.run["working-directory"]).toBe("runtime/pi");
		expect(runtimeJob.steps.some((step) => step.run === "node ../../scripts/validate.mjs pi")).toBe(true);
		const ciCheck = validationSource.indexOf('["npm", "run", "check:ci"]');
		expect(ciCheck).toBeGreaterThanOrEqual(0);
		expect(validationSource.indexOf('["npm", "run", "check"]')).toBeGreaterThan(ciCheck);
		expect(validationSource).toContain('["bash", "./test.sh"]');
		expect(runtimeJob.steps.at(-1)).toMatchObject({ if: "always()", run: "git diff --exit-code HEAD --" });
		expect(workflowSource).not.toMatch(/git\s+(?:reset|checkout|stash|clean)/);
		expect(readFileSync(join(root, "test.sh"), "utf8")).toMatch(/env -i "\$\{test_env\[@\]\}" npm test/);
	});
	it("hydrates ignored data then builds committed source instead of regenerating tracked catalogs", () => {
		const commands = runtimeJob.steps.flatMap((step) => step.run ?? []);
		const hydrate = commands.indexOf("npm run hydrate:model-data");
		expect(hydrate).toBeGreaterThanOrEqual(0);
		expect(commands.indexOf("npm run build:offline")).toBeGreaterThan(hydrate);
		expect(commands).not.toContain("npm run build");
		const ai = JSON.parse(readFileSync(join(root, "packages/ai/package.json"), "utf8")) as {
			scripts: Record<string, string>;
		};
		expect(ai.scripts["hydrate-model-data"]).toContain("--data-only");
		expect(readFileSync(join(root, ".gitignore"), "utf8")).toContain("packages/ai/src/providers/data/");
	});
});
