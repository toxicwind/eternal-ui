import { describe, it, expect } from "bun:test";
import { generateSkin, resolveLayout } from "../src/generator.ts";
import type { Skin } from "../src/schema.ts";

const sampleSkin: Skin = {
  id: "skin.eternal",
  theme: {
    name: "eternal",
    colors: { primary: "0xFFFFFFFF", accent: "0xFFE50914" },
    spacing: { "hero.top": 50, "hero.left": 2 },
    fonts: {},
  },
  components: [
    {
      name: "hero",
      controls: [
        {
          type: "group",
          left: "spacing.hero.left",
          top: "spacing.hero.top",
          children: [
            { type: "image", texture: "extras/logos/eternal.png", width: 400, height: 120 },
            { type: "label", label: "$LOCALIZE[31355]", visible: "!Skin.HasSetting(ClassicEternal)" },
          ],
        },
      ],
      uses: ["spacing.hero.top", "spacing.hero.left"],
    },
  ],
  outputs: {
    "xml/Home.xml": ["hero"],
  },
};

describe("eternal-ui generator", () => {
  it("resolves theme tokens to numbers", () => {
    expect(resolveLayout("spacing.hero.top", sampleSkin.theme, "top")).toBe(50);
    expect(resolveLayout(400, sampleSkin.theme, "width")).toBe(400);
  });

  it("generates XML with resolved layout and visibility", () => {
    const files = generateSkin(sampleSkin);
    const home = files["xml/Home.xml"];
    expect(home).toContain('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>');
    expect(home).toContain("<left>2</left>");
    expect(home).toContain("<top>50</top>");
    expect(home).toContain('type="image"');
    expect(home).toContain("extras/logos/eternal.png");
    expect(home).toContain("!Skin.HasSetting(ClassicEternal)");
  });

  it("throws on unknown component in output", () => {
    const bad: Skin = { ...sampleSkin, outputs: { "xml/Home.xml": ["nonexistent"] } };
    expect(() => generateSkin(bad)).toThrow("unknown component");
  });
});