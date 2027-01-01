import { existsSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const sizes = [16, 32, 48];

// An ICO can hold PNGs as they are, after a 6 byte header and a 16 byte entry each
function pngsToIco(images) {
  const header = Buffer.alloc(6 + 16 * images.length);
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);

  let offset = header.length;
  images.forEach(({ size, png }, index) => {
    const at = 6 + 16 * index;
    header.writeUInt8(size, at);
    header.writeUInt8(size, at + 1);
    header.writeUInt16LE(1, at + 4); // color planes
    header.writeUInt16LE(32, at + 6); // bits per pixel
    header.writeUInt32LE(png.length, at + 8);
    header.writeUInt32LE(offset, at + 12);
    offset += png.length;
  });
  return Buffer.concat([header, ...images.map(({ png }) => png)]);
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
      const images = await Promise.all(
        sizes.map(async (size) => ({
          size,
          // The density renders the vector at its final size
          png: await sharp(svgPath, { density: (72 * size) / 32 })
            .resize(size, size)
            .png()
            .toBuffer(),
        })),
      );
      await writeFile(icoUrl, pngsToIco(images));
    },
  },
};
