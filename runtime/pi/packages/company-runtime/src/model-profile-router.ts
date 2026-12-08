// Model-aware work profile: a neutral system-prompt addition and request settings chosen by the active model.
//
// The model id is resolved through its family/version chain (for example claude-opus-5-5 -> claude-opus-5 ->
// claude-opus -> claude), and profile rules cascade from the most general match to the most specific one. The
// chain-resolution idea follows pi-eni's model router (MIT); no pi-eni code or prompt text is used here.

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

/** The thinking levels the session accepts. */
export type ThinkingLevel = Parameters<ExtensionAPI["setThinkingLevel"]>[0];

/** The parts of a model the router reads. */
export interface ProfileModel {
	readonly provider: string;
	readonly id: string;
	readonly reasoning?: boolean;
}

/**
 * Apply the active model's profile to the session: the prompt addition on every run, the thinking level when the
 * user selects or cycles to a model (not on restore, which keeps the user's saved level), and the temperature on
 * each provider request that does not already carry one.
 */
export function registerModelProfileRouter(pi: Pick<ExtensionAPI, "on" | "setThinkingLevel">): void {
	pi.on("before_agent_start", (event, ctx) => {
		if (!ctx.model) return undefined;
		const { promptAddition } = resolveModelProfile(ctx.model);
		return { systemPrompt: `${event.systemPrompt}\n\n${promptAddition}` };
	});
	pi.on("model_select", (event) => {
		if (event.source === "restore") return;
		const { thinkingLevel } = resolveModelProfile(event.model);
		if (thinkingLevel !== undefined) pi.setThinkingLevel(thinkingLevel);
	});
	pi.on("before_provider_request", (event, ctx) => {
		if (!ctx.model) return undefined;
		const { temperature } = resolveModelProfile(ctx.model);
		return temperature === undefined ? undefined : withTemperature(ctx.model.api, event.payload, temperature);
	});
}

/** APIs whose request body carries `temperature` at the top level. */
const TOP_LEVEL_TEMPERATURE_APIS = new Set([
	"anthropic-messages",
	"openai-completions",
	"openai-responses",
	"azure-openai-responses",
	"openai-codex-responses",
	"mistral-conversations",
]);

/** APIs whose request carries `temperature` inside `config` (Google GenAI SDK parameters). */
const CONFIG_TEMPERATURE_APIS = new Set(["google-generative-ai", "google-vertex"]);

/**
 * The payload with the profile temperature set, or undefined to leave it unchanged: for an API whose body shape is
 * not known here, and when the request already carries a temperature (an explicit caller choice wins).
 */
export function withTemperature(api: string, payload: unknown, temperature: number): unknown {
	// The payload is the provider's wire body, typed unknown by the hook: check its shape before editing it.
	if (!isRecord(payload)) return undefined;
	if (TOP_LEVEL_TEMPERATURE_APIS.has(api)) {
		return payload.temperature === undefined ? { ...payload, temperature } : undefined;
	}
	if (CONFIG_TEMPERATURE_APIS.has(api)) {
		const config = isRecord(payload.config) ? payload.config : {};
		return config.temperature === undefined ? { ...payload, config: { ...config, temperature } } : undefined;
	}
	return undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** One profile rule. Absent fields inherit from the more general rule. */
export interface ModelProfileRule {
	readonly promptAddition?: string;
	readonly temperature?: number;
	readonly thinkingLevel?: ThinkingLevel;
}

/** The resolved profile for one model. */
export interface ModelWorkProfile {
	/** Chain keys from most specific to most general. */
	readonly chain: readonly string[];
	/** Rule keys that matched, from most specific to most general; empty when only the default applied. */
	readonly matched: readonly string[];
	readonly promptAddition: string;
	readonly temperature?: number;
	readonly thinkingLevel?: ThinkingLevel;
}

/** Applies to every model before any family rule. */
export const DEFAULT_PROFILE_RULE: ModelProfileRule = {
	promptAddition:
		"Work in small, verifiable steps. Read the relevant code before changing it, keep edits within the requested scope, and report only results you observed in tool output.",
};

/**
 * Neutral work guidance per model family. Settings follow the model vendors' published recommendations:
 * OpenAI reasoning models default to medium effort, Google recommends keeping Gemini 3 at temperature 1.0,
 * and DeepSeek recommends temperature 0.0 for coding.
 */
export const MODEL_PROFILE_RULES: Readonly<Record<string, ModelProfileRule>> = {
	claude: {
		promptAddition:
			"Keep changes minimal: add no files, abstractions or refactors the task does not require, and stop once the requested change is complete and verified.",
	},
	gpt: {
		promptAddition:
			"State the assumptions you rely on, follow the project's existing conventions, and carry the task through to a verified end state before reporting.",
		thinkingLevel: "medium",
	},
	gemini: {
		promptAddition:
			"Follow the requested output and tool-call formats exactly, and never invent file paths, APIs or command results.",
		temperature: 1,
	},
	deepseek: {
		promptAddition:
			"Reason about the code you have read, then keep the final answer short and limited to the requested change.",
		temperature: 0,
	},
};

/** The family/version chain of a model id, most specific first. */
export function modelChain(id: string): string[] {
	const normalized = id
		.trim()
		.toLowerCase()
		// Router and gateway ids carry the vendor as a path prefix, e.g. anthropic/claude-opus-5-5.
		.replace(/^.*\//, "")
		// Routing variants such as :batch or :free name the same model.
		.replace(/:[^:]*$/, "")
		// Dated snapshots and moving aliases name a version of the undated model.
		.replace(/-(?:\d{8}|\d{4}-\d{2}-\d{2}|latest|preview)$/, "");
	const chain = [normalized];
	for (let index = normalized.length - 1; index > 0; index--) {
		const character = normalized[index];
		if (character === "-" || character === ".") chain.push(normalized.slice(0, index));
	}
	return chain;
}

/** Resolve the work profile of a model; more specific rules override more general ones field by field. */
export function resolveModelProfile(
	model: ProfileModel,
	rules: Readonly<Record<string, ModelProfileRule>> = MODEL_PROFILE_RULES,
): ModelWorkProfile {
	const chain = modelChain(model.id);
	const matched = chain.filter((key) => Object.hasOwn(rules, key));
	let promptAddition = DEFAULT_PROFILE_RULE.promptAddition ?? "";
	let temperature = DEFAULT_PROFILE_RULE.temperature;
	let thinkingLevel = DEFAULT_PROFILE_RULE.thinkingLevel;
	for (const key of [...matched].reverse()) {
		const rule = rules[key];
		promptAddition = rule.promptAddition ?? promptAddition;
		temperature = rule.temperature ?? temperature;
		thinkingLevel = rule.thinkingLevel ?? thinkingLevel;
	}
	// A thinking level only applies to reasoning models.
	if (!model.reasoning) thinkingLevel = undefined;
	// Providers reject or ignore a custom temperature while extended thinking is on.
	if (thinkingLevel !== undefined && thinkingLevel !== "off") temperature = undefined;
	return {
		chain,
		matched,
		promptAddition,
		...(temperature === undefined ? {} : { temperature }),
		...(thinkingLevel === undefined ? {} : { thinkingLevel }),
	};
}
