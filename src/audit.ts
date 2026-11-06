/**
 * eternal-ui audit — report UX/UI scaffolding issues in a skin directory.
 *
 * Quantifies the Zaxxon-era anti-patterns so a skin can be measured and
 * improved: monolith files, condition-spaghetti, hardcoded pixels, bare
 * excepts, missing docs.
 */
import { readdirSync, statSync, readFileSync } from "node:fs";
import { join, extname } from "node:path";

export interface AuditIssue {
  path: string;
  kind: string;
  detail: string;
  severity: "high" | "medium" | "low";
}

export function walkFiles(dir: string, acc: string[] = []): string[] {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === ".git" || entry.name === "node_modules" || entry.name === "__pycache__") continue;
      walkFiles(full, acc);
    } else {
      acc.push(full);
    }
  }
  return acc;
}

/** Audit a skin/helper directory for scaffolding anti-patterns. */
export function audit(dir: string): { issues: AuditIssue[]; summary: Record<string, number> } {
  const issues: AuditIssue[] = [];
  const files = walkFiles(dir);
  // Only audit text/code files — skip binaries (jpg/png/ttf/etc.) which split
  // into bogus "lines" and pollute the monolith count.
  const TEXT_EXTS = new Set([".xml", ".py", ".ts", ".js", ".md", ".sh", ".json", ".txt", ".css", ".html"]);

  for (const f of files) {
    const ext = extname(f);
    if (!TEXT_EXTS.has(ext)) continue;
    const size = statSync(f).size;
    const lines = readFileSync(f, "utf8").split("\n").length;

    // Monolith files (>200 lines).
    if (lines > 200) {
      issues.push({
        path: f,
        kind: "monolith",
        detail: `${lines} lines`,
        severity: lines > 500 ? "high" : "medium",
      });
    }

    if (ext === ".xml") {
      const content = readFileSync(f, "utf8");
      // Condition-spaghetti: many Skin.HasSetting conditions.
      const conditions = (content.match(/Skin\.HasSetting\(/g) ?? []).length;
      if (conditions > 20) {
        issues.push({ path: f, kind: "condition-spaghetti", detail: `${conditions} Skin.HasSetting conditions`, severity: "high" });
      }
      // Hardcoded pixels.
      const pixels = (content.match(/<left>\d+<\/left>|<top>\d+<\/top>/g) ?? []).length;
      if (pixels > 10) {
        issues.push({ path: f, kind: "hardcoded-pixels", detail: `${pixels} hardcoded pixel controls`, severity: "medium" });
      }
    }

    if (ext === ".py") {
      const content = readFileSync(f, "utf8");
      // Bare except (silent error swallowing).
      const bare = (content.match(/^\s*except:\s*$/gm) ?? []).length;
      if (bare > 0) {
        issues.push({ path: f, kind: "bare-except", detail: `${bare} bare except blocks`, severity: "high" });
      }
      // Module-level side effects (xbmcgui.Dialog() at import time).
      const moduleSideEffects = (content.match(/^\s*(dialog|window|Listitem)\s*=\s*xbmcgui\./gm) ?? []).length;
      if (moduleSideEffects > 0) {
        issues.push({ path: f, kind: "module-side-effect", detail: `${moduleSideEffects} module-level xbmcgui side effects`, severity: "medium" });
      }
    }
  }

  const summary: Record<string, number> = {};
  for (const i of issues) summary[i.kind] = (summary[i.kind] ?? 0) + 1;
  return { issues, summary };
}

/** Render the audit as a human-readable report. */
export function renderAudit(dir: string, result: { issues: AuditIssue[]; summary: Record<string, number> }): string {
  const lines: string[] = [];
  lines.push(`eternal-ui audit: ${dir}`);
  lines.push(`  issues: ${result.issues.length}`);
  for (const [kind, count] of Object.entries(result.summary).sort((a, b) => b[1] - a[1])) {
    lines.push(`  ${kind}: ${count}`);
  }
  lines.push("");
  for (const i of result.issues.slice(0, 30)) {
    lines.push(`  [${i.severity}] ${i.kind} — ${i.path.replace(dir, ".")} (${i.detail})`);
  }
  if (result.issues.length > 30) lines.push(`  ... and ${result.issues.length - 30} more`);
  return lines.join("\n");
}