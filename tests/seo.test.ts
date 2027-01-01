import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import SeoSchema from "../src/components/SeoSchema.astro";
import { downloads } from "../src/config/downloads";
import { ui } from "../src/i18n/ui";
import Home from "../src/pages/[lang]/index.astro";
import { filePath, render } from "./helpers";

// The container leaves Astro.site unset, so the layout writes no image tags to inspect
const layoutProps = vi.hoisted(() => [] as Record<string, unknown>[]);

vi.mock("../src/layouts/BaseLayout.astro", async () => {
  const { createComponent, renderTemplate } = await import(
    "astro/runtime/server/index.js"
  );
  return {
    default: createComponent((_result: unknown, props: any) => {
      layoutProps.push(props);
      return renderTemplate``;
    }),
  };
});

const languages = ["es", "en"] as const;
const windowsUrl =
  "https://github.com/TomasSorgetti/axial-releases/releases/latest/download/Axial-Setup.exe";

async function graph(lang: "es" | "en", path = `/${lang}/`) {
  const container = await AstroContainer.create();
  const html = await container.renderToString(SeoSchema, {
    props: {
      title: ui[lang].home.title,
      description: ui[lang].home.description,
      canonical: `https://example.com${path}`,
      lang,
      alternates: languages.map((code) => ({
        lang: code,
        href: `https://example.com/${code}/`,
      })),
    },
  });
  const json = html.match(
    /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/,
  )?.[1];
  expect(json, "the JSON-LD script is missing").toBeDefined();
  return JSON.parse(json!)["@graph"] as Record<string, unknown>[];
}

const apps = (nodes: Record<string, unknown>[]) =>
  nodes.filter((node) => node["@type"] === "SoftwareApplication");

async function withWindows(
  value: (typeof downloads)["windows"],
  run: () => Promise<void>,
) {
  const original = downloads.windows;
  downloads.windows = value;
  try {
    await run();
  } finally {
    downloads.windows = original;
  }
}

describe.each(languages)("app data in %s", (lang) => {
  // Strict equality also rules out offers, price, ratings and reviews
  it("describes the app on the home page", async () => {
    expect(apps(await graph(lang))).toStrictEqual([
      {
        "@type": "SoftwareApplication",
        "@id": `https://example.com/${lang}/#app`,
        name: ui[lang].site.name,
        description: ui[lang].site.description,
        url: `https://example.com/${lang}/`,
        applicationCategory: "DeveloperApplication",
        operatingSystem: "Windows 10, Windows 11, Linux",
        downloadUrl: windowsUrl,
        publisher: { "@id": "https://example.com/#organization" },
      },
    ]);
  });

  it("is left out of the not-found page only", async () => {
    const notFound = lang === "es" ? "no-encontrado" : "not-found";

    expect(apps(await graph(lang))).toHaveLength(1);
    expect(apps(await graph(lang, `/${lang}/${notFound}/`))).toEqual([]);
  });
});

describe("app download URL", () => {
  it("comes from the downloads config", async () => {
    const url = "https://example.test/other-installer.exe";

    await withWindows({ available: true, url }, async () => {
      expect(apps(await graph("en"))[0]?.downloadUrl).toBe(url);
    });
  });

  it("is omitted while Windows is unavailable", async () => {
    await withWindows({ available: false }, async () => {
      const [app] = apps(await graph("en"));

      expect(app, "the app node is missing").toBeDefined();
      expect(app).not.toHaveProperty("downloadUrl");
    });
  });
});

describe.each(languages)("social image in %s", (lang) => {
  const file = filePath(`public/og-${lang}.png`);

  it("is passed to the layout by the home page", async () => {
    layoutProps.length = 0;
    await render(Home, `/${lang}/`, { lang });

    expect(layoutProps.map((props) => props.image)).toEqual([
      `/og-${lang}.png`,
    ]);
  });

  // The PNG is made by hand with a browser, so it may not be there yet
  it.skipIf(!existsSync(file))("is a 1200x630 PNG", () => {
    const png = readFileSync(file);

    expect(png.subarray(1, 4).toString()).toBe("PNG");
    expect(png.readUInt32BE(16)).toBe(1200);
    expect(png.readUInt32BE(20)).toBe(630);
  });
});
