/**
 * eternal-ui schema — the declarative model for the eternal Kodi skin.
 *
 * The 143 hand-edited XML monoliths (Variables.xml, Home.xml, Includes_*.xml)
 * become GENERATED output from this schema. A skin is a tree of typed
 * components + a theme token map, not 122 condition-gated control copies.
 */

/** Theme tokens — colors/layout as data, not 37 hardcoded pixels. */
export interface Theme {
  name: string;
  colors: Record<string, string>;
  spacing: Record<string, number>;
  fonts: Record<string, string>;
}

/** A Kodi skin control (image, label, group, button, ...). */
export interface Control {
  type: "group" | "image" | "label" | "button" | "textbox" | "list" | "panel" | "progress";
  /** Declarative layout (px or theme token refs like `spacing.hero.top`). */
  left?: number | string;
  top?: number | string;
  width?: number | string;
  height?: number | string;
  /** Visibility condition (single, not 5 nested copies). */
  visible?: string;
  /** Child controls (for group/panel). */
  children?: Control[];
  /** Text (label/button). */
  label?: string;
  /** Image source (image). */
  texture?: string;
  /** Animation (fade, slide, ...). */
  animation?: { effect: string; start?: number; end?: number; time?: number; condition?: string }[];
  /** Raw Kodi attributes passthrough (for escape hatches). */
  attrs?: Record<string, string | number>;
}

/** A reusable UI component (hero, widget row, menu item, dialog). */
export interface Component {
  name: string;
  /** The control tree this component renders. */
  controls: Control[];
  /** Theme tokens this component consumes. */
  uses: string[];
}

/** A skin = components + theme + generated output paths. */
export interface Skin {
  id: string;
  theme: Theme;
  components: Component[];
  /** Output XML files to generate: { path: [component names] }. */
  outputs: Record<string, string[]>;
}