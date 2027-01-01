import { existsSync, readdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { downloads, releasesUrl } from "../src/config/downloads";
import { ui } from "../src/i18n/ui";
import {
  classNames,
  display,
  isShown,
  look,
  pick,
  rulesOn,
  styleSheets,
} from "./cascade";
import { type FakeElement, parse } from "./dom";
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
    flow: "Cómo funciona",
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
    flow: "How it works",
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

  it("has no other download button while Linux is unavailable", async () => {
    expect(
      heroLinks(await home())
        .map(({ kind }) => kind)
        .filter(Boolean),
    ).toEqual(["windows", "browse"]);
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
  const links = [
    { href: `/${page.lang}/#flow`, label: page.flow },
    { href: `/${page.lang}/#download`, label: page.nav },
  ];
  const header = async () => element(await renderHome(page.lang), "header");

  it("has a collapsed menu that links to the home sections", async () => {
    const menu = element(await header(), "details");

    expect(tags(menu, "details")[0]).not.toMatch(/\sopen[\s=>]/);
    expect(plain(element(menu, "summary"))).toBe(page.menu);
    expect(
      anchors(menu).map(({ href, label }) => ({ href, label })),
    ).toEqual(links);
  });

  it("also links to them once outside the menu, for wide screens", async () => {
    const html = (await header()).replace(/<details[\s\S]*?<\/details>/g, "");
    const inPage = anchors(html).filter(({ href }) => href?.includes("#"));

    expect(inPage.map(({ href, label }) => ({ href, label }))).toEqual(links);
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

    expect(anchors(menu).map(({ href }) => href)).toEqual(
      links.map(({ href }) => href),
    );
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

  it("comes right below the hero, followed by the flow", async () => {
    const main = element(await renderHome(page.lang), "main");
    const sections = parse(main).querySelectorAll("section");

    expect(sections[0].querySelector("h1")).not.toBeNull();
    expect(sections.slice(1).map((found) => found.getAttribute("id"))).toEqual([
      "video",
      "flow",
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

const flowPages = [
  {
    lang: "es",
    title: "Siete etapas que no tenés que conducir.",
    menu: "Cómo funciona",
    button: "Ver el recorrido",
    description:
      "Flujo de Axial: tres líneas salen de Pedido, cruzan Plan, Código y Controles, se unen en Revisión y siguen como una sola por Commit y Pull request.",
    stages: [
      [
        "Pedido",
        "Vos y el agente",
        "Contás qué querés cambiar. Axial calcula el tamaño y el riesgo, y pregunta solo lo que cambia el resultado.",
      ],
      [
        "Plan",
        "El agente",
        "Un cambio grande se divide en commits. Uno chico va directo al código.",
      ],
      [
        "Código",
        "El agente",
        "El agente escribe en una copia aparte. Tu carpeta queda libre para seguir trabajando.",
      ],
      [
        "Controles",
        "Axial, sin IA",
        "Corren los comandos de tu proyecto: tipos, lint, tests y build.",
      ],
      ["Revisión", "Vos", "Ves primero lo que puede romper algo, explicado."],
      [
        "Commit",
        "Axial, sin IA",
        "El mensaje ya viene escrito con tus convenciones.",
      ],
      ["Pull request", "Vos", "Queda abierto. El merge es tuyo."],
    ],
    detours: [
      "cambio chico, sin plan",
      "en rojo, se corrige",
      "pedís cambios",
    ],
    onRed: "En rojo, vuelve a Código.",
    onChanges: "Si pedís cambios, vuelve a Código.",
    closing: "El programa decide el paso. El modelo hace el trabajo.",
  },
  {
    lang: "en",
    title: "Seven stages you don't have to steer.",
    menu: "How it works",
    button: "See how it works",
    description:
      "The Axial flow: three lines leave Request, cross Plan, Code and Checks, join at Review and carry on as one through Commit and Pull request.",
    stages: [
      [
        "Request",
        "You and the agent",
        "Say what you want to change. Axial sizes it up, rates the risk and asks only what affects the result.",
      ],
      [
        "Plan",
        "The agent",
        "A large change is split into commits. A small one goes straight to code.",
      ],
      [
        "Code",
        "The agent",
        "The agent writes in a separate copy, so your folder stays free for your own work.",
      ],
      [
        "Checks",
        "Axial, no AI",
        "Your project's own commands run: types, lint, tests and build.",
      ],
      ["Review", "You", "You see what could break first, explained."],
      [
        "Commit",
        "Axial, no AI",
        "The message is already written to your conventions.",
      ],
      ["Pull request", "You", "It stays open. The merge is yours."],
    ],
    detours: [
      "small change, no plan",
      "on red, it gets fixed",
      "you ask for changes",
    ],
    onRed: "On red, it goes back to Code.",
    onChanges: "If you ask for changes, it goes back to Code.",
    closing: "The program decides the step. The model does the work.",
  },
];

const oneLine = (value: string) => value.replace(/\s+/g, " ").trim();

async function flowSection(lang: string) {
  const main = element(await renderHome(lang), "main");
  const section = parse(main).querySelector("section#flow");
  expect(section, "the flow section is missing").not.toBeNull();
  return section!;
}

// The innermost node holding exactly that text
function byText(root: FakeElement, content: string) {
  const found = root.descendants
    .filter((node) => oneLine(node.textContent) === content)
    .at(-1);
  expect(found, `"${content}" is missing`).toBeDefined();
  return found!;
}

const upTo = (node: FakeElement, root: FakeElement) => {
  const chain = [node, ...node.ancestors];
  return chain.slice(0, chain.indexOf(root));
};

const chainLook = (node: FakeElement, root: FakeElement) =>
  upTo(node, root)
    .map((one) => look(one))
    .join(" ");

describe.each(flowPages)("flow in $lang", (page) => {
  const section = () => flowSection(page.lang);

  it("has its title, without style attributes", async () => {
    const found = await section();
    const nodes = [found, ...found.descendants];

    expect(
      found.querySelectorAll("h2").map((node) => oneLine(node.textContent)),
    ).toEqual([page.title]);
    expect(nodes.filter((node) => node.hasAttribute("style"))).toEqual([]);
    expect(await renderHome(page.lang)).not.toContain("define:vars");
  });

  it("lists the seven stages in order, with who works", async () => {
    const found = await section();
    const items = found.querySelector("ol")!.children;

    expect(
      found.querySelectorAll("h3").map((node) => oneLine(node.textContent)),
    ).toEqual(page.stages.map(([name]) => name));
    expect(items.map((item) => item.name)).toEqual(Array(7).fill("li"));
    page.stages.forEach(([name, who, content], index) => {
      expect(byText(items[index], name).name).toBe("h3");
      byText(items[index], who);
      expect(byText(items[index], content).name).toBe("p");
    });
  });

  it("describes the graphic", async () => {
    const svg = horizontal(await section());

    expect(svg.getAttribute("role")).toBe("img");
    expect(svg.getAttribute("aria-label")).toBe(page.description);
    expect(svg.getAttribute("aria-hidden")).toBeNull();
  });

  it("labels the three detours over the graphic", async () => {
    const found = await section();
    const expected = [
      { left: /18\.2857\d*%/, top: "2|\\[8px\\]", px: 8, color: /#c9cce0/i },
      {
        left: /39\.714[23]\d*%/,
        top: "103\\.5|\\[414px\\]",
        px: 414,
        color: /text-danger|--color-danger|#ff7f70/i,
      },
      {
        left: /46\.8571\d*%/,
        top: "2|\\[8px\\]",
        px: 8,
        color: /text-caution|--color-caution|#f5c04a/i,
      },
    ];

    expected.forEach(({ left, top, px, color }, index) => {
      const label = byText(found, page.detours[index]);
      const chain = upTo(label, found);
      const styles = chainLook(label, found);

      expect(chain.map((node) => node.name)).not.toContain("svg");
      expect(
        chain.some((node) => node.getAttribute("aria-hidden") === "true"),
      ).toBe(true);
      expect(styles).toMatch(/(?<![\w-])font-mono(?![\w-])|var\(--font-mono\)/);
      expect(styles).toMatch(/text-\[13px\]|font(-size)?:[^;]*13px/);
      expect(styles).toMatch(color);
      expect(styles).toMatch(/(?<![\w-])absolute(?![\w-])|position:\s*absolute/);
      expect(styles).toMatch(left);
      expect(styles).toMatch(
        new RegExp(`(?<![\\w-])top-(${top})(?![\\w.])|top:\\s*${px}px`),
      );
      expect(styles).toMatch(/-translate-x-1\/2|translate(X\()?[^;]*-50%/);
      expect(isShown(label, "wide")).toBe(true);
      expect(isShown(label, "narrow")).toBe(false);
    });
  });

  it("writes the return texts for the vertical version", async () => {
    const found = await section();
    const items = found.querySelector("ol")!.children;

    for (const [index, content, color] of [
      [3, page.onRed, /text-danger|--color-danger|#ff7f70/i],
      [4, page.onChanges, /text-caution|--color-caution|#f5c04a/i],
    ] as const) {
      const note = byText(items[index], content);

      expect(chainLook(note, items[index])).toMatch(color);
      expect(chainLook(note, items[index])).toMatch(
        /(?<![\w-])text-(sm|\[14px\])|font(-size)?:[^;]*14px/,
      );
      expect(isShown(note, "narrow")).toBe(true);
      expect(isShown(note, "wide")).toBe(false);
    }
  });

  it("closes with the summary sentence in light 22px", async () => {
    const found = await section();
    const closing = byText(found, page.closing);
    const order = found.descendants;
    const styles = look(closing);

    expect(order.indexOf(closing)).toBeGreaterThan(
      order.indexOf(found.querySelector("ol")!),
    );
    expect(styles).toMatch(/text-\[22px\]|font(-size)?:[^;]*22px/);
    expect(styles).toMatch(/leading-\[1\.4\]|\/\[?1\.4\b|line-height:\s*1\.4\b/);
    expect(styles).toMatch(
      /tracking-\[-0?\.015em\]|-tracking-\[0?\.015em\]|letter-spacing:\s*-0?\.015em/,
    );
    expect(styles).not.toMatch(/text-(muted|subtle)|--color-(muted|subtle)/);
  });

  it("keeps every text in its own message", () => {
    const messages = (value: object): string[] =>
      Object.values(value).flatMap((item) => {
        expect(Array.isArray(item), "messages cannot be arrays").toBe(false);
        return typeof item === "string" ? [item] : messages(item);
      });

    expect(messages(ui[page.lang])).toEqual(
      expect.arrayContaining([
        page.title,
        page.menu,
        page.button,
        page.description,
        ...page.stages.flat(),
        ...page.detours,
        page.onRed,
        page.onChanges,
        page.closing,
      ]),
    );
  });

  it("is linked from the hero with an outlined button", async () => {
    const hero = parse(heroSection(await renderHome(page.lang)));
    const links = hero.querySelectorAll("a");
    const flow = links.find((link) =>
      link.getAttribute("href")?.endsWith("#flow"),
    );
    const windows = links.find(
      (link) => link.getAttribute("data-download") === "windows",
    )!;

    expect(flow, "the hero link is missing").toBeDefined();
    expect(oneLine(flow!.textContent)).toBe(page.button);
    // The download script hides every button that has data-download
    expect(flow!.hasAttribute("data-download")).toBe(false);
    expect(flow!.isShown).toBe(true);
    expect(classNames(flow!)).toEqual(
      expect.arrayContaining(["bg-panel", "border-line-strong"]),
    );

    expect(flow!.parentElement).toBe(windows.parentElement);
    expect(links.indexOf(flow!)).toBeGreaterThan(links.indexOf(windows));
    const row = look(flow!.parentElement!);
    expect(row).toMatch(/(?<![\w-])flex(?![\w-])|display:\s*flex/);
    expect(row).toMatch(/(?<![\w-])flex-wrap(?![\w-])|flex-wrap:\s*wrap/);
    expect(row).toMatch(/(?<![\w-])gap-(3|\[12px\])(?![\w.])|gap:\s*12px/);
    expect(row).not.toMatch(/flex-col|flex-direction:\s*column/);
  });
});

const svgWith = (section: FakeElement, viewBox: string) => {
  const found = section
    .querySelectorAll("svg")
    .find((svg) => svg.getAttribute("viewBox") === viewBox);
  expect(found, `the ${viewBox} graphic is missing`).toBeDefined();
  return found!;
};

const horizontal = (section: FakeElement) => svgWith(section, "0 0 1296 440");
const vertical = (section: FakeElement) => svgWith(section, "0 0 72 1000");

// SVG presentation attributes can be set on a group
const inherited = (node: FakeElement, name: string) =>
  [node, ...node.ancestors]
    .map((one) => one.getAttribute(name))
    .find((value) => value !== null) ?? "";

const topLine =
  "M-150.0 50.0C-69.3 74.4 -28.9 95.8 51.8 111.0C125.9 125.0 162.9 116.6 237.0 123.0C311.0 129.4 348.1 133.8 422.1 143.0C496.2 152.2 533.2 154.6 607.3 169.0C681.3 183.4 718.4 215.0 792.4 215.0";
const bottomLine =
  "M-150.0 380.0C-69.3 355.6 -28.9 334.2 51.8 319.0C125.9 305.0 162.9 313.4 237.0 307.0C311.0 300.6 348.1 296.2 422.1 287.0C496.2 277.8 533.2 275.4 607.3 261.0C681.3 246.6 718.4 215.0 792.4 215.0";
const middleLine = "M-150 215H1500";

const verticalLines = [
  "M1.0 0.0C1.4 16.0 1.8 24.0 2.0 40.0C3.0 104.0 2.8 136.0 4.0 200.0C5.2 264.0 5.6 296.0 8.0 360.0C10.4 424.0 10.4 456.0 16.0 520.0C21.6 584.0 36.0 616.0 36.0 680.0",
  "M71.0 0.0C70.6 16.0 70.2 24.0 70.0 40.0C69.0 104.0 69.2 136.0 68.0 200.0C66.8 264.0 66.4 296.0 64.0 360.0C61.6 424.0 61.6 456.0 56.0 520.0C50.4 584.0 36.0 616.0 36.0 680.0",
  "M36 0V1000",
];

// Checks the 4px lines and their halos, and returns the gradient they use
function threeLines(svg: FakeElement, lines: string[]) {
  const paths = svg
    .querySelectorAll("path")
    .filter((path) => inherited(path, "stroke").startsWith("url("));

  expect(paths).toHaveLength(6);
  for (const d of lines) {
    const drawn = paths
      .filter((path) => path.getAttribute("d") === d)
      .map((path) => [
        inherited(path, "stroke-width"),
        inherited(path, "stroke-opacity") || "1",
      ])
      .sort(([a], [b]) => Number(a) - Number(b));

    expect(drawn).toEqual([
      ["4", "1"],
      ["16", "0.13"],
    ]);
  }
  for (const path of paths) {
    expect(inherited(path, "fill")).toBe("none");
    // Without it the stretched viewBox would change the line widths
    expect(path.getAttribute("vector-effect")).toBe("non-scaling-stroke");
  }

  const strokes = new Set(paths.map((path) => inherited(path, "stroke")));
  expect(strokes.size).toBe(1);
  const id = [...strokes][0].match(/^url\(#([\w-]+)\)$/)?.[1];
  const gradient = svg
    .querySelectorAll("linearGradient")
    .find((found) => found.getAttribute("id") === id);
  expect(gradient, "the gradient is missing").toBeDefined();
  // A straight line has an empty bounding box, which hides a relative gradient
  expect(gradient!.getAttribute("gradientUnits")).toBe("userSpaceOnUse");
  return gradient!;
}

const stops = (gradient: FakeElement) =>
  gradient
    .querySelectorAll("stop")
    .map((stop) => [
      stop.getAttribute("offset"),
      stop.getAttribute("stop-color")?.toUpperCase(),
      stop.getAttribute("stop-opacity"),
    ]);

const graphic = async () => horizontal(await flowSection("en"));

async function pulses() {
  const found = (await graphic())
    .querySelectorAll("path")
    .filter((path) =>
      /^44[ ,]+2400$/.test(inherited(path, "stroke-dasharray")),
    );
  expect(found, "the two pulses are missing").toHaveLength(2);
  return found;
}

const seconds = (time: string) =>
  parseFloat(time) / (time.trim().endsWith("ms") ? 1000 : 1);

// Animation of a node, from the style sheets or else from its Tailwind classes
function animationOf(node: FakeElement) {
  const rules = rulesOn(
    node,
    (query) => !/prefers-reduced-motion:\s*reduce/.test(query),
  );
  const ruleAt = rules.findLastIndex((rule) =>
    /(?<![\w-])animation:/.test(rule.body),
  );
  const fromCss = rules[ruleAt]?.body.match(/(?<![\w-])animation:([^;]+)/)?.[1];

  const utilities = classNames(node).map((name) =>
    name.replace(/^motion-safe:/, "").replaceAll("_", " "),
  );
  const fromClass = utilities
    .map((name) => {
      const literal = name.match(/^(?:animate-|\[animation:)(.*?)\]?$/)?.[1];
      if (literal?.startsWith("[")) return literal.slice(1);
      if (name.startsWith("[animation:")) return literal;
      return styleSheets().match(
        new RegExp(`--animate-${literal}:([^;]+)`),
      )?.[1];
    })
    .find(Boolean);

  const words = (fromCss ?? fromClass ?? "").trim().split(/\s+/);
  const delayRule = rules
    .slice(Math.max(ruleAt, 0))
    .findLast((rule) => /animation-delay:/.test(rule.body));
  // A utility cannot override an unlayered shorthand
  const delayClass = fromCss
    ? undefined
    : utilities
        .map((name) => name.match(/^\[animation-delay:(.+)\]$/)?.[1])
        .find(Boolean);
  const delay =
    delayRule?.body.match(/animation-delay:\s*([^;]+)/)?.[1] ??
    delayClass ??
    words.filter((word) => /^-?[\d.]+m?s$/.test(word))[1] ??
    "0s";

  return { words, delay: seconds(delay), fromCss: Boolean(fromCss) };
}

const detours = [
  {
    from: "Request",
    color: /#c9cce0/i,
    line: "M52 92V48Q52 34 66 34H398Q412 34 412 48V89",
    head: "M407 84L412 92L417 84",
  },
  {
    from: "Checks",
    color: /#ff7f70|stroke-danger|--color-danger/i,
    line: "M607 338V386Q607 400 593 400H436Q422 400 422 386V341",
    head: "M417 346L422 338L427 346",
  },
  {
    from: "Review",
    color: /#f5c04a|stroke-caution|--color-caution/i,
    line: "M792 92V48Q792 34 778 34H446Q432 34 432 48V89",
    head: "M427 84L432 92L437 84",
  },
];

describe("horizontal flow graphic", () => {
  it("is clipped by a wrapper around the section, as the lines bleed", async () => {
    const section = await flowSection("en");
    const wrappers = section.ancestors.filter(
      (node) => !["main", "#root"].includes(node.name),
    );

    expect(wrappers.map((node) => look(node)).join(" ")).toMatch(
      /(?<![\w-])overflow(-x)?-(hidden|clip)(?![\w-])|overflow(-x)?:\s*(hidden|clip)/,
    );
  });

  it("is absolute, 440px high, stretched and unclipped", async () => {
    const svg = await graphic();
    const styles = look(svg);

    expect(svg.getAttribute("preserveAspectRatio")).toBe("none");
    expect(styles).toMatch(/(?<![\w-])absolute(?![\w-])|position:\s*absolute/);
    expect(`${styles} height:${svg.getAttribute("height")}`).toMatch(
      /(?<![\w-])h-(110|\[440px\])|height:\s*440(px)?\b/,
    );
    expect(`${styles} overflow:${svg.getAttribute("overflow")}`).toMatch(
      /(?<![\w-])overflow-visible|overflow:\s*visible/,
    );
    expect(isShown(svg, "wide")).toBe(true);
    expect(isShown(svg, "narrow")).toBe(false);
  });

  it("draws three lines with halos, from violet to aqua", async () => {
    const gradient = threeLines(await graphic(), [
      topLine,
      bottomLine,
      middleLine,
    ]);

    expect(gradient.getAttribute("x1")).toBe("-150");
    expect(gradient.getAttribute("x2")).toBe("1296");
    expect(stops(gradient)).toEqual([
      ["0", "#9B6BFF", "0"],
      ["0.16", "#9B6BFF", null],
      ["0.82", "#4FE3D0", null],
    ]);
  });

  it("has two white pulses over the middle and top lines", async () => {
    const found = await pulses();

    expect(
      found.map((path) => [
        path.getAttribute("d"),
        path.getAttribute("stroke-dashoffset"),
      ]),
    ).toEqual([
      [middleLine, "-520"],
      [topLine, "-270"],
    ]);
    for (const path of found) {
      expect(inherited(path, "stroke")).toMatch(/^(#fff(fff)?|white)$/i);
      expect(inherited(path, "stroke-width")).toBe("2.4");
      expect(inherited(path, "fill")).toBe("none");
    }
  });

  it("moves the pulses from 44 to -1700 every 7s", async () => {
    const frames = [
      ...styleSheets().matchAll(
        /@keyframes\s+([\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})+)/g,
      ),
    ].find(
      ([, , body]) =>
        /(from|(?<![\d.])0%)\s*\{[^}]*stroke-dashoffset:\s*44\b/.test(body) &&
        /(to|100%)\s*\{[^}]*stroke-dashoffset:\s*-1700\b/.test(body),
    );

    expect(frames, "the keyframes are missing").toBeDefined();
    for (const pulse of await pulses()) {
      expect(animationOf(pulse).words).toEqual(
        expect.arrayContaining([frames![1], "7s", "linear", "infinite"]),
      );
    }
  });

  it("delays the second pulse by 3s", async () => {
    const found = await pulses();

    expect(found.map((pulse) => animationOf(pulse).delay)).toEqual([0, -3]);
  });

  it("keeps the pulses still with reduced motion", async () => {
    for (const pulse of await pulses()) {
      const { words, fromCss } = animationOf(pulse);
      const inCss = rulesOn(pulse, (query) =>
        /prefers-reduced-motion:\s*reduce/.test(query),
      ).some((rule) => /animation(-name)?:\s*none/.test(rule.body));
      const byClass =
        !fromCss &&
        classNames(pulse).some((name) =>
          /^motion-reduce:(animate-none|\[animation:none\])$|^motion-safe:/.test(
            name,
          ),
        );
      const onlyWithMotion = rulesOn(pulse, (query) =>
        /prefers-reduced-motion:\s*no-preference/.test(query),
      ).some((rule) => /animation:/.test(rule.body));

      expect(words).toContain("7s");
      expect(inCss || byClass || onlyWithMotion).toBe(true);
    }
  });

  it.each(detours)(
    "draws the dashed detour from $from back to Code",
    async ({ color, line, head }) => {
      const paths = (await graphic()).querySelectorAll("path");
      const find = (d: string) => {
        const path = paths.find((one) => one.getAttribute("d") === d);
        expect(path, `the path ${d} is missing`).toBeDefined();
        return path!;
      };

      for (const path of [find(line), find(head)]) {
        expect(`${inherited(path, "stroke")} ${look(path)}`).toMatch(color);
        expect(inherited(path, "stroke-width")).toBe("1.5");
        expect(inherited(path, "fill")).toBe("none");
      }
      expect(inherited(find(line), "stroke-dasharray")).toMatch(/^5[ ,]+5$/);
      expect(inherited(find(head), "stroke-dasharray")).toBe("");
    },
  );
});

describe("vertical flow graphic", () => {
  it("replaces the horizontal one below 1100px", async () => {
    const svg = vertical(await flowSection("en"));
    const styles = look(svg, "narrow");

    expect(svg.getAttribute("aria-hidden")).toBe("true");
    expect(svg.getAttribute("preserveAspectRatio")).toBe("none");
    expect(styles).toMatch(/(?<![\w-])absolute(?![\w-])|position:\s*absolute/);
    expect(styles).toMatch(/(?<![\w-])w-(18|\[72px\])|width:\s*72px/);
    expect(styles).toMatch(
      /(?<![\w-])h-\[calc\(100%\s*-\s*60px\)\]|height:\s*calc\(100%\s*-\s*60px\)/,
    );
    expect(isShown(svg, "narrow")).toBe(true);
    expect(isShown(svg, "wide")).toBe(false);
  });

  it("draws the three lines of the prototype, with its own gradient", async () => {
    const section = await flowSection("en");
    const gradient = threeLines(vertical(section), verticalLines);
    const ids = section
      .querySelectorAll("linearGradient")
      .map((found) => found.getAttribute("id"));

    expect(new Set(ids).size).toBe(ids.length);
    expect(
      ["x1", "y1", "x2", "y2"].map((name) => gradient.getAttribute(name)),
    ).toEqual(["0", "0", "0", "1000"]);
    expect(stops(gradient)).toEqual([
      ["0", "#9B6BFF", null],
      ["0.95", "#4FE3D0", null],
    ]);
  });
});

const stageNodes = [
  {
    color: "#9b6bff",
    token: "progress",
    icon: "M4.5 5.5h15v10h-8.5l-4 3.5v-3.5h-2.500z",
  },
  {
    color: "#8e7ff7",
    icon: "M9 6.500h10M9 12h10M9 17.500h10M5 6.500h.01M5 12h.01M5 17.500h.01",
  },
  {
    color: "#8293ef",
    icon: "M8.500 7.500 4 12l4.500 4.500M15.500 7.500 20 12l-4.500 4.500",
  },
  {
    color: "#75a7e8",
    icon: "M4 7l1.500 1.500L8 5.500M4 15l1.500 1.500 2.500-3M12 7h8M12 15.500h8",
  },
  {
    color: "#68bbe0",
    icon: "M2.500 12S6 6 12 6s9.500 6 9.500 6-3.500 6-9.500 6-9.500-6-9.500-6zM12 9.500a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z",
  },
  {
    color: "#5ccfd8",
    icon: "M12 8.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7zM2.500 12h6M15.500 12h6",
  },
  {
    color: "#4fe3d0",
    token: "verified",
    icon: "M7 8.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 19.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 14.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM7 8.500v7M7 8.500c0 3 3 4 8 4",
  },
];

const borderColor = (color: string, token?: string) => {
  const names = [`\\[${color}\\]`, ...(token ? [token] : [])].join("|");
  const values = [color, ...(token ? [`var\\(--color-${token}\\)`] : [])];
  return new RegExp(
    `(?<![\\w-])border-(${names})(?![\\w/-])|border(-color)?:[^;]*(${values.join("|")})`,
    "i",
  );
};

const faintFill = (color: string, token?: string) => {
  const names = [`\\[${color}\\]`, ...(token ? [token] : [])].join("|");
  const rgb = [1, 3, 5]
    .map((at) => parseInt(color.slice(at, at + 2), 16))
    .join(",\\s*");
  const rgba = `rgba\\(${rgb},\\s*0?\\.08\\)`;
  return new RegExp(
    `(?<![\\w-])bg-(${names})/(8|\\[0?\\.08\\]|\\[8%\\])(?![\\w.])|bg-\\[(${rgba}|${color}14)\\]|background(-color)?:[^;]*(${rgba}|${color}14)`,
    "i",
  );
};

async function stageItems() {
  const list = (await flowSection("en")).querySelector("ol")!;
  const items = list.querySelectorAll("li");
  expect(items).toHaveLength(7);
  return { list, items };
}

async function nodes() {
  return (await stageItems()).items.map((item, index) => {
    const area = item.children.find(
      (child) => child.getAttribute("aria-hidden") === "true",
    );
    expect(area, "the node area is missing").toBeDefined();
    const disc = area!.children.find((child) => child.querySelector("svg"));
    const panel = area!.children.find((child) => !child.querySelector("svg"));
    expect(disc, "the disc is missing").toBeDefined();
    expect(panel, "the panel is missing").toBeDefined();
    return {
      area: area!,
      disc: disc!,
      panel: panel!,
      ...stageNodes[index],
    };
  });
}

const columns = /^grid-cols-/;
const sevenColumns =
  /grid-cols-(7(?![\w-])|\[repeat\(7,)|grid-template-columns:\s*repeat\(7,/;
const rowGap = /^gap(-y)?-/;

describe("flow stages", () => {
  it("are seven equal columns from 1100px", async () => {
    const { list } = await stageItems();

    expect(look(list)).toMatch(/(?<![\w-])grid(?![\w-])|display:\s*grid/);
    expect(
      pick(list, "wide", columns, "grid-template-columns"),
    ).toMatch(sevenColumns);
    expect(pick(list, "wide", rowGap, "gap|row-gap|column-gap")).toMatch(
      /^$|(-|:\s*)0(px)?$/,
    );
  });

  it("are one column with 36px gaps below 1100px", async () => {
    const { list } = await stageItems();

    expect(display(list, "narrow")).toMatch(/grid$|flex$/);
    if (/grid$/.test(display(list, "narrow"))) {
      expect(pick(list, "narrow", columns, "grid-template-columns")).toMatch(
        /^$|grid-cols-(1|none)$|grid-template-columns:\s*(1fr|minmax\(0,\s*1fr\)|100%|none)/,
      );
    } else {
      expect(look(list, "narrow")).toMatch(
        /(?<![\w-])flex-col(?![\w-])|flex-direction:\s*column/,
      );
    }
    expect(pick(list, "narrow", rowGap, "gap|row-gap")).toMatch(
      /^gap(-y)?-(9|\[36px\]|\[2\.25rem\])$|gap:\s*(36px|2\.25rem)/,
    );
  });

  it("put a 72px node beside the text below 1100px", async () => {
    const { items } = await stageItems();
    const beside =
      /grid-cols-\[(72px|4\.5rem)[ ,](1fr|minmax\(0,\s*1fr\))\]|grid-template-columns:\s*(72px|4\.5rem)\s+(1fr|minmax\(0,\s*1fr\))/;

    for (const item of items) {
      expect(display(item, "narrow")).toMatch(/grid$/);
      expect(pick(item, "narrow", columns, "grid-template-columns")).toMatch(
        beside,
      );
      if (/grid$/.test(display(item, "wide"))) {
        expect(
          pick(item, "wide", columns, "grid-template-columns"),
        ).not.toMatch(beside);
      }
    }
  });

  it("have a node area 440px high, or 72px below 1100px", async () => {
    for (const { area } of await nodes()) {
      expect(pick(area, "wide", /^h-/, "height")).toMatch(
        /^h-(110|\[440px\])$|height:\s*440px/,
      );
      expect(pick(area, "narrow", /^h-/, "height")).toMatch(
        /^h-(18|\[72px\])$|height:\s*72px/,
      );
    }
  });

  it("have a skewed panel in their colour, only from 1100px", async () => {
    for (const { panel, color, token } of await nodes()) {
      const styles = look(panel);

      for (const rule of [
        /(?<![\w-])w-(22|\[88px\])(?![\w.])|width:\s*88px/,
        /(?<![\w-])h-(55|\[220px\])(?![\w.])|height:\s*220px/,
        /(?<![\w-])skew-y-(30|\[30deg\])|skewY\(30deg\)/,
        /(?<![\w-])rounded-(2xl|\[16px\])|border-radius:\s*16px/,
        /(?<![\w-])border-\[1\.3px\]|border(-width)?:\s*1\.3px/,
        borderColor(color, token),
        faintFill(color, token),
      ]) {
        expect(styles).toMatch(rule);
      }
      expect(pick(panel, "wide", /^left-/, "left")).toMatch(/28%/);
      expect(pick(panel, "wide", /^top-/, "top")).toMatch(
        /^top-(\[215px\]|53\.75)$|top:\s*215px/,
      );
      expect(styles).toMatch(
        /-translate-(x-)?1\/2|-ml-(11|\[44px\])|ml-\[-44px\]|translate[^;]*-50%|margin[^;]*-44px/,
      );
      expect(styles).toMatch(
        /-translate-(y-)?1\/2|-mt-(27\.5|\[110px\])|mt-\[-110px\]|translate[^;]*-50%|margin[^;]*-110px/,
      );
      expect(isShown(panel, "wide")).toBe(true);
      expect(isShown(panel, "narrow")).toBe(false);
    }
  });

  it("have a 60px disc, moved to the column below 1100px", async () => {
    for (const { disc, color, token } of await nodes()) {
      const styles = look(disc);

      for (const rule of [
        /(?<![\w-])(size|w)-(15|\[60px\])(?![\w.])|width:\s*60px/,
        /(?<![\w-])(size|h)-(15|\[60px\])(?![\w.])|height:\s*60px/,
        /(?<![\w-])rounded-full|border-radius:\s*(9999px|999px|50%)/,
        /(?<![\w-])border-\[1\.5px\]|border(-width)?:\s*1\.5px/,
        borderColor(color, token),
        /(?<![\w-])bg-(ink|\[#0b0c14\])|background(-color)?:\s*(#0b0c14|var\(--color-ink\))/i,
        /-translate-(x-)?1\/2|-ml-(7\.5|\[30px\])|ml-\[-30px\]|-m-(7\.5|\[30px\])|translate[^;]*-50%|margin[^;]*-30px/,
        /-translate-(y-)?1\/2|-mt-(7\.5|\[30px\])|mt-\[-30px\]|-m-(7\.5|\[30px\])|translate[^;]*-50%|margin[^;]*-30px/,
      ]) {
        expect(styles).toMatch(rule);
      }
      expect(pick(disc, "wide", /^left-/, "left")).toMatch(/28%/);
      expect(pick(disc, "wide", /^top-/, "top")).toMatch(
        /^top-(\[215px\]|53\.75)$|top:\s*215px/,
      );
      expect(pick(disc, "narrow", /^left-/, "left")).toMatch(
        /^left-(9|\[36px\])$|left:\s*36px/,
      );
      expect(pick(disc, "narrow", /^top-/, "top")).toMatch(
        /^top-(9|\[36px\])$|top:\s*36px/,
      );
      expect(isShown(disc, "narrow")).toBe(true);
    }
  });

  it("show their 25px line icon in the disc", async () => {
    for (const { disc, icon } of await nodes()) {
      const svg = disc.querySelector("svg")!;
      const path = svg.querySelector("path")!;
      const size = `${look(svg)} size:${svg.getAttribute("width")}x${svg.getAttribute("height")}`;

      expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
      expect(size).toMatch(/size:25x25|(?<![\w-])size-(6\.25|\[25px\])/);
      expect(path.getAttribute("d")).toBe(icon);
      expect(inherited(path, "fill")).toBe("none");
      expect(inherited(path, "stroke")).toMatch(/^(#f3f4fb|currentColor)$/i);
      expect(inherited(path, "stroke-width")).toBe("1.5");
    }
  });

  it("set the name, who works and the text in their sizes", async () => {
    const { items } = await stageItems();
    const [name, who, content] = flowPages[1].stages[0];
    const styles = (value: string) =>
      chainLook(byText(items[0], value), items[0]);

    expect(styles(name)).toMatch(/(?<![\w-])text-(lg|\[18px\])/);
    expect(styles(name)).toMatch(/(?<![\w-])font-(medium|\[500\])/);
    expect(styles(who)).toMatch(/(?<![\w-])text-(sm|\[14px\])/);
    expect(styles(who)).toMatch(/text-subtle|--color-subtle/);
    expect(styles(content)).toMatch(/(?<![\w-])text-\[15px\]/);
    expect(styles(content)).toMatch(/text-muted|--color-muted/);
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
