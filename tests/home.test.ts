import { existsSync, readdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { downloads, releasesUrl } from "../src/config/downloads";
import { ui } from "../src/i18n/ui";
import { parse } from "./dom";
import Home from "../src/pages/[lang]/index.astro";
import LocalizedNotFound from "../src/pages/[lang]/[notFound].astro";
import {
  attr,
  classes,
  element,
  filePath,
  readText,
  render,
  tags,
  text,
} from "./helpers";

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

const releases = "https://github.com/TomasSorgetti/axial-releases/releases";
const windowsUrl = `${releases}/latest/download/Axial-Setup.exe`;

const downloadPages = [
  {
    lang: "es",
    nav: "Descargar",
    menu: "Menú",
    navLabel: "Principal",
    title: "Descargá Axial",
    windowsVersion: "Windows 10 u 11",
    windowsButton: "Descargar para Windows",
    windowsNote:
      "Se instala solo para tu usuario, sin permisos de administrador. Todavía no está firmado: Windows va a avisar que el editor es desconocido. Bajalo solo de acá.",
    comingSoon: "Próximamente",
    linuxNote: "Todavía no hay una versión para Linux.",
    linuxButton: "Descargar para Linux",
    requirementsTitle: "Qué necesitás",
    requirements: [
      "git 2.40 o posterior",
      "Claude Code 2.1.241 o posterior, con tu sesión iniciada",
      "Opcional: la herramienta de GitHub (gh), para crear el pull request y limpiar las ramas mergeadas",
    ],
    releasesLink: "Ver versiones y notas",
  },
  {
    lang: "en",
    nav: "Download",
    menu: "Menu",
    navLabel: "Main",
    title: "Download Axial",
    windowsVersion: "Windows 10 or 11",
    windowsButton: "Download for Windows",
    windowsNote:
      "Installs for your user only, no administrator rights needed. It isn't signed yet, so Windows will warn about an unknown publisher. Only download it from here.",
    comingSoon: "Coming soon",
    linuxNote: "There is no Linux version yet.",
    linuxButton: "Download for Linux",
    requirementsTitle: "What you need",
    requirements: [
      "git 2.40 or later",
      "Claude Code 2.1.241 or later, signed in",
      "Optional: the GitHub CLI (gh), to create the pull request and clean up merged branches",
    ],
    releasesLink: "See versions and notes",
  },
];

const appLanguageNote = "The app is in Spanish for now.";

// Astro escapes apostrophes in text
const plain = (html: string) => text(html).replace(/&#39;/g, "'");

function downloadSection(html: string) {
  const found = html.match(
    /<section(?=[^>]*\sid="download")[^>]*>[\s\S]*?<\/section>/,
  );
  expect(found, "the download section is missing").not.toBeNull();
  return found![0];
}

const anchors = (html: string) =>
  (html.match(/<a(?=[\s>])[^>]*>[\s\S]*?<\/a>/g) ?? []).map((link) => {
    const tag = tags(link, "a")[0];
    return { tag, href: attr(tag, "href"), label: plain(link) };
  });

async function renderWithDownload(
  system: "windows" | "linux",
  value: { available: boolean; url?: string; size?: string },
  lang: string,
) {
  const original = downloads[system];
  downloads[system] = value as typeof original;
  try {
    return await renderHome(lang);
  } finally {
    downloads[system] = original;
  }
}

const heroPages = [
  {
    lang: "es",
    windowsButton: "Descargar para Windows",
    linuxButton: "Descargar para Linux",
    browse: "Ver descargas",
    linuxSoon: "Linux: próximamente.",
    requirements: "Necesitás git y Claude Code.",
    mac: "Todavía no hay una versión para macOS.",
    mobile:
      "Axial es para computadora. Abrí esta página en tu PC para descargarla.",
    alt: "Hilos dispersos que se alinean al cruzar cinco etapas y salen como uno solo",
  },
  {
    lang: "en",
    windowsButton: "Download for Windows",
    linuxButton: "Download for Linux",
    browse: "See downloads",
    linuxSoon: "Linux: coming soon.",
    requirements: "You need git and Claude Code.",
    mac: "There is no macOS version yet.",
    mobile:
      "Axial runs on a computer. Open this page on yours to download it.",
    alt: "Scattered threads that line up across five stages and come out as one",
  },
] as const;

function heroSection(html: string) {
  const found = (
    element(html, "main").match(/<section[\s>][\s\S]*?<\/section>/g) ?? []
  ).find((section) => /<h1[\s>]/.test(section));
  expect(found, "the hero section is missing").toBeDefined();
  return found!;
}

const heroLinks = (html: string) =>
  anchors(heroSection(html)).map((link) => ({
    ...link,
    kind: attr(link.tag, "data-download"),
    hidden: parse(link.tag).children[0].hidden,
  }));

const heroLink = (html: string, kind: string) => {
  const link = heroLinks(html).find((found) => found.kind === kind);
  expect(link, `the ${kind} button is missing`).toBeDefined();
  return link!;
};

const heroNotes = (html: string) =>
  parse(heroSection(html))
    .querySelectorAll("[data-note]")
    .map((note) => ({
      kind: note.getAttribute("data-note"),
      shown: note.isShown,
      content: note.textContent.replace(/\s+/g, " ").trim(),
    }));

describe.each(heroPages)("hero in $lang", (page) => {
  const home = () => renderHome(page.lang);

  it("shows the Windows button with the installer link", async () => {
    const link = heroLink(await home(), "windows");

    expect(link.label).toBe(page.windowsButton);
    expect(link.href).toBe(windowsUrl);
    expect(link.hidden).toBe(false);
  });

  it("takes the Windows link from the config", async () => {
    const url = "https://example.test/other-installer.exe";
    const html = await renderWithDownload(
      "windows",
      { available: true, url },
      page.lang,
    );

    expect(heroLink(html, "windows").href).toBe(url);
  });

  it("hides the browse button, which goes to the download section", async () => {
    const link = heroLink(await home(), "browse");

    expect(link.label).toBe(page.browse);
    expect(link.href).toMatch(/#download$/);
    expect(link.hidden).toBe(true);
  });

  it("has no other button while Linux is unavailable", async () => {
    expect(heroLinks(await home()).map(({ kind }) => kind)).toEqual([
      "windows",
      "browse",
    ]);
  });

  it("renders a hidden Linux button once the config enables it", async () => {
    const url = "https://example.test/axial.AppImage";
    const html = await renderWithDownload(
      "linux",
      { available: true, url },
      page.lang,
    );
    const link = heroLink(html, "linux");

    expect(link.label).toBe(page.linuxButton);
    expect(link.href).toBe(url);
    expect(link.hidden).toBe(true);
  });

  it("shows only the default note", async () => {
    const notes = heroNotes(await home());

    expect(
      notes
        .map(({ kind, shown }) => ({ kind, shown }))
        .sort((a, b) => a.kind!.localeCompare(b.kind!)),
    ).toEqual([
      { kind: "default", shown: true },
      { kind: "mac", shown: false },
      { kind: "mobile", shown: false },
    ]);

    const content = Object.fromEntries(
      notes.map((note) => [note.kind, note.content]),
    );
    expect(content.default).toContain(page.linuxSoon);
    expect(content.default).toContain(page.requirements);
    expect(content.mac).toBe(page.mac);
    expect(content.mobile).toBe(page.mobile);
  });

  it("drops the Linux sentence once Linux is available", async () => {
    const html = await renderWithDownload(
      "linux",
      { available: true, url: "https://example.test/axial.AppImage" },
      page.lang,
    );
    const note = heroNotes(html).find(({ kind }) => kind === "default");

    expect(note?.content).toBe(page.requirements);
    expect(plain(heroSection(html))).not.toContain(page.linuxSoon);
  });

  it("keeps the two sentences of the default note in separate messages", () => {
    const messages = (value: object): string[] =>
      Object.values(value).flatMap((item) =>
        typeof item === "string" ? [item] : messages(item),
      );

    expect(messages(ui[page.lang])).toEqual(
      expect.arrayContaining([page.linuxSoon, page.requirements]),
    );
  });

  it("loads the illustration as an image with an alternative text", async () => {
    const section = heroSection(await home());
    const img = parse(section)
      .querySelectorAll("img")
      .find((found) =>
        /hero-threads[^/]*\.svg/.test(found.getAttribute("src") ?? ""),
      );

    expect(img, "the illustration is missing").toBeDefined();
    expect(img!.getAttribute("alt")).toBe(page.alt);
    expect(img!.getAttribute("width")).toBe("1000");
    expect(img!.getAttribute("height")).toBe("820");
    expect(section).not.toMatch(/\sstyle=|define:vars/);
    // The 40 KB drawing must not be inline
    expect(section.length).toBeLessThan(25_000);
  });
});

describe("downloads config", () => {
  it("points to the releases page", () => {
    expect(releasesUrl).toBe(releases);
  });

  it("offers Windows with its size and not Linux yet", () => {
    expect(downloads).toStrictEqual({
      windows: { available: true, url: windowsUrl, size: "123 MB" },
      linux: { available: false },
    });
  });

  it("types both systems explicitly, so Linux can be enabled in one line", () => {
    const source = readText("src/config/downloads.ts");

    expect(source).toMatch(
      /downloads\s*:\s*Record<\s*"windows"\s*\|\s*"linux"\s*,\s*Download\s*>/,
    );
    expect(source).not.toContain("as const");
  });

  it("is the only file that knows where the installers are", () => {
    const files = readdirSync(filePath("src"), {
      recursive: true,
      encoding: "utf8",
    })
      .map((file) => file.replaceAll("\\", "/"))
      .filter((file) => /\.(astro|ts|mjs|json)$/.test(file))
      .filter((file) =>
        /axial-releases|Axial-Setup/.test(readText(`src/${file}`)),
      );

    expect(files).toEqual(["config/downloads.ts"]);
  });
});

describe.each(downloadPages)("download section in $lang", (page) => {
  const section = async () => downloadSection(await renderHome(page.lang));

  it("is the last section of the home page", async () => {
    const main = element(await renderHome(page.lang), "main");

    expect(attr(tags(main, "section").at(-1) ?? "", "id")).toBe("download");
  });

  it("has its title and both systems, without style attributes", async () => {
    const html = await section();
    const titles = (html.match(/<h3[\s>][\s\S]*?<\/h3>/g) ?? []).map(plain);

    expect((html.match(/<h2[\s>][\s\S]*?<\/h2>/g) ?? []).map(plain)).toEqual([
      page.title,
    ]);
    expect(titles).toEqual(expect.arrayContaining(["Windows", "Linux"]));
    expect(html).not.toMatch(/\sstyle=|define:vars/);
  });

  it("links the Windows button to the installer", async () => {
    const link = anchors(await section()).find(
      ({ label }) => label === page.windowsButton,
    );

    expect(link, "Windows button is missing").toBeDefined();
    expect(link!.href).toBe(windowsUrl);
  });

  it("takes the Windows link from the config", async () => {
    const url = "https://example.test/other-installer.exe";
    const html = await renderWithDownload(
      "windows",
      { available: true, url },
      page.lang,
    );
    const link = anchors(downloadSection(html)).find(
      ({ label }) => label === page.windowsButton,
    );

    expect(link?.href).toBe(url);
  });

  it("shows the Windows version with the size from the config", async () => {
    expect(plain(await section())).toContain(
      `${page.windowsVersion} · 123 MB`,
    );

    const resized = await renderWithDownload(
      "windows",
      { available: true, url: windowsUrl, size: "456 MB" },
      page.lang,
    );
    expect(plain(downloadSection(resized))).toContain(
      `${page.windowsVersion} · 456 MB`,
    );
  });

  it("shows no separator without a size", async () => {
    const html = await renderWithDownload(
      "windows",
      { available: true, url: windowsUrl },
      page.lang,
    );
    const content = plain(downloadSection(html));

    expect(content).toContain(page.windowsVersion);
    expect(content).not.toContain("·");
    expect(content).not.toContain("undefined");
  });

  it("warns that the installer is not signed", async () => {
    expect(plain(await section())).toContain(page.windowsNote);
  });

  it("announces Linux as coming soon, without a link or a button", async () => {
    const html = await section();

    expect(plain(html)).toContain(page.comingSoon);
    expect(plain(html)).toContain(page.linuxNote);
    expect(anchors(html).map(({ label }) => label)).not.toContain(
      page.linuxButton,
    );
    expect(
      anchors(html).filter(({ href }) => /linux|appimage|\.deb/i.test(href!)),
    ).toEqual([]);
    expect(html).not.toMatch(/<button[\s>]|\s(aria-)?disabled[\s=>]/);
  });

  it("shows the Linux button once the config enables it", async () => {
    const url = "https://example.test/axial.AppImage";
    const html = await renderWithDownload(
      "linux",
      { available: true, url },
      page.lang,
    );
    const found = downloadSection(html);
    const link = anchors(found).find(
      ({ label }) => label === page.linuxButton,
    );

    expect(link?.href).toBe(url);
    expect(plain(found)).not.toContain(page.comingSoon);
    expect(plain(found)).not.toContain(page.linuxNote);
  });

  it("lists the requirements, without empty items", async () => {
    const html = await section();
    const content = plain(html);
    const items = html.match(/<(li|p)[\s>][\s\S]*?<\/\1>/g) ?? [];

    for (const expected of [page.requirementsTitle, ...page.requirements]) {
      expect(content).toContain(expected);
    }
    expect(items.map(plain)).not.toContain("");
  });

  it("says the app is in Spanish only in English", async () => {
    const content = plain(await section());

    expect(content.includes(appLanguageNote)).toBe(page.lang === "en");
  });

  it("links to the releases below the requirements", async () => {
    const html = await section();
    const link = anchors(html).find(({ href }) => href === releases);

    expect(link?.label).toBe(page.releasesLink);
    expect(plain(html).indexOf(page.releasesLink)).toBeGreaterThan(
      plain(html).indexOf(page.requirements.at(-1)!),
    );
  });

  it("links to the releases from the footer", async () => {
    const footer = element(await renderHome(page.lang), "footer");

    expect(anchors(footer).map(({ href }) => href)).toContain(releases);
  });
});

describe.each(downloadPages)("menu in $lang", (page) => {
  const anchor = `/${page.lang}/#download`;
  const header = async () => element(await renderHome(page.lang), "header");

  it("has a collapsed menu that links to the download section", async () => {
    const menu = element(await header(), "details");

    expect(tags(menu, "details")[0]).not.toMatch(/\sopen[\s=>]/);
    expect(plain(element(menu, "summary"))).toBe(page.menu);
    expect(
      anchors(menu).map(({ href, label }) => ({ href, label })),
    ).toEqual([{ href: anchor, label: page.nav }]);
  });

  it("also links to it once outside the menu, for wide screens", async () => {
    const html = (await header()).replace(/<details[\s\S]*?<\/details>/g, "");
    const inPage = anchors(html).filter(({ href }) => href?.includes("#"));

    expect(inPage.map(({ href, label }) => ({ href, label }))).toEqual([
      { href: anchor, label: page.nav },
    ]);
  });

  it("names its navigation", async () => {
    const navs = tags(await header(), "nav");

    expect(navs.map((tag) => attr(tag, "aria-label"))).toContain(page.navLabel);
    for (const tag of navs) {
      expect(tag).toMatch(/\saria-label(ledby)?="[^"]+"/);
    }
  });

  it("links to the home sections from the not-found page", async () => {
    const notFound = page.lang === "es" ? "no-encontrado" : "not-found";
    const html = await render(LocalizedNotFound, `/${page.lang}/${notFound}/`, {
      lang: page.lang,
      notFound,
    });
    const menu = element(element(html, "header"), "details");

    expect(anchors(menu).map(({ href }) => href)).toContain(anchor);
  });
});

const videoPages = [
  {
    lang: "es",
    other: "en",
    title: "Mirá una tarea de principio a fin.",
    label: "Video de la app",
  },
  {
    lang: "en",
    other: "es",
    title: "Watch a task from start to finish.",
    label: "App video",
  },
];

function videoSection(html: string) {
  const found = html.match(
    /<section(?=[^>]*\sid="video")[^>]*>[\s\S]*?<\/section>/,
  );
  expect(found, "the video section is missing").not.toBeNull();
  return found![0];
}

async function demoVideo(lang: string) {
  const videos = parse(videoSection(await renderHome(lang))).querySelectorAll(
    "video",
  );
  expect(videos, "the section needs exactly one video").toHaveLength(1);
  return videos[0];
}

const posterFile = (url: string) => {
  const file = decodeURIComponent(url).match(/src\/assets\/[^?&]+\.webp/)?.[0];
  expect(file, `${url} is not a WebP from src/assets`).toBeDefined();
  return file!;
};

describe.each(videoPages)("demo video in $lang", (page) => {
  const section = async () => videoSection(await renderHome(page.lang));

  it("comes right below the hero", async () => {
    const main = element(await renderHome(page.lang), "main");
    const sections = parse(main).querySelectorAll("section");

    expect(sections[0].querySelector("h1")).not.toBeNull();
    expect(sections.slice(1).map((found) => found.getAttribute("id"))).toEqual([
      "video",
      "download",
    ]);
  });

  it("has its title and an accessible name", async () => {
    const titles = parse(await section())
      .querySelectorAll("h2")
      .map((title) => title.textContent.trim());

    expect(titles).toEqual([page.title]);
    expect((await demoVideo(page.lang)).getAttribute("aria-label")).toBe(
      page.label,
    );
  });

  it("is a native player that does not start by itself", async () => {
    const video = await demoVideo(page.lang);

    expect(video.hasAttribute("controls")).toBe(true);
    expect(video.hasAttribute("playsinline")).toBe(true);
    expect(video.hasAttribute("autoplay")).toBe(false);
    expect(video.getAttribute("width")).toBe("1920");
    expect(video.getAttribute("height")).toBe("1080");
    expect(await renderHome(page.lang)).not.toMatch(/<[^>]*\sautoplay[\s=/>]/i);
  });

  it("plays the MP4 of its language, imported from src/assets", async () => {
    const sources = (await demoVideo(page.lang)).querySelectorAll("source");

    // The MP4 files are added by hand, so there may be no source yet
    expect(sources.length).toBeLessThanOrEqual(1);
    for (const source of sources) {
      expect(source.getAttribute("type")).toBe("video/mp4");
      expect(source.getAttribute("src")).toMatch(
        new RegExp(`^/(?!/).*src/assets/axial-demo-${page.lang}\\.mp4`),
      );
    }
    expect(await renderHome(page.lang)).not.toContain(
      `axial-demo-${page.other}`,
    );
  });

  it("keeps the MP4 unmodified in src/assets", () => {
    const name = `axial-demo-${page.lang}.mp4`;
    const copy = filePath(`src/assets/${name}`);
    if (!existsSync(copy)) return;

    const content = readFileSync(copy);
    expect(content.subarray(4, 8).toString("latin1")).toBe("ftyp");

    // design/ is untracked, so the original is not in every copy
    const original = filePath(`design/${name}`);
    if (existsSync(original)) {
      expect(content.equals(readFileSync(original))).toBe(true);
    }
  });

  it("shows a light WebP frame before playing", async () => {
    const video = await demoVideo(page.lang);
    const poster = video.getAttribute("poster");

    // Without a poster, the browser needs the metadata to show the first frame
    if (poster === null) {
      expect(video.getAttribute("preload")).toBe("metadata");
      return;
    }

    expect(video.getAttribute("preload")).toBe("none");
    const content = readFileSync(filePath(posterFile(poster)));
    const { format, width, height } = await sharp(content).metadata();
    const { channels } = await sharp(content).stats();

    expect(format).toBe("webp");
    expect(width).toBeGreaterThanOrEqual(1200);
    expect(width).toBeLessThanOrEqual(1360);
    expect(width! / height!).toBeCloseTo(16 / 9, 1);
    expect(content.length).toBeLessThan(100 * 1024);
    // A black or empty frame has almost no contrast
    expect(Math.max(...channels.map(({ stdev }) => stdev))).toBeGreaterThan(5);
  });

  it("frames the video across the container, without style attributes", async () => {
    const video = await demoVideo(page.lang);
    const classNames = (node: typeof video) =>
      (node.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
    const frame = [video, ...video.ancestors]
      .filter((node) => !["section", "#root"].includes(node.name))
      .flatMap(classNames)
      .join(" ");
    const token = readText("src/styles/global.css").match(
      /--color-([\w-]+):\s*#090a11\b/i,
    )?.[1];

    expect(classNames(video)).toContain("w-full");
    for (const rule of [
      /(?<![\w-])aspect-(video|16\/9|\[16\/9\])(?![\w-])/,
      /(?<![\w:-])border(-\[1px\])?(?![\w-])/,
      /(?<![\w-])border-line-strong(?![\w-])/,
      /(?<![\w-])rounded-\[(18px|1\.125rem)\]/,
      /(?<![\w-])overflow-hidden(?![\w-])/,
      new RegExp(
        `(?<![\\w-])bg-(\\[#090a11\\]${token ? `|${token}(?![\\w-])` : ""})`,
        "i",
      ),
    ]) {
      expect(frame).toMatch(rule);
    }
    expect(await section()).not.toMatch(/\sstyle=|define:vars/);
  });

  it("has 72px of top padding on desktop, unlike the download section", async () => {
    const html = await renderHome(page.lang);
    const padding = (found: string) =>
      classes(tags(found, "section")[0]).filter((name) =>
        /(^|:)!?pt-/.test(name),
      );
    const video = padding(videoSection(html));

    expect(video).toHaveLength(2);
    expect(video).toContain("pt-22");
    expect(video.join(" ")).toMatch(
      /min-\[641px\]:pt-(18|\[72px\]|\[4\.5rem\])(?![\w.])/,
    );
    expect(padding(downloadSection(html))).toEqual([
      "pt-22",
      "min-[641px]:pt-36",
    ]);
  });

  it("has no fake start screen or in preparation label", async () => {
    const html = await renderHome(page.lang);
    videoSection(html);

    expect(plain(html)).not.toMatch(/En preparación|In the works/i);
    expect(videoSection(html)).not.toMatch(/<button[\s>]/);
  });
});

describe("demo video posters", () => {
  it("has its own poster in each language, or none in both", async () => {
    const [es, en] = [await demoVideo("es"), await demoVideo("en")].map(
      (video) => video.getAttribute("poster"),
    );

    expect(es === null).toBe(en === null);
    if (es !== null && en !== null) {
      expect(posterFile(es)).not.toBe(posterFile(en));
    }
  });
});
