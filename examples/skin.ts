import type { Skin } from "../src/schema.ts";

/** Example eternal skin — a minimal hero + menu scaffold. */
const skin: Skin = {
  id: "skin.eternal",
  theme: {
    name: "eternal",
    colors: { primary: "0xFFFFFFFF", accent: "0xFFE50914", bg: "0xFF000000" },
    spacing: { "hero.top": 50, "hero.left": 2, "menu.top": 300, "menu.left": 2 },
    fonts: { title: "fonts/eternal_title.ttf" },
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
    {
      name: "main_menu",
      controls: [
        {
          type: "group",
          left: "spacing.menu.left",
          top: "spacing.menu.top",
          children: [
            { type: "label", label: "Movies", visible: "Container.Content(movies)" },
            { type: "label", label: "TV Shows", visible: "Container.Content(tvshows)" },
          ],
        },
      ],
      uses: ["spacing.menu.top", "spacing.menu.left"],
    },
  ],
  outputs: {
    "xml/Home.xml": ["hero", "main_menu"],
  },
};

export default skin;