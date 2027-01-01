import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const size = 32;

// An ICO can hold a PNG as is, after a 6 byte header and a 16 byte entry
function pngToIco(png) {
  const header = Buffer.alloc(22);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(1, 4); // number of images
  header.writeUInt8(size, 6);
  header.writeUInt8(size, 7);
  header.writeUInt16LE(1, 10); // color planes
  header.writeUInt16LE(32, 12); // bits per pixel
  header.writeUInt32LE(png.length, 14);
  header.writeUInt32LE(header.length, 18);
  return Buffer.concat([header, png]);
}

// Only when missing: after changing favicon.svg, delete favicon.ico to get a new one
export const faviconIco = {
  name: "favicon-ico",
  hooks: {
    "astro:config:setup": async ({ config }) => {
      const icoUrl = new URL("favicon.ico", config.publicDir);
      if (existsSync(icoUrl)) return;

      const { default: sharp } = await import("sharp");
      const svgPath = fileURLToPath(new URL("favicon.svg", config.publicDir));
      const png = await sharp(svgPath).resize(size, size).png().toBuffer();
      await writeFile(icoUrl, pngToIco(png));
    },
  },
};
