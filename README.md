# eternal-ui

**Generate the eternal Kodi skin XML from a declarative TypeScript schema.**

The eternal skin (forked from FENtastic) is 143 hand-edited XML monoliths —
1.6 MB of condition-spaghetti, hardcoded pixels, and duplicated controls.
`eternal-ui` replaces that with a typed schema: a skin is a tree of components
+ a theme token map, and the XML is **generated**, not hand-maintained.

> **Why:** the Zaxxon-era scaffolding is a UX/UI liability — 122
> `Skin.HasSetting` conditions in `Home.xml`, 37 hardcoded pixel values, 14
> silent `except:` blocks in the helper. Treating the skin as **data** (not
> hand-edited XML) is the fix. See the full audit:
> `pens/estate/docs/eternal-ui-scaffolding-audit.md`.

## Quickstart

```bash
bun install
bun test                 # 3/3 pass
bun bin/eternal-ui.ts build examples/skin.ts --out dist   # generate XML
```

## How it works

A **Skin** schema declares components + a theme. The generator resolves theme
tokens and emits well-formed Kodi XML via `fast-xml-parser`.

```ts
import type { Skin } from "@estate/eternal-ui";

const skin: Skin = {
  id: "skin.eternal",
  theme: {
    name: "eternal",
    colors: { primary: "0xFFFFFFFF", accent: "0xFFE50914" },
    spacing: { "hero.top": 50, "hero.left": 2 },
  },
  components: [
    {
      name: "hero",
      controls: [
        {
          type: "group",
          left: "spacing.hero.left",   // token → 2
          top: "spacing.hero.top",      // token → 50
          children: [
            { type: "image", texture: "extras/logos/eternal.png", width: 400, height: 120 },
            { type: "label", label: "$LOCALIZE[31355]", visible: "!Skin.HasSetting(ClassicEternal)" },
          ],
        },
      ],
    },
  ],
  outputs: { "xml/Home.xml": ["hero"] },
};
```

```xml
<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Home id="skin.eternal">
  <control type="group">
    <left>2</left>
    <top>50</top>
    <control type="image">
      <width>400</width>
      <height>120</height>
      <texture>extras/logos/eternal.png</texture>
    </control>
  </control>
</Home>
```

## CLI

```
eternal-ui build <schema.ts> [--out <dir>]   generate XML from a schema
eternal-ui audit <dir>                       report UX/UI scaffolding issues
eternal-ui help                              show usage
```

`audit` quantifies the Zaxxon-era anti-patterns in a skin/helper dir —
monolith files, condition-spaghetti, hardcoded pixels, bare `except:`, and
module-level side effects. Run it before and after a refactor to prove the
improvement:

```bash
eternal-ui audit /storage/.kodi/addons/skin.eternal
# issues: 113 — hardcoded-pixels: 55, monolith: 51, condition-spaghetti: 7
```

## The fix it delivers

| Upstream (Zaxxon-era) | eternal-ui |
|---|---|
| 143 monolithic XML files | Generated from a typed schema |
| 122 `Skin.HasSetting` conditions in Home.xml | One `visible` per control |
| 37 hardcoded pixels | Theme token refs (`spacing.hero.top`) |
| Duplicated control groups | Reusable `Component` definitions |
| No docs | This README + the schema as source of truth |

## Roadmap

- [ ] Port the real `skin.eternal` XML into a schema (component-by-component)
- [ ] Theme token extraction from the 533-condition Variables.xml
- [ ] Wire to `skin-hot-reload.ts` for a 150ms generative UX loop
- [ ] Error contract in the helper (no bare `except:`)

## License

MIT. Built for the estate's flux pen; the eternal skin is GPL-2.0/CC-BY-SA-4.0
upstream (Zaxxon709 / FENtastic) — the generated XML must respect that.