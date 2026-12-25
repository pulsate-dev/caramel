import { createRequestHandler, RouterContextProvider } from "react-router";

import { cloudflareContext } from "~/lib/cloudflareContext";

const requestHandler = createRequestHandler(
  () => import("virtual:react-router/server-build"),
  // MODE is the Cloudflare config mode ("demo", "ci"), not a server mode.
  import.meta.env.DEV ? "development" : "production"
);

export default {
  async fetch(request, env, ctx) {
    const context = new RouterContextProvider();
    context.set(cloudflareContext, { env, ctx });
    return requestHandler(request, context);
  },
} satisfies ExportedHandler<Env>;
