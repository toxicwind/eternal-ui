# AGENTS.md — eternal-ui

> Part of the flux pen (build/CI). Generates the eternal Kodi skin XML from a
> declarative TS schema. See `README.md` for usage.

## Rules

1. **The schema is the source of truth** — never hand-edit generated XML.
2. **TDD-first** — every generator feature needs a `test/*.test.ts` pinning the
   XML output contract. `bun test` must stay green.
3. **No bare `except:` equivalent** — errors surface with context, never
   silently swallowed (the Zaxxon-era anti-pattern this lib exists to kill).
4. **fast-xml-parser** is the emitter (fork candidate, already vendored in the
   estate). Keep the XML well-formed and deterministic.
5. **Commit imperative mood, scope prefix** (`generator:`, `schema:`, `cli:`).
6. **Secrets** — kryptos keyring only, never committed.

## Layout

- `src/schema.ts` — the declarative Skin/Component/Theme model
- `src/generator.ts` — schema → Kodi XML (token resolution + emit)
- `bin/eternal-ui.ts` — CLI entrypoint
- `test/` — contract tests
- `examples/` — example skin schemas

## Deploy

Generated XML lands in the eternal skin (`skin.eternal`). Wire to
`skin-hot-reload.ts` for live UX iteration (150ms loop).