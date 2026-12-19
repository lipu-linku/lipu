import { client } from "@kulupu-linku/sona/v2/client";
import { error } from "@sveltejs/kit";

import type { RequestHandler } from "./$types";

export const GET: RequestHandler = async ({ fetch, setHeaders }) => {
	const response = await client({ fetch }).jasima.$get();
	if (!response.ok) error(502, "Could not fetch jasima data");
	setHeaders({ "Cache-Control": "s-maxage=31536000" });

	return new Response(response.body, { headers: { "Content-Type": "application/json" } });
};
