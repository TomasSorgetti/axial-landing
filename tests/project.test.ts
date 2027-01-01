import { existsSync, readdirSync, readFileSync } from "node:fs";
import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { filePath, readText } from "./helpers";

// Start of the path drawn by the icon of the Astro template
const templateIcon = "M50.4 78.5a75.1";

describe("package", () => {
  const json = (path: string) => JSON.parse(readText(path));

  it("is named axial-web", () => {
    const lock = json("package-lock.json");

    expect(json("package.json").name).toBe("axial-web");
    expect(lock.name).toBe("axial-web");
    expect(lock.packages[""].name).toBe("axial-web");
  });

  it.each(["@fontsource-variable/geist", "@fontsource-variable/geist-mono"])(
    "depends on %s",
    (name) => {
      expect(json("package.json").dependencies).toHaveProperty([name]);
      expect(json("package-lock.json").packages).toHaveProperty([
        `node_modules/${name}`,
      ]);
    },
  );

  it("declares what the check script needs", () => {
    const { devDependencies } = json("package.json");

    expect(devDependencies).toHaveProperty(["@astrojs/check"]);
    expect(devDependencies.typescript).toBe("^5.9.3");
  });
});

describe("icons", () => {
  it("has the logo mark in the assets", () => {
    const logo = readText("src/assets/logo.svg");

    expect(logo).toContain("<svg");
    expect(logo).not.toContain(templateIcon);
  });

  it("replaces the template SVG favicon", () => {
    const favicon = readText("public/favicon.svg");

    expect(favicon).toContain("<svg");
    expect(favicon).not.toContain(templateIcon);
  });

  it("draws the three lines of the brand in both", () => {
    const mark = "M13 20C42 20 38 48 60 48M13 48H84M13 76C42 76 38 48 60 48";

    expect(readText("src/assets/logo.svg")).toContain(mark);
    expect(readText("public/favicon.svg")).toContain(mark);
  });

  it("has a 180px opaque icon for iOS, linked from the layout", async () => {
    const icon = sharp(readFileSync(filePath("public/apple-touch-icon.png")));
    const { width, height } = await icon.metadata();

    expect([width, height]).toEqual([180, 180]);
    expect((await icon.stats()).isOpaque).toBe(true);
    expect(readText("src/layouts/BaseLayout.astro")).toContain(
      '<link rel="apple-touch-icon" href="/apple-touch-icon.png" />',
    );
  });

  it("has a 32px favicon.ico made from the SVG favicon", async () => {
    expect(readText("public/favicon.svg")).not.toContain(templateIcon);

    const ico = readFileSync(filePath("public/favicon.ico"));
    expect(ico.readUInt16LE(2)).toBe(1);

    const entry = Array.from(
      { length: ico.readUInt16LE(4) },
      (_, i) => 6 + i * 16,
    ).find((at) => ico[at] === 32 && ico[at + 1] === 32);
    expect(entry, "no 32px image in favicon.ico").toBeDefined();

    const offset = ico.readUInt32LE(entry! + 12);
    const image = ico.subarray(offset, offset + ico.readUInt32LE(entry! + 8));
    expect(image.subarray(1, 4).toString()).toBe("PNG");

    const pixels = (input: Buffer) =>
      sharp(input).resize(32, 32).ensureAlpha().raw().toBuffer();
    const actual = await pixels(image);
    const expected = await pixels(
      readFileSync(filePath("public/favicon.svg")),
    );
    const difference =
      actual.reduce((sum, value, i) => sum + Math.abs(value - expected[i]), 0) /
      expected.length;

    // Leaves room for antialiasing differences between renderings
    expect(difference).toBeLessThan(12);
  });
});

describe("source", () => {
  it("has no colors or fonts left from the template", () => {
    const leftovers = readdirSync(filePath("src"), {
      recursive: true,
      encoding: "utf8",
    })
      .filter((file) => file.endsWith(".astro"))
      .filter((file) =>
        /-(gray|indigo|violet)-\d|\bbg-white\b|font-system/.test(
          readText(`src/${file}`),
        ),
      );

    expect(leftovers).toEqual([]);
  });

  it("has no empty localized 404 page", () => {
    expect(existsSync(filePath("src/pages/[lang]/404.astro"))).toBe(false);
  });
});

describe("README", () => {
  it("describes the site instead of the Astro starter", () => {
    const readme = readText("README.md");

    expect(readme).not.toMatch(/Astro Starter Kit|create astro/);
    expect(readme).toContain("Axial");
  });

  it("documents the commands and the optional SITE_URL", () => {
    const readme = readText("README.md");

    for (const expected of [
      "npm run dev",
      "npm run build",
      "npm run check",
      "npm test",
      "SITE_URL",
      "sitemap",
      "## Security headers",
    ]) {
      expect(readme).toContain(expected);
    }
  });
});
