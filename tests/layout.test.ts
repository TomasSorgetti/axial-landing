import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { describe, expect, it } from "vitest";
import Button from "../src/components/Button.astro";
import LanguagePicker from "../src/components/LanguagePicker.astro";
import Section from "../src/components/Section.astro";
import { downloads, releasesUrl } from "../src/config/downloads";
import Home from "../src/pages/[lang]/index.astro";
import LocalizedNotFound from "../src/pages/[lang]/[notFound].astro";
import {
  attr,
  classes,
  element,
  readText,
  render,
  tags,
  text,
} from "./helpers";

const renderHome = (lang: string) => render(Home, `/${lang}/`, { lang });

function expectLogo(html: string) {
  const img = tags(html, "img").find((tag) =>
    /logo\.svg/.test(attr(tag, "src") ?? ""),
  );

  expect(img, "logo image is missing").toBeDefined();
  expect(img).toMatch(/\salt(="")?(?=[\s/>])/);
  expect(html).toMatch(/>\s*axial\s*</);
}

describe("logo", () => {
  it("is drawn at 32px", async () => {
    const header = element(await renderHome("en"), "header");
    expectLogo(header);

    const img = tags(header, "img")[0];
    const sized =
      (attr(img, "width") === "32" && attr(img, "height") === "32") ||
      classes(img).some((name) => /^(size|h)-(8|\[32px\])$/.test(name)) ||
      /(width|height):\s*(32px|2rem)/.test(
        readText("src/components/Logo.astro"),
      );

    expect(sized).toBe(true);
  });

  it("sets the word in medium 24px with tight tracking", () => {
    const source = readText("src/components/Logo.astro");

    expect(source).toMatch(/font-medium|font-\[500\]|font-weight:\s*500/);
    expect(source).toMatch(
      /text-2xl|text-\[(24px|1\.5rem)\]|font-size:\s*(24px|1\.5rem)/,
    );
    expect(source).toMatch(
      /tracking-\[-0?\.04em\]|-tracking-\[0?\.04em\]|letter-spacing:\s*-0?\.04em/,
    );
  });
});

describe("navbar", () => {
  it.each([
    ["es", "Axial, inicio"],
    ["en", "Axial, home"],
  ])("links the logo to the %s home", async (lang, name) => {
    const header = element(await renderHome(lang), "header");
    const links = header.match(/<a[\s>][\s\S]*?<\/a>/g) ?? [];
    const home = links.find((link) => link.includes(`aria-label="${name}"`));

    expect(home, "logo link is missing").toBeDefined();
    expect(attr(tags(home!, "a")[0], "href")).toBe(`/${lang}/`);
    expectLogo(home!);
  });

  it("has no placeholder links and a single picker", async () => {
    const header = element(await renderHome("es"), "header");

    expect(header).not.toContain('href="#"');
    expect(header.match(/id="language-picker"/g)).toHaveLength(1);
  });

  it("is sticky, on the night background with a bottom line", async () => {
    const header = element(await renderHome("es"), "header");

    expect(classes(tags(header, "header")[0])).toEqual(
      expect.arrayContaining([
        "sticky",
        "top-0",
        "bg-night",
        "border-b",
        "border-line",
      ]),
    );
  });

  it("has the height, width and side padding of the design", () => {
    const source = readText("src/layouts/Navbar.astro");

    expect(source).toMatch(
      /min-h-(17|\[(68px|4\.25rem)\])|min-height:\s*(68px|4\.25rem)/,
    );
    expect(source).toMatch(
      /max-w-(324|\[(1296px|81rem)\])|max-width:\s*(1296px|81rem)/,
    );
    expect(source).toMatch(
      /px-(18|\[(72px|4\.5rem)\])|padding[\w-]*:[^;]*(72px|4\.5rem)/,
    );
    expect(source).toMatch(
      /px-(6|\[(24px|1\.5rem)\])|padding[\w-]*:[^;]*(24px|1\.5rem)/,
    );
  });
});

// Each rule accepts either a Tailwind class or plain CSS
const mobileBreakpoint =
  /(min|max)-\[641px\]:|max-width:\s*640px|min-width:\s*641px|width\s*(<=\s*640px|<\s*641px|>\s*640px|>=\s*641px)/;

