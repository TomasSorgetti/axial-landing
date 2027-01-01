import { describe, expect, it } from "vitest";
import LanguagePicker from "../src/components/LanguagePicker.astro";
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

  it("has a top line and 48px of vertical padding", async () => {
    const footer = element(await renderHome("es"), "footer");

    expect(classes(tags(footer, "footer")[0])).toEqual(
      expect.arrayContaining(["border-t", "border-line", "py-12"]),
    );
  });
});
