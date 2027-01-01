import { readdirSync } from "node:fs";
import sharp from "sharp";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { downloads } from "../src/config/downloads";
import Home from "../src/pages/[lang]/index.astro";
import { getPlatform } from "../src/utils/platform";
import { FakeElement, parse } from "./dom";
import { filePath, readText, render } from "./helpers";

const sources = readdirSync(filePath("src"), {
  recursive: true,
  encoding: "utf8",
}).map((file) => `src/${file.replaceAll("\\", "/")}`);

const astroSources = () =>
  sources.filter((file) => file.endsWith(".astro")).map(readText);

// Every stylesheet, plus the style blocks of the hero components
const readCss = () =>
  [
    ...sources.filter((file) => file.endsWith(".css")).map(readText),
    ...astroSources()
      .filter((source) => /hilo|data-download|hero/i.test(source))
      .flatMap(
        (source) =>
          source.match(/(?<=<style[^>]*>)[\s\S]*?(?=<\/style>)/g) ?? [],
      ),
  ]
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, "");

async function renderHero(lang = "en") {
  const html = await render(Home, `/${lang}/`, { lang });
  const main = html.match(/<main[\s>][\s\S]*?<\/main>/)![0];
  const section = (
    main.match(/<section[\s>][\s\S]*?<\/section>/g) ?? []
  ).find((found) => /<h1[\s>]/.test(found));
  expect(section, "the hero section is missing").toBeDefined();
  return { html: section!, root: parse(section!) };
}

// Underscores stand for spaces in arbitrary Tailwind classes
const spaced = (value: string) => value.replaceAll("_", " ");

const heroStyles = async () =>
  spaced(`${(await renderHero()).html}\n${readCss()}`);

const classNames = (node: FakeElement) =>
  (node.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);

// Declarations of the CSS rules that mention the class
const rulesFor = (css: string, name: string) =>
  [
    ...css.matchAll(
      new RegExp(
        `\\.${name.replace(/[^\w-]/g, "\\$&")}(?![\\w-])[^{}]*\\{([^{}]*)\\}`,
        "g",
      ),
    ),
  ]
    .map(([, body]) => body)
    .join(";");

function hiloSvg(root: FakeElement) {
  const svg = root
    .querySelectorAll("svg")
    .find((found) => found.querySelector("path.hilo"));
  expect(svg, "the animated threads are missing").toBeDefined();
  return svg!;
}

function labelsSvg(root: FakeElement) {
  const svg = root
    .querySelectorAll("svg")
    .find((found) => found.querySelector("text"));
  expect(svg, "the stage labels are missing").toBeDefined();
  return svg!;
}

function illustration(root: FakeElement) {
  const img = root
    .querySelectorAll("img")
    .find((found) => /hero-threads/.test(found.getAttribute("src") ?? ""));
  expect(img, "the illustration is missing").toBeDefined();
  return img!;
}

describe("hero-threads.svg", () => {
  const svg = () => readText("src/assets/hero-threads.svg");
  const rootTag = () => svg().match(/<svg[^>]*>/)?.[0] ?? "";

  it("is a standalone drawing of 1000 by 820", () => {
    expect(rootTag()).toMatch(/\sxmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
    expect(rootTag()).toMatch(/\sviewBox="0 0 1000 820"/);
    expect(rootTag()).not.toMatch(/\s(style|role|aria-label)=/);
  });

  it("holds the drawing without the animated threads", () => {
    expect(svg().length).toBeGreaterThan(20_000);
    expect(svg()).not.toMatch(/class="[^"]*\bhilo\b|<script/);
  });

  it("renders something", async () => {
    const source = svg();
    const { channels } = await sharp(Buffer.from(source))
      .ensureAlpha()
      .stats();

    expect(channels[3].max).toBeGreaterThan(0);
  });
});

