#!/usr/bin/env bun
/**
 * eternal-ui CLI — generate + audit the eternal Kodi skin from a schema.
 *
 * Commands:
 *   build <schema.ts> [--out <dir>]   generate XML from a schema
 *   audit <dir>                       report UX/UI scaffolding issues
 *   help | --help | -h                show usage
 */
import { generateSkin } from "../src/generator.ts";
import { audit, renderAudit } from "../src/audit.ts";
import type { Skin } from "../src/schema.ts";
import { writeFileSync, mkdirSync } from "node:fs";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const cmd = args[0] ?? "help";

function printHelp() {
  console.log(`eternal-ui — generate + audit the eternal Kodi skin from a declarative schema

USAGE
  eternal-ui <command> [args]

COMMANDS
  build <schema.ts> [--out <dir>]
      Generate Kodi skin XML from a TS schema (default export or 'skin' export).
      --out <dir>   output directory (default: dist)

  audit <dir>
      Report UX/UI scaffolding issues in a skin/helper directory: monolith
      files, condition-spaghetti, hardcoded pixels, bare excepts, module-level
      side effects.

  help | --help | -h
      Show this help.

EXAMPLES
  eternal-ui build examples/skin.ts --out dist
  eternal-ui audit /storage/.kodi/addons/skin.eternal
`);
}

if (cmd === "build") {
  const schemaPath = args[1];
  const outDir = args.includes("--out") ? args[args.indexOf("--out") + 1] : "dist";
  if (!schemaPath) {
    console.error("usage: eternal-ui build <schema.ts> [--out <dir>]");
    process.exit(1);
  }
  const mod = await import(resolve(process.cwd(), schemaPath));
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
} else if (cmd === "audit") {
  const dir = args[1];
  if (!dir) {
    console.error("usage: eternal-ui audit <dir>");
    process.exit(1);
  }
  const result = audit(resolve(process.cwd(), dir));
  console.log(renderAudit(dir, result));
} else if (cmd === "help" || cmd === "--help" || cmd === "-h") {
  printHelp();
} else {
  console.error(`eternal-ui: unknown command '${cmd}'. Run 'eternal-ui --help' for usage.`);
  process.exit(1);
}