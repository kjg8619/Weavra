import { piDecisionApi } from "../api/pi-decision.lazy.ts";
import { piImageApi } from "../api/pi-image.lazy.ts";
import { piMessagesApi } from "../api/pi-messages.lazy.ts";
import { envApiKeyAuth, lazyOAuth } from "../auth/helpers.ts";
import { loadRadiusOAuth } from "../auth/oauth/load.ts";
import type { Provider } from "../models.ts";
import type { ClassifierModel, ImageModel, Model } from "../types.ts";
import { isModelType } from "../utils/model-operations.ts";
import { getRadiusAllModelsFromConfig, loadRadiusGatewayConfig, normalizeRadiusGatewayUrl } from "./radius-config.ts";

export interface RadiusProviderOptions {
	id?: string;
	name?: string;
	gateway: string;
}

type RadiusModel = Model<"pi-messages"> | ClassifierModel<"pi-decision"> | ImageModel<"pi-image">;

/** Radius gateway provider with a persisted, dynamically refreshed catalog. */
export function radiusProvider(options: RadiusProviderOptions): Provider<"pi-messages"> {
	const id = options.id ?? "radius";
	const name = options.name ?? "Radius";
	if (!options.gateway?.trim()) throw new Error("An explicit Radius gateway is required");
	const gateway = normalizeRadiusGatewayUrl(options.gateway);
	const source = new URL("/v1/config", gateway).href;
	// Gateway catalog for this account, scoped to the explicit gateway that produced it.
	let dynamicModels: RadiusModel[] | undefined;
	const streams = piMessagesApi();
	const classifiers = piDecisionApi();
	const images = piImageApi();

	return {
		id,
		name,
		auth: {
			apiKey: envApiKeyAuth("Radius API key", ["RADIUS_API_KEY"]),
			oauth: lazyOAuth({ name, load: () => loadRadiusOAuth({ name, gateway }) }),
		},
		getModels: () =>
			(dynamicModels ?? []).filter((model): model is Model<"pi-messages"> => isModelType(model, "chat")),
		getAllModels: () => dynamicModels ?? [],
		refreshModels: async (context) => {
			const stored = context.stored?.source === source ? context.stored : undefined;
			if (stored) {
				const restored = stored.models.filter(
					(model): model is RadiusModel =>
						model.provider === id &&
						(isModelType(model, "chat") || isModelType(model, "classifier") || isModelType(model, "image")),
				);
				if (
					!(await context.publish({
						update: () => {
							dynamicModels = restored;
						},
					}))
				) {
					return;
				}
			}

			if (!context.allowNetwork || context.signal.aborted) return;
			const apiKey = context.credential?.type === "oauth" ? context.credential.access : context.credential?.key;
			const config = await loadRadiusGatewayConfig(gateway, apiKey, context.signal);
			if (context.signal.aborted) return;
			const refreshed = getRadiusAllModelsFromConfig(id, config);
			await context.publish({
				persist: { models: refreshed, source, checkedAt: Date.now() },
				update: () => {
					dynamicModels = refreshed;
				},
			});
		},
		stream: (model, context, streamOptions) => streams.stream(model, context, streamOptions),
		streamSimple: (model, context, streamOptions) => streams.streamSimple(model, context, streamOptions),
		classify: (model, context, classifyOptions) => classifiers.classify(model, context, classifyOptions),
		generateImages: (model, context, imageOptions) => images.generateImages(model, context, imageOptions),
	};
}