describe("hero illustration", () => {
  it("hides its inline drawings from assistive technology", async () => {
    const { root } = await renderHero();
    const svgs = root.querySelectorAll("svg");

    expect(svgs).toHaveLength(2);
    for (const svg of svgs) {
      expect(svg.getAttribute("aria-hidden")).toBe("true");
      expect(svg.getAttribute("viewBox")).toBe("0 0 1000 820");
    }
  });

  it("draws six threads over the image", async () => {
    const { root } = await renderHero();
    const paths = hiloSvg(root).querySelectorAll("path");

    expect(paths).toHaveLength(6);
    for (const path of paths) {
      expect(classNames(path)).toContain("hilo");
      expect(path.getAttribute("pathLength")).toBe("1000");
      expect(path.getAttribute("d")).toBeTruthy();
      expect(path.getAttribute("stroke-dashoffset")).toMatch(/^-?[\d.]+$/);
    }
  });

  it("strokes the threads in white, 2.4 wide, with short dashes", async () => {
    const { html, root } = await renderHero();
    hiloSvg(root);
    const styles = spaced(`${html}\n${readCss()}`);

    expect(styles).toMatch(
      /(?<![\w-])stroke(="|:\s*)(#fff(fff)?\b|white\b|var\(--color-white\))|(?<![\w-])stroke-white(?![\w-])/i,
    );
    expect(styles).toMatch(
      /stroke-width(="|:\s*)2\.4|stroke-\[(length:)?2\.4(px)?\]/,
    );
    expect(styles).toMatch(/stroke-dasharray(="|:\s*)46(px)?[ ,]+1400/);
  });

  it("staggers the threads with delays set by classes", async () => {
    const { root } = await renderHero();
    const css = readCss();
    const delays = hiloSvg(root)
      .querySelectorAll("path")
      .map((path) => {
        for (const name of classNames(path)) {
          const value =
            name.match(/^\[animation-delay:(.+)\]$/)?.[1] ??
            rulesFor(css, name).match(/animation-delay:\s*([^;}]+)/)?.[1];
          if (value) {
            const number = parseFloat(value);
            return value.trim().endsWith("ms") ? number / 1000 : number;
          }
        }
        return 0;
      });

    expect(delays).toEqual([0, -0.95, -1.9, -2.85, -3.8, -4.75]);
  });

  it("moves the dashes from 46 to -1000 every 5.8s", async () => {
    const styles = await heroStyles();
    const frames = [
      ...styles.matchAll(/@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})+)/g),
    ].find(
      ([, , body]) =>
        /(from|(?<![\d.])0%)\s*\{[^}]*stroke-dashoffset:\s*46\b/.test(body) &&
        /(to|100%)\s*\{[^}]*stroke-dashoffset:\s*-1000\b/.test(body),
    );

    expect(frames, "the keyframes are missing").toBeDefined();
    const animations = [
      ...styles.matchAll(/(?:animation|--animate-[\w-]+):\s*([^;}"\]]+)/g),
      ...styles.matchAll(/animate-\[([^\]]+)\]/g),
    ].map(([, value]) => value.trim().split(/\s+/));

    expect(animations).toEqual(
      expect.arrayContaining([
        expect.arrayContaining([frames![1], "5.8s", "linear", "infinite"]),
      ]),
    );
  });

  it("stops the threads with reduced motion", async () => {
    const { root } = await renderHero();
    const svg = hiloSvg(root);
    const classes = [svg, ...svg.descendants].flatMap(classNames);
    const css = readCss();
    const reducedBlocks = css.match(
      /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{(?:[^{}]*\{[^{}]*\})*/g,
    );

    const stopped =
      /motion-reduce:(animate-none|\[animation:none\])|motion-safe:(animate-|\[animation)/.test(
        classes.join(" "),
      ) ||
      (reducedBlocks ?? []).some((block) =>
        /animation(-name)?:\s*none/.test(block),
      ) ||
      /prefers-reduced-motion:\s*no-preference[\s\S]*?animation/.test(css);

    expect(stopped).toBe(true);
  });

  it("masks the image and the threads together, not the labels", async () => {
    const { root } = await renderHero();
    const img = illustration(root);
    const threads = hiloSvg(root);
    const labels = labelsSvg(root);
    const wrapper = img.ancestors.find((node) => threads.ancestors.includes(node))!;
    const css = readCss();
    const masked = (node: FakeElement) =>
      classNames(node).some(
        (name) => /mask/.test(name) || /mask(-image)?:/.test(rulesFor(css, name)),
      );

    expect(labels.ancestors).not.toContain(wrapper);
    expect(masked(wrapper)).toBe(true);
    expect([labels, ...labels.ancestors].filter(masked)).toEqual([]);
  });

  it("intersects the two gradients of the mask", async () => {
    const styles = await heroStyles();

    expect(styles).toMatch(
      /linear-gradient\(\s*90deg,\s*transparent 3%,\s*(black|#000(000)?) 30%\s*\)/,
    );
    expect(styles).toMatch(
      /linear-gradient\(\s*0deg,\s*transparent( 0%?)?,\s*(black|#000(000)?) 22%\s*\)/,
    );
    expect(styles).toMatch(/mask-composite:\s*intersect|(?<![\w-])mask-intersect/);
  });

  it.each([
    ["es", ["plan", "código", "tests", "revisión", "commit"]],
    ["en", ["plan", "code", "tests", "review", "commit"]],
  ])("places the stage labels in %s", async (lang, names) => {
    const { root } = await renderHero(lang);
    const labels = labelsSvg(root)
      .querySelectorAll("text")
      .map((label) => [
        label.textContent.trim(),
        label.getAttribute("x"),
        label.getAttribute("y"),
      ]);

    expect(labels).toEqual([
      [names[0], "150", "268"],
      [names[1], "278", "233"],
      [names[2], "406", "198"],
      [names[3], "534", "163"],
      [names[4], "662", "128"],
    ]);
  });

  it("writes the labels in mono, 13px, or 22px on mobile", async () => {
    const { html, root } = await renderHero();
    labelsSvg(root);
    const styles = spaced(`${html}\n${readCss()}`);

    expect(styles).toMatch(/(?<![\w-])font-mono(?![\w-])|var\(--font-mono\)/);
    expect(styles).toMatch(
      /(?<![\w-])fill(="|:\s*)#c9cce0|fill-\[#c9cce0\]/i,
    );
    expect(styles).toMatch(/font-size(="|:\s*)13(px)?\b|text-\[13px\]/);
    expect(styles).toMatch(/font-size(="|:\s*)22px|text-\[22px\]/);
  });
});

describe("hero layout", () => {
  const desktopBreakpoint =
    /(min|max)-\[1181px\]:|max-width:\s*1180px|min-width:\s*1181px|width\s*(<=\s*1180px|<\s*1181px|>\s*1180px|>=\s*1181px)/;
  const mobileBreakpoint =
    /(min|max)-\[641px\]:|max-width:\s*640px|min-width:\s*641px|width\s*(<=\s*640px|<\s*641px|>\s*640px|>=\s*641px)/;

  it.each<[string, RegExp[]]>([
    [
      "a clipped overflow",
      [/overflow(-x)?-(hidden|clip)|overflow(-x)?:\s*(hidden|clip)/],
    ],
    [
      "a minimum height of 832px",
      [/min-h-(208|\[(832px|52rem)\])|min-height:\s*(832px|52rem)/],
    ],
    [
      "168px top padding",
      [/pt-(42|\[(168px|10\.5rem)\])|padding(-top)?:\s*(168px|10\.5rem)/],
    ],
    [
      "the violet glow",
      [
        /radial-gradient\(\s*760px 520px at 62% 62%,\s*rgba\(155,\s*107,\s*255,\s*0?\.17\),\s*transparent 70%\s*\)/,
      ],
    ],
    [
      "the teal glow",
      [
        /radial-gradient\(\s*620px 460px at 96% 24%,\s*rgba\(79,\s*227,\s*208,\s*0?\.13\),\s*transparent 70%\s*\)/,
      ],
    ],
    [
      "the site container",
      [
        /max-w-(324|\[(1296px|81rem)\])|max-width:\s*(1296px|81rem)/,
        /px-(18|\[(72px|4\.5rem)\])|padding[\w-]*:[^;]*(72px|4\.5rem)/,
        /px-(6|\[(24px|1\.5rem)\])|padding[\w-]*:[^;]*(24px|1\.5rem)/,
      ],
    ],
    [
      "a 540px text column with 28px gaps",
      [
        /max-w-(135|\[(540px|33\.75rem)\])|max-width:\s*(540px|33\.75rem)/,
        /gap-(7|\[(28px|1\.75rem)\])|gap:\s*(28px|1\.75rem)/,
      ],
    ],
    [
      "art placed at the top right, 1000px wide",
      [
        /-right-(7\.5|\[30px\])|right-\[-30px\]|(?<![\w-])right:\s*-30px/,
        /-top-(3(?![\w.])|\[12px\])|top-\[-12px\]|(?<![\w-])top:\s*-12px/,
        /(?<![\w-])w-(250|\[(1000px|62\.5rem)\])|(?<![\w-])width:\s*(1000px|62\.5rem)/,
      ],
    ],
    [
      "art in flow up to 1180px",
      [
        desktopBreakpoint,
        /pt-(22|\[(88px|5\.5rem)\])|padding(-top)?:\s*(88px|5\.5rem)/,
        /w-\[112%\]|(?<![\w-])width:\s*112%/,
        /(margin:\s*|m-\[)0(px)? 0(px)? -40px -12%|-ml-\[12%\]|ml-\[-12%\]/,
        /(margin:\s*|m-\[)0(px)? 0(px)? -40px -12%|-mb-(10|\[40px\])|mb-\[-40px\]/,
      ],
    ],
    [
      "smaller art on mobile, showing the last stages",
      [
        mobileBreakpoint,
        /(?<![\w-])w-(155|\[620px\])|(?<![\w-])width:\s*620px/,
        /(margin:\s*|m-\[)8px 0(px)? -24px -230px|-ml-(57\.5|\[230px\])|ml-\[-230px\]/,
        /(margin:\s*|m-\[)8px 0(px)? -24px -230px|-mb-(6|\[24px\])|mb-\[-24px\]/,
        /(margin:\s*|m-\[)8px 0(px)? -24px -230px|(?<![\w-])mt-(2(?![\w.])|\[8px\])/,
      ],
    ],
  ])("has %s", async (_, rules) => {
    const styles = await heroStyles();

    for (const rule of rules) expect(styles).toMatch(rule);
  });

  const styledBy = async (pick: (root: FakeElement) => FakeElement | null) => {
    const node = pick((await renderHero()).root);
    expect(node).not.toBeNull();
    const css = readCss();
    return spaced(
      [
        ...classNames(node!),
        ...classNames(node!).map((name) => rulesFor(css, name)),
        ...[...css.matchAll(new RegExp(`(?<![\\w.#-])${node!.name}\\s*\\{([^{}]*)\\}`, "g"))].map(
          ([, body]) => body,
        ),
      ].join(" "),
    );
  };

  it("puts the text before the art and stacked above it", async () => {
    const { root } = await renderHero();
    const img = illustration(root);
    const title = root.querySelector("h1")!;
    const order = root.descendants;
    const css = readCss();
    const styles = [title, ...title.ancestors]
      .flatMap(classNames)
      .flatMap((name) => [name, rulesFor(css, name)])
      .join(" ");

    expect(order.indexOf(title)).toBeLessThan(order.indexOf(img));
    expect(styles).toMatch(/(?<![\w-])z-(\d|\[)|z-index:\s*\d/);
  });

  it("sets a large, light, balanced title", async () => {
    const styles = await styledBy((root) => root.querySelector("h1"));

    for (const rule of [
      /text-\[(76px|4\.75rem)\]|font(-size)?:[^;]*(76px|4\.75rem)/,
      /leading-\[1\.03\]|\/\[?1\.03\b|line-height:\s*1\.03\b|font:[^;]*\/\s*1\.03\b/,
      /font-light|font-\[300\]|font(-weight)?:[^;]*\b300\b/,
      /tracking-\[-0?\.045em\]|-tracking-\[0?\.045em\]|letter-spacing:\s*-0?\.045em/,
      /text-balance|text-wrap:\s*balance/,
      /text-\[(44px|2\.75rem)\]|font(-size)?:[^;]*(44px|2\.75rem)/,
    ]) {
      expect(styles).toMatch(rule);
    }
  });

  it("sets the subtitle at 19px, muted and 440px wide", async () => {
    const styles = await styledBy(
      (root) =>
        root
          .querySelectorAll("p")
          .find((p) => p.textContent.includes("Axial takes AI agents")) ?? null,
    );

    for (const rule of [
      /text-\[(19px|1\.1875rem)\]|font(-size)?:[^;]*(19px|1\.1875rem)/,
      /leading-\[1\.55\]|\/\[?1\.55\b|line-height:\s*1\.55\b|font:[^;]*\/\s*1\.55\b/,
      /text-muted|--color-muted/,
      /max-w-(110|\[(440px|27\.5rem)\])|max-width:\s*(440px|27\.5rem)/,
    ]) {
      expect(styles).toMatch(rule);
    }
  });

  it("writes the note in subtle 15px", async () => {
    const { root } = await renderHero();
    const note = root.querySelector('[data-note="default"]');

    expect(note, "the note is missing").not.toBeNull();
    const css = readCss();
    const styles = spaced(
      [note!, ...note!.ancestors]
        .flatMap(classNames)
        .flatMap((name) => [name, rulesFor(css, name)])
        .join(" "),
    );
    expect(styles).toMatch(/text-\[15px\]|font-size:\s*15px/);
    expect(styles).toMatch(/text-subtle|--color-subtle/);
  });
});

describe("download button script", () => {
  const userAgents = {
    windows: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131.0.0.0",
    linux: "Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0.0.0",
    mac: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Version/17.5",
    android: "Mozilla/5.0 (Linux; Android 10; K) Chrome/131.0.0.0 Mobile",
    unknown: "curl/8.9.1",
  };

  function componentScript() {
    const script = astroSources()
      .flatMap(
        (source) =>
          source.match(/(?<=<script>)[\s\S]*?(?=<\/script>)/g) ?? [],
      )
      .find((code) => /utils\/platform/.test(code));
    expect(script, "no component script imports getPlatform").toBeDefined();

    return ts
      .transpileModule(script!, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2022,
          module: ts.ModuleKind.ESNext,
        },
      })
      .outputText.replace(/^\s*(import\s[^;]*|export\s*\{\s*\});?/gm, "");
  }

  function run(root: FakeElement, userAgent: string, maxTouchPoints: number) {
    const navigator = { userAgent, maxTouchPoints };
    const location = { href: "http://localhost/en/" };
    const listen = (event: string, listener: () => void) => {
      if (/^(DOMContentLoaded|load|astro:page-load)$/.test(event)) listener();
    };
    const document = Object.assign(root, {
      documentElement: new FakeElement("html"),
      readyState: "complete",
      addEventListener: listen,
    });
    const window = { navigator, location, document, addEventListener: listen };

    new Function(
      "getPlatform",
      "document",
      "navigator",
      "window",
      "location",
      "HTMLElement",
      "HTMLAnchorElement",
      // The block lets the script reuse a parameter name
      `{\n${componentScript()}\n}`,
    )(
      getPlatform,
      document,
      navigator,
      window,
      location,
      FakeElement,
      FakeElement,
    );
    return { location };
  }

  const shown = (root: FakeElement, attribute: string) =>
    root
      .querySelectorAll(`[${attribute}]`)
      .filter((node) => node.isShown)
      .map((node) => node.getAttribute(attribute));

  async function heroWithLinux(available: boolean) {
    const original = downloads.linux;
    downloads.linux = available
      ? { available: true, url: "https://example.test/axial.AppImage" }
      : { available: false };
    try {
      return await renderHero();
    } finally {
      downloads.linux = original;
    }
  }

  it.each([
    ["Windows", userAgents.windows, 0, false, "windows", "default"],
    ["Windows, with Linux out", userAgents.windows, 0, true, "windows", "default"],
    ["Linux without a version", userAgents.linux, 0, false, "browse", "default"],
    ["Linux with a version", userAgents.linux, 0, true, "linux", "default"],
    ["a Mac", userAgents.mac, 0, false, "browse", "mac"],
    ["an iPad as a Mac", userAgents.mac, 5, false, "browse", "mobile"],
    ["Android", userAgents.android, 5, false, "browse", "mobile"],
  ])(
    "adapts the button and note on %s",
    async (_, userAgent, touch, linux, button, note) => {
      const { root } = await heroWithLinux(linux);
      run(root, userAgent, touch);

      expect(shown(root, "data-download")).toEqual([button]);
      expect(shown(root, "data-note")).toEqual([note]);
    },
  );

  it("changes nothing on an unknown system", async () => {
    const { root } = await renderHero();
    const snapshot = () =>
      root.descendants.map((node) => [...node.attributes]);
    const before = snapshot();
    run(root, userAgents.unknown, 0);

    expect(snapshot()).toEqual(before);
  });

  it.each(Object.entries(userAgents))(
    "downloads nothing by itself on %s",
    async (_, userAgent) => {
      const { root } = await renderHero();
      const { location } = run(root, userAgent, 0);

      expect(root.descendants.filter((node) => node.clicks > 0)).toEqual([]);
      expect(location.href).toBe("http://localhost/en/");
    },
  );
});
