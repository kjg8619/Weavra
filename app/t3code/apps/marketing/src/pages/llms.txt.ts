import type { APIRoute } from "astro";
import { GITHUB_REPOSITORY_URL } from "../lib/site";

export const GET: APIRoute = () =>
  new Response(
    `# Weavra

Weavra is in development. Build from the source checkout: ${GITHUB_REPOSITORY_URL}.
There are no hosted installers, public app stores, or automatic updates.
`,
    { headers: { "Content-Type": "text/plain; charset=utf-8" } },
  );