async function renderSlot(
  component: Parameters<AstroContainer["renderToString"]>[0],
  props: Record<string, unknown>,
  slot: string,
) {
  const container = await AstroContainer.create();
  const html = await container.renderToString(component, {
    props,
    slots: { default: slot },
  });
  return html.replace(/\sdata-astro-[\w-]+(?:="[^"]*")?/g, "");
}

describe("navbar menu", () => {
  const source = () => readText("src/layouts/Navbar.astro");
  const styles = () => source().match(/<style[\s\S]*<\/style>/)?.[0] ?? "";
  const header = async () => element(await renderHome("en"), "header");

  it("swaps the links for the menu at 860px", () => {
    expect(source()).toMatch(
      /(min|max)-\[861px\]:|max-width:\s*860px|min-width:\s*861px|width\s*(<=\s*860px|<\s*861px|>\s*860px|>=\s*861px)/,
    );
  });

  it("writes the links in muted 15px", () => {
    expect(source()).toMatch(
      /text-\[(15px|0\.9375rem)\]|font-size:\s*(15px|0\.9375rem)/,
    );
    expect(source()).toMatch(/text-muted|--color-muted/);
  });

  it("outlines Download as a 44px pill on wide screens", async () => {
    const html = (await header()).replace(/<details[\s\S]*?<\/details>/g, "");
    const link = tags(html, "a").find((tag) =>
      attr(tag, "href")?.endsWith("#download"),
    );

    expect(link, "Download link is missing").toBeDefined();
    const look = `${classes(link!).join(" ")} ${styles()}`;
    expect(look).toMatch(
      /rounded-full|border-radius:\s*(9999px|999px|100vmax)/,
    );
    expect(look).toMatch(/(?<![\w-])border(?![\w-])|border(-width)?:\s*1px/);
    expect(look).toMatch(
      /(?<![\w-])(min-)?h-(11|\[(44px|2\.75rem)\])|height:\s*(44px|2\.75rem)/,
    );
  });

  it("draws the menu panel", () => {
    expect(source()).toMatch(/(?<![\w-])w-(55|\[220px\])|width:\s*220px/);
    expect(source()).toMatch(/bg-panel|--color-panel/);
    expect(source()).toMatch(/border-line|--color-line/);
    expect(source()).toMatch(
      /rounded-\[(18px|1\.125rem)\]|border-radius:\s*(18px|1\.125rem)/,
    );
  });

  it("has menu rows at least 44px high", async () => {
    const menu = element(await header(), "details");
    const rows = [...tags(menu, "summary"), ...tags(menu, "a")];
    const styled =
      /(min-height|height):\s*(44px|2\.75rem)/.test(styles()) ||
      rows.every((tag) =>
        classes(tag).some((name) =>
          /^(min-h|h)-(11|\[(44px|2\.75rem)\])$/.test(name),
        ),
      );

    expect(rows.length).toBeGreaterThan(1);
    expect(styled).toBe(true);
  });

  it("closes the menu when a link is chosen", () => {
    const script = source().match(/<script[\s>][\s\S]*?<\/script>/)?.[0] ?? "";

    expect(script).toMatch(/click/);
    expect(script).toMatch(
      /\.open\s*=\s*false|removeAttribute\(\s*["']open["']|toggleAttribute\(\s*["']open["']\s*,\s*false/,
    );
  });
});

describe("section", () => {
  const source = () => readText("src/components/Section.astro");

  it("renders its id, title and content", async () => {
    const html = await renderSlot(
      Section,
      { id: "sample", title: "Sample title" },
      "<p>Sample content</p>",
    );
    const section = element(html, "section");

    expect(attr(tags(section, "section")[0], "id")).toBe("sample");
    expect(text(element(section, "h2"))).toBe("Sample title");
    expect(section).toContain("<p>Sample content</p>");
  });

  it.each([
    [
      "a 1296px container",
      /max-w-(324|\[(1296px|81rem)\])|max-width:\s*(1296px|81rem)/,
    ],
    [
      "72px side padding",
      /px-(18|\[(72px|4\.5rem)\])|padding[\w-]*:[^;]*(72px|4\.5rem)/,
    ],
    [
      "24px side padding on mobile",
      /px-(6|\[(24px|1\.5rem)\])|padding[\w-]*:[^;]*(24px|1\.5rem)/,
    ],
    ["144px top padding", /pt-(36|\[(144px|9rem)\])|(144px|\b9rem)/],
    ["88px top padding on mobile", /pt-(22|\[(88px|5\.5rem)\])|(88px|5\.5rem)/],
    ["a 56px gap", /gap-(14|\[(56px|3\.5rem)\])|gap:\s*(56px|3\.5rem)/],
    [
      "a 72px scroll margin",
      /scroll-mt-(18|\[(72px|4\.5rem)\])|scroll-margin-top:\s*(72px|4\.5rem)/,
    ],
    ["a light title", /font-light|font-\[300\]|font-weight:\s*300/],
    [
      "a 48px title",
      /text-5xl|text-\[(48px|3rem)\]|font(-size)?:[^;]*(48px|\b3rem)/,
    ],
    [
      "a 1.1 title line height",
      /leading-\[1\.1\]|\/\[?1\.1\b|line-height:\s*1\.1\b|font:[^;]*\/\s*1\.1\b/,
    ],
    [
      "tight title tracking",
      /tracking-\[-0?\.035em\]|-tracking-\[0?\.035em\]|letter-spacing:\s*-0?\.035em/,
    ],
    ["a balanced title", /text-balance|text-wrap:\s*balance/],
    [
      "a 760px title",
      /max-w-(190|\[(760px|47\.5rem)\])|max-width:\s*(760px|47\.5rem)/,
    ],
    [
      "a 32px title on mobile",
      /text-\[(32px|2rem)\]|font(-size)?:[^;]*(32px|\b2rem)/,
    ],
    ["the mobile breakpoint", mobileBreakpoint],
  ])("has %s", (_, rule) => {
    expect(source()).toMatch(rule);
  });
});

describe("button", () => {
  const source = () => readText("src/components/Button.astro");
  const renderButton = (variant: string) =>
    renderSlot(
      Button,
      { variant, href: "/target", rel: "noopener", "aria-label": "Sample" },
      "Label",
    );

  it.each(["primary", "outline"])(
    "renders the %s variant as a link with its attributes",
    async (variant) => {
      const link = element(await renderButton(variant), "a");
      const tag = tags(link, "a")[0];

      expect(attr(tag, "href")).toBe("/target");
      expect(attr(tag, "rel")).toBe("noopener");
      expect(attr(tag, "aria-label")).toBe("Sample");
      expect(text(link)).toBe("Label");
    },
  );

  it("draws each variant differently", async () => {
    expect(await renderButton("primary")).not.toBe(
      await renderButton("outline"),
    );
  });

  it.each([
    ["a light primary background", /bg-light|--color-light/],
    ["ink primary text", /text-ink|--color-ink/],
    ["a panel outline background", /bg-panel|--color-panel/],
    ["a strong outline border", /border-line-strong|--color-line-strong/],
    ["a pill shape", /rounded-full|border-radius:\s*(9999px|999px|100vmax)/],
    [
      "a 50px minimum height",
      /min-h-(12\.5|\[(50px|3\.125rem)\])|min-height:\s*(50px|3\.125rem)/,
    ],
    [
      "24px side padding",
      /px-(6|\[(24px|1\.5rem)\])|padding[\w-]*:[^;]*(24px|1\.5rem)/,
    ],
    ["16px text", /text-base|text-\[(16px|1rem)\]|font(-size)?:[^;]*(16px|1rem)/],
    ["medium weight", /font-medium|font-\[500\]|font(-weight)?:[^;]*\b500\b/],
    ["full width", /w-full|width:\s*100%/],
    ["the mobile breakpoint", mobileBreakpoint],
    // Tailwind transitions last 150ms by default
    ["a color transition", /transition-colors|transition[\w-]*:[^;]*color/],
  ])("has %s", (_, rule) => {
    expect(source()).toMatch(rule);
    expect(source()).not.toMatch(/duration-(?!150\b)\d/);
  });
});

describe("download cards", () => {
  const source = () => readText("src/components/Download.astro");

  it.each([
    [
      "columns of at least 300px",
      /minmax\(\s*(min\([^)]*)?(300px|18\.75rem)/,
    ],
    ["a panel background", /bg-panel|--color-panel/],
    ["a line border", /border-line(?!-)|--color-line(?!-)/],
    [
      "a stronger Windows border",
      /border-line-strong|--color-line-strong/,
    ],
    [
      "an 18px radius",
      /rounded-\[(18px|1\.125rem)\]|border-radius:\s*(18px|1\.125rem)/,
    ],
    [
      "32px padding",
      /(?<![\w-])p-(8|\[(32px|2rem)\])(?![\w.])|padding:\s*(32px|2rem)/,
    ],
    [
      "28px card titles",
      /text-\[(28px|1\.75rem)\]|font(-size)?:[^;]*(28px|1\.75rem)/,
    ],
    [
      "regular card titles",
      /font-normal|font-\[400\]|font(-weight)?:[^;]*\b400\b/,
    ],
  ])("have %s", (_, rule) => {
    expect(source()).toMatch(rule);
    expect(source()).not.toMatch(/(?<![\w-])shadow(-|(?=[\s"]))|box-shadow/);
  });
});

describe("language picker", () => {
  const renderPicker = () => render(LanguagePicker, "/es/");

  const options = (html: string) =>
    tags(html, "a").filter((tag) => attr(tag, "role") === "menuitem");

  const byId = (html: string, name: string, id: string) =>
    tags(html, name).find((tag) => attr(tag, "id") === id)!;

  const tall = /^(min-h|h)-(11|\[(44px|2\.75rem)\])$/;

  it("uses the panel background and line borders", async () => {
    const html = await renderPicker();

    for (const tag of [
      byId(html, "button", "lang-button"),
      byId(html, "div", "lang-menu"),
    ]) {
      expect(classes(tag)).toContain("bg-panel");
      expect(classes(tag).join(" ")).toMatch(/\bborder-line(-strong)?\b/);
    }
  });

  it("raises the selected language and mutes the other", async () => {
    const [selected, other] = options(await renderPicker());

    expect(classes(selected)).toEqual(
      expect.arrayContaining(["bg-raised", "text-light"]),
    );
    expect(classes(other)).toContain("text-muted");
  });

  it("has targets at least 44px high", async () => {
    const html = await renderPicker();
    const targets = [byId(html, "button", "lang-button"), ...options(html)];

    expect(targets).toHaveLength(3);
    for (const tag of targets) {
      expect(classes(tag).some((name) => tall.test(name))).toBe(true);
    }
  });

  it("forces no minimum width and keeps the focus outline", async () => {
    const html = await renderPicker();

    expect(html).not.toMatch(/\bmin-w-(?!0\b)/);
    expect(html).not.toContain("focus:outline-none");
  });
});

describe("footer", () => {
  it.each([
    ["es", "en", "Todos los derechos reservados."],
    ["en", "es", "All rights reserved."],
  ])("in %s shows the identity and links to %s", async (lang, to, rights) => {
    const footer = element(await renderHome(lang), "footer");
    const year = new Date().getFullYear();

    expectLogo(footer);
    expect(text(footer)).toContain(`© ${year} Axial. ${rights}`);

    const links = tags(footer, "a").filter((tag) => attr(tag, "hreflang"));
    expect(links).toHaveLength(1);
    expect(attr(links[0], "href")).toBe(`/${to}/`);
    expect(attr(links[0], "hreflang")).toBe(to);
    expect(attr(links[0], "lang")).toBe(to);
  });

  it("links to the same page in the other language", async () => {
    const html = await render(LocalizedNotFound, "/es/no-encontrado/", {
      lang: "es",
      notFound: "no-encontrado",
    });
    const links = tags(element(html, "footer"), "a");

    expect(links.map((tag) => attr(tag, "href"))).toContain("/en/not-found/");
  });

  it("links to the sections, every installer and the releases", async () => {
    const footer = element(await renderHome("es"), "footer");
    const hrefs = tags(footer, "a").map((tag) => attr(tag, "href"));

    for (const id of ["video", "flow", "quality", "modes", "privacy", "faq"]) {
      expect(hrefs).toContain(`/es/#${id}`);
    }
    const { windows, linux } = downloads;
    if (!windows.available || !linux.available) throw new Error("unavailable");
    expect(hrefs).toEqual(
      expect.arrayContaining([
        windows.url,
        linux.url,
        linux.alternative!.url,
        releasesUrl,
      ]),
    );
  });

  it("names its groups of links", async () => {
    const footer = element(await renderHome("es"), "footer");
    const ids = tags(footer, "p").map((tag) => attr(tag, "id"));

    for (const nav of tags(footer, "nav")) {
      expect(ids).toContain(attr(nav, "aria-labelledby"));
    }
  });

  it("has a top line and 48px of vertical padding", async () => {
    const footer = element(await renderHome("es"), "footer");

    expect(classes(tags(footer, "footer")[0])).toEqual(
      expect.arrayContaining(["border-t", "border-line", "py-12"]),
    );
  });
});
