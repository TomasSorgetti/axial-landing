import { describe, expect, it } from "vitest";
import Home from "../src/pages/[lang]/index.astro";
import { attr, classes, element, render, tags, text } from "./helpers";

const pages = [
  {
    lang: "es",
    title: "Axial: del pedido al commit, con tests y revisión",
    h1: "Del pedido al commit, en línea recta.",
    subtitle:
      "Axial lleva a los agentes de IA por un flujo de tests, controles y revisión, con tus reglas. Vos ves lo importante y el commit sale a tu nombre.",
    description:
      "App de escritorio que guía a agentes de IA por un flujo de tests, controles y revisión. Vos aprobás; el commit sale a tu nombre.",
    disclaimer:
      "Axial es un proyecto independiente. No está afiliado a Anthropic ni cuenta con su respaldo.",
    ogLocale: "es_AR",
    otherOgLocale: "en_US",
  },
  {
    lang: "en",
    title: "Axial: from request to commit, tested and reviewed",
    h1: "From request to commit, in a straight line.",
    subtitle:
      "Axial takes AI agents through tests, checks and review, following your rules. You see what matters, and the commit goes out under your name.",
    description:
      "Desktop app that takes AI agents through tests, checks and review. You approve, and the commit goes out under your name.",
    disclaimer:
      "Axial is an independent project. It is not affiliated with or endorsed by Anthropic.",
    ogLocale: "en_US",
    otherOgLocale: "es_AR",
  },
];

const renderHome = (lang: string) => render(Home, `/${lang}/`, { lang });

const meta = (html: string, key: "name" | "property", value: string) =>
  tags(html, "meta")
    .filter((tag) => attr(tag, key) === value)
    .map((tag) => attr(tag, "content"));

describe.each(pages)("home page in $lang", (page) => {
  it("shows the hero title as the only h1 and the subtitle", async () => {
    const html = await renderHome(page.lang);
    const headings = html.match(/<h1[\s>][\s\S]*?<\/h1>/g) ?? [];

    expect(html).toMatch(new RegExp(`<html lang="${page.lang}"[\\s>]`));
    expect(headings.map(text)).toEqual([page.h1]);
    expect(text(element(html, "main"))).toContain(page.subtitle);
  });

  it("has the Axial title, without a prefix, and description", async () => {
    const html = await renderHome(page.lang);

    expect(text(element(html, "title"))).toBe(page.title);
    expect(meta(html, "name", "description")).toEqual([page.description]);
    expect(meta(html, "property", "og:site_name")).toEqual(["Axial"]);
  });

  it("declares the Argentinian Spanish locale", async () => {
    const html = await renderHome(page.lang);

    expect(meta(html, "property", "og:locale")).toEqual([page.ogLocale]);
    expect(meta(html, "property", "og:locale:alternate")).toEqual([
      page.otherOgLocale,
    ]);
  });

  it("drops the template name", async () => {
    const html = await renderHome(page.lang);

    expect(html).not.toMatch(/astro\s*-?\s*lang/i);
  });

  it("shows the disclaimer in the footer", async () => {
    const html = await renderHome(page.lang);

    expect(text(element(html, "footer"))).toContain(page.disclaimer);
  });

  it("renders a single language picker", async () => {
    const html = await renderHome(page.lang);

    expect(html.match(/id="language-picker"/g)).toHaveLength(1);
  });

  it("styles the body with the new tokens", async () => {
    const html = await renderHome(page.lang);

    expect(classes(tags(html, "body")[0])).toEqual(
      expect.arrayContaining([
        "bg-night",
        "text-light",
        "font-sans",
        "antialiased",
        "min-h-screen",
        "flex",
        "flex-col",
      ]),
    );
  });
});
