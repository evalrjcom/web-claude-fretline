#!/usr/bin/env node
/**
 * GitHub Pages serves a project site as static files. The SPA shell is
 * index.html; unknown paths (a refreshed /neck, /learn/…) are served as
 * 404.html with the browser URL left intact, so the client router can take over.
 * .nojekyll keeps Jekyll from dropping directories that start with `_`.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const client = join(process.cwd(), "dist", "client");
const indexPath = join(client, "index.html");

if (!existsSync(indexPath)) {
  console.error(`[pages] missing ${indexPath}`);
  process.exit(1);
}

const html = readFileSync(indexPath);
writeFileSync(join(client, "404.html"), html);
writeFileSync(join(client, ".nojekyll"), "");
console.log("[pages] wrote 404.html and .nojekyll in dist/client");
