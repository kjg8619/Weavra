import { normalizeRadiusGatewayUrl } from "@earendil-works/pi-ai/providers/radius-config";

export const RADIUS_PROVIDER_ID = "radius";
export const ENV_RADIUS_GATEWAY = "PI_RADIUS_GATEWAY";

/** Radius gateway origin. Weavra ships no default vendor gateway, so only `PI_RADIUS_GATEWAY` selects one. */
export function getRadiusGatewayUrl(): string | undefined {
	const gateway = process.env[ENV_RADIUS_GATEWAY]?.trim();
	return gateway ? normalizeRadiusGatewayUrl(gateway) : undefined;
}

/** MCP endpoint of the explicitly configured Radius gateway, if any. */
export function getRadiusMcpUrl(): string | undefined {
	const gateway = getRadiusGatewayUrl();
	return gateway ? `${gateway}/mcp` : undefined;
}
