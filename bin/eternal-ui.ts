#!/usr/bin/env bun
/**
 * eternal-ui CLI — generate the eternal Kodi skin XML from a schema.
 *
 * Usage:
 *   bun bin/eternal-ui.ts build <schema.ts> [--out <dir>]   # emit XML files
 *   bun bin/eternal-ui.ts audit <skinDir>                   # report scaffolding issues
 */
import { generateSkin } from "../src/generator.ts";
import type { Skin } from "../src/schema.ts";
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const cmd = args[0] ?? "help";

if (cmd === "build") {
  const schemaPath = args[1];
  const outDir = args.includes("--out") ? args[args.indexOf("--out") + 1] : "dist";
  if (!schemaPath) {
    console.error("usage: eternal-ui build <schema.ts> [--out <dir>]");
    process.exit(1);
  }
  const mod = await import(join(process.cwd(), schemaPath));
  const skin: Skin = mod.default ?? mod.skin;
  if (!skin) {
    console.error(`eternal-ui: no default export or 'skin' export in ${schemaPath}`);
    process.exit(1);
  }
  mkdirSync(outDir, { recursive: true });
  const files = generateSkin(skin);
  for (const [path, xml] of Object.entries(files)) {
    const full = join(outDir, path);
    mkdirSync(join(outDir, path.split("/").slice(0, -1).join("/")), { recursive: true });
    writeFileSync(full, xml);
    console.log(`wrote ${full} (${xml.length} bytes)`);
  }
  console.log(`eternal-ui: generated ${Object.keys(files).length} files from schema`);
} else if (cmd === "help") {
  console.log("eternal-ui — eternal Kodi skin generator\n\n  build <schema.ts> [--out <dir>]   generate XML from schema");
} else {
  console.error(`eternal-ui: unknown command '${cmd}'`);
  process.exit(1);
}