import { describe, it, expect, afterAll } from "bun:test";
import { audit, renderAudit } from "../src/audit.ts";
import { mkdirSync, writeFileSync, rmSync } from "node:fs";
import { join } from "node:path";

const tmp = "/tmp/eternal-ui-audit-test";

afterAll(() => {
  try { rmSync(tmp, { recursive: true, force: true }); } catch {}
});

function makeFixture() {
  mkdirSync(join(tmp, "xml"), { recursive: true });
  // A monolith + condition-spaghetti + hardcoded-pixels XML.
  writeFileSync(
    join(tmp, "xml", "Home.xml"),
    Array.from({ length: 600 }, () => '<control><visible>Skin.HasSetting(ClassicEternal)</visible><left>2</left><top>50</top></control>').join("\n"),
  );
  // A bare-except + module-side-effect Python helper.
  writeFileSync(
    join(tmp, "helper.py"),
    "dialog = xbmcgui.Dialog()\nwindow = xbmcgui.Window(10000)\ntry:\n    pass\nexcept:\n    pass\n",
  );
}

describe("eternal-ui audit", () => {
  it("detects monolith, condition-spaghetti, hardcoded-pixels, bare-except, module-side-effect", () => {
    makeFixture();
    const { issues, summary } = audit(tmp);
    expect(summary["monolith"]).toBeGreaterThan(0);
    expect(summary["condition-spaghetti"]).toBeGreaterThan(0);
    expect(summary["hardcoded-pixels"]).toBeGreaterThan(0);
    expect(summary["bare-except"]).toBeGreaterThan(0);
    expect(summary["module-side-effect"]).toBeGreaterThan(0);
  });

  it("renders a report with issue counts", () => {
    const { issues, summary } = audit(tmp);
    const report = renderAudit(tmp, { issues, summary });
    expect(report).toContain("eternal-ui audit");
    expect(report).toContain("issues:");
    expect(report).toContain("bare-except");
  });
});