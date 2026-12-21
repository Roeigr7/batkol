// OpenNext adapter config for Cloudflare Workers.
// The site's pages are all prerendered, so no incremental cache (R2) is needed.
import { defineCloudflareConfig } from "@opennextjs/cloudflare";

export default defineCloudflareConfig({});
