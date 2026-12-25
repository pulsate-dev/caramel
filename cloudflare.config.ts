import { bindings, defineConfig } from "cf/config";

import * as entrypoint from "./workers/app.ts" with { type: "cf-worker" };

// Select a configuration with `--mode`. Modes are not merged with each other.
export default defineConfig(({ mode }) => {
  const worker = {
    // Keep the same name in every mode: `demo` deploys to the live "caramel".
    name: "caramel",
    compatibilityDate: "2025-04-04",
    entrypoint,
    observability: { enabled: true },
  };
  const localEnv = {
    API_BASE_URL: bindings.text("http://localhost:3000"),
    INSTANCE_FQDN: bindings.text("example.com"),
  };

  switch (mode) {
    case "demo":
      return {
        worker: {
          ...worker,
          domains: ["caramel.pulsate.dev"],
          workersDev: false,
          previewUrls: false,
          env: {
            API_BASE_URL: bindings.text("https://demo.pulsate.dev"),
            INSTANCE_FQDN: bindings.text("demo.pulsate.dev"),
          },
        },
      };
    case "ci":
      return {
        worker: {
          ...worker,
          env: {
            ...localEnv,
            TURNSTILE_KEY: bindings.text("1x00000000000000000000AA"),
          },
        },
      };
    default:
      return { worker: { ...worker, env: localEnv } };
  }
});
