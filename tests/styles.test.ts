import { describe, expect, it } from "vitest";
import { readText } from "./helpers";

const readCss = () =>
  readText("src/styles/global.css").replace(/\/\*[\s\S]*?\*\//g, "");

// Contents of every block opened by the selector, nested blocks included
function blocks(css: string, selector: RegExp) {
  const found: string[] = [];
  for (const match of css.matchAll(new RegExp(selector, "g"))) {
    const start = match.index + match[0].length;
    let depth = 1;
    let end = start;
    for (; end < css.length && depth > 0; end++) {
      if (css[end] === "{") depth++;
      if (css[end] === "}") depth--;
    }
    found.push(css.slice(start, end - 1));
  }
  return found.join("\n");
}

const squash = (css: string) => css.replace(/\s+/g, " ");

describe("global styles", () => {
  it("makes Tailwind scan only src", () => {
    const [first] = readCss().split(/\r?\n/);

    expect(first).toBe('@import "tailwindcss" source("../");');
  });

  it.each(["geist", "geist-mono"])("imports %s before any rule", (font) => {
    const css = readCss();
    const imports = css.match(/^(\s*@import[^;]*;)+/)?.[0] ?? "";

    expect(imports).toContain(
      `@import "@fontsource-variable/${font}/index.css";`,
    );
  });

  it("sets the font families in the theme", () => {
    const theme = squash(blocks(readCss(), /@theme[^{]*\{/));

    expect(theme).toContain(
      '--font-sans: "Geist Variable", Inter, system-ui, sans-serif;',
    );
    expect(theme).toContain(
      '--font-mono: "Geist Mono Variable", ui-monospace, monospace;',
    );
    expect(theme).not.toContain("--font-system");
  });

  it.each([
    ["night", "#07080D"],
    ["panel", "#0D0F17"],
    ["raised", "#151826"],
    ["line", "#1E2130"],
    ["line-strong", "#33364A"],
    ["light", "#F3F4FB"],
    ["muted", "#B4B8CF"],
    ["subtle", "#9A9FB8"],
    ["ink", "#0B0C14"],
    ["progress", "#9B6BFF"],
    ["verified", "#4FE3D0"],
    ["caution", "#F5C04A"],
    ["danger", "#FF7F70"],
  ])("defines the %s color", (name, value) => {
    const theme = blocks(readCss(), /@theme[^{]*\{/);

    expect(theme).toMatch(new RegExp(`--color-${name}:\\s*${value};`, "i"));
  });

  it("makes the page dark", () => {
    const html = blocks(readCss(), /(?<![\w.#-])html\s*\{/);

    expect(html).toMatch(/color-scheme:\s*dark/);
    expect(html).toMatch(/--color-night|bg-night|#07080d/i);
  });

  it("scrolls smoothly unless motion is reduced", () => {
    const css = readCss();
    const reduced = blocks(
      css,
      /@media\s*\(\s*prefers-reduced-motion:\s*reduce\s*\)\s*\{/,
    );

    expect(css).toMatch(/scroll-behavior:\s*smooth|scroll-smooth/);
    expect(reduced).toMatch(/scroll-behavior:\s*auto|scroll-auto/);
  });

  it("outlines the focused element", () => {
    const focus = blocks(readCss(), /:focus-visible\s*\{/);

    expect(focus).toMatch(/outline(-width)?:[^;]*\b2px|outline-2\b/);
    expect(focus).toMatch(/--color-progress|outline-progress|#9b6bff/i);
    expect(focus).toMatch(/outline-offset:\s*2px|outline-offset-2\b/);
  });
});
