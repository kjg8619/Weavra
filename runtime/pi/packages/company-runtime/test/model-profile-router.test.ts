import { describe, expect, it } from "vitest";
import {
	DEFAULT_PROFILE_RULE,
	MODEL_PROFILE_RULES,
	type ModelProfileRule,
	modelChain,
	registerModelProfileRouter,
	resolveModelProfile,
	withTemperature,
} from "../src/model-profile-router.ts";

describe("modelChain", () => {
	it("walks family and version boundaries from the most specific id", () => {
		expect(modelChain("claude-opus-5-5")).toEqual(["claude-opus-5-5", "claude-opus-5", "claude-opus", "claude"]);
		expect(modelChain("gpt-5.6-sol")).toEqual(["gpt-5.6-sol", "gpt-5.6", "gpt-5", "gpt"]);
	});

	it("drops gateway prefixes, routing variants, dated snapshots and case", () => {
		expect(modelChain("anthropic/Claude-Sonnet-4-20250514")).toEqual(["claude-sonnet-4", "claude-sonnet", "claude"]);
		expect(modelChain("mistralai/mistral-large-2512:batch")[0]).toBe("mistral-large-2512");
		expect(modelChain("gemini-3-pro-preview")).toEqual(["gemini-3-pro", "gemini-3", "gemini"]);
		expect(modelChain("deepseek-chat-latest")).toEqual(["deepseek-chat", "deepseek"]);
	});

	it("keeps an id without separators as a single key", () => {
		expect(modelChain("balanced")).toEqual(["balanced"]);
	});
});

describe("resolveModelProfile", () => {
	it("uses only the default rule for an unknown family", () => {
		const profile = resolveModelProfile({ provider: "local", id: "llama-4-scout", reasoning: true });
		expect(profile.matched).toEqual([]);
		expect(profile.promptAddition).toBe(DEFAULT_PROFILE_RULE.promptAddition);
		expect(profile.temperature).toBeUndefined();
		expect(profile.thinkingLevel).toBeUndefined();
	});

	it("matches the family through a versioned, routed id", () => {
		const profile = resolveModelProfile({ provider: "openrouter", id: "anthropic/claude-opus-5-5", reasoning: true });
		expect(profile.matched).toEqual(["claude"]);
		expect(profile.promptAddition).toBe(MODEL_PROFILE_RULES.claude.promptAddition);
	});

	it("cascades rules field by field, the most specific match winning", () => {
		const rules: Record<string, ModelProfileRule> = {
			gpt: { promptAddition: "family", temperature: 0.2 },
			"gpt-5": { promptAddition: "version" },
			"gpt-5.6-sol": { temperature: 0.7 },
		};
		const profile = resolveModelProfile({ provider: "openai", id: "gpt-5.6-sol", reasoning: false }, rules);
		expect(profile.matched).toEqual(["gpt-5.6-sol", "gpt-5", "gpt"]);
		expect(profile.promptAddition).toBe("version");
		expect(profile.temperature).toBe(0.7);
	});

	it("applies a thinking level only to reasoning models", () => {
		expect(resolveModelProfile({ provider: "openai", id: "gpt-5.6-sol", reasoning: true }).thinkingLevel).toBe(
			"medium",
		);
		expect(
			resolveModelProfile({ provider: "openai", id: "gpt-4.1", reasoning: false }).thinkingLevel,
		).toBeUndefined();
	});

	it("drops the temperature while thinking is on, and keeps it when thinking is off", () => {
		const rules: Record<string, ModelProfileRule> = {
			test: { temperature: 0.3, thinkingLevel: "high" },
			"test-quiet": { thinkingLevel: "off" },
		};
		const thinking = resolveModelProfile({ provider: "p", id: "test-model", reasoning: true }, rules);
		expect(thinking).toMatchObject({ thinkingLevel: "high" });
		expect(thinking.temperature).toBeUndefined();
		const quiet = resolveModelProfile({ provider: "p", id: "test-quiet-1", reasoning: true }, rules);
		expect(quiet).toMatchObject({ thinkingLevel: "off", temperature: 0.3 });
	});

	it("carries the vendor-recommended temperature for non-reasoning families", () => {
		expect(resolveModelProfile({ provider: "google", id: "gemini-3-pro", reasoning: false }).temperature).toBe(1);
		expect(resolveModelProfile({ provider: "deepseek", id: "deepseek-chat", reasoning: false }).temperature).toBe(0);
	});

	it("ships only neutral work guidance (no persona or override text)", () => {
		for (const rule of [DEFAULT_PROFILE_RULE, ...Object.values(MODEL_PROFILE_RULES)]) {
			expect(rule.promptAddition?.length ?? 0).toBeGreaterThan(0);
			expect(rule.promptAddition).not.toMatch(/\b(you are|act as|persona|ignore (all|previous)|jailbreak)\b/i);
		}
	});
});

describe("withTemperature", () => {
	it("sets a top-level temperature for message-style APIs", () => {
		expect(withTemperature("openai-completions", { model: "m" }, 0)).toEqual({ model: "m", temperature: 0 });
		expect(withTemperature("anthropic-messages", { model: "m" }, 1)).toEqual({ model: "m", temperature: 1 });
	});

	it("sets the temperature inside config for Google GenAI APIs", () => {
		expect(withTemperature("google-generative-ai", { model: "m", config: { maxOutputTokens: 8 } }, 1)).toEqual({
			model: "m",
			config: { maxOutputTokens: 8, temperature: 1 },
		});
		expect(withTemperature("google-vertex", { model: "m" }, 1)).toEqual({ model: "m", config: { temperature: 1 } });
	});

	it("keeps an explicit temperature and leaves unknown APIs and shapes unchanged", () => {
		expect(withTemperature("openai-completions", { temperature: 0.4 }, 0)).toBeUndefined();
		expect(withTemperature("google-vertex", { config: { temperature: 0.4 } }, 1)).toBeUndefined();
		expect(withTemperature("bedrock-converse-stream", { model: "m" }, 0)).toBeUndefined();
		expect(withTemperature("openai-completions", "raw", 0)).toBeUndefined();
	});
});

describe("registerModelProfileRouter", () => {
	type Handler = (event: Record<string, unknown>, ctx: { model?: unknown }) => unknown;
	function register() {
		const handlers = new Map<string, Handler>();
		const levels: string[] = [];
		// The fake implements only the two members the router uses; ExtensionAPI.on is an overload set a plain
		// recorder cannot satisfy structurally.
		const pi = {
			on: (name: string, handler: Handler) => handlers.set(name, handler),
			setThinkingLevel: (level: string) => levels.push(level),
		} as unknown as Parameters<typeof registerModelProfileRouter>[0];
		registerModelProfileRouter(pi);
		return { handlers, levels };
	}
	const gpt = { provider: "openai", id: "gpt-5.6-sol", api: "openai-responses", reasoning: true };
	const deepseek = { provider: "deepseek", id: "deepseek-chat", api: "openai-completions", reasoning: false };

	it("appends the profile prompt addition to the system prompt", () => {
		const { handlers } = register();
		const result = handlers.get("before_agent_start")?.({ systemPrompt: "base" }, { model: gpt });
		expect(result).toEqual({ systemPrompt: `base\n\n${MODEL_PROFILE_RULES.gpt.promptAddition}` });
		expect(handlers.get("before_agent_start")?.({ systemPrompt: "base" }, {})).toBeUndefined();
	});

	it("sets the thinking level on a user model change but not on restore", () => {
		const { handlers, levels } = register();
		handlers.get("model_select")?.({ model: gpt, source: "restore" }, {});
		expect(levels).toEqual([]);
		handlers.get("model_select")?.({ model: gpt, source: "set" }, {});
		handlers.get("model_select")?.({ model: deepseek, source: "cycle" }, {});
		expect(levels).toEqual(["medium"]);
	});

	it("adds the profile temperature to provider requests", () => {
		const { handlers } = register();
		expect(handlers.get("before_provider_request")?.({ payload: { model: "x" } }, { model: deepseek })).toEqual({
			model: "x",
			temperature: 0,
		});
		expect(handlers.get("before_provider_request")?.({ payload: { model: "x" } }, { model: gpt })).toBeUndefined();
	});
});
