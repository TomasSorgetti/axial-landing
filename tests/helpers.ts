import { experimental_AstroContainer as AstroContainer } from "astro/container";
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { expect } from "vitest";

type Component = Parameters<AstroContainer["renderToString"]>[0];
// Pages with getStaticPaths are typed as if they took no props
type Page = (props: never) => unknown;

export const asComponent = (page: Component | Page) => page as Component;

export async function render(
  component: Component | Page,
  path?: string,
  params?: Record<string, string>,
) {
  const container = await AstroContainer.create();
  const html = await container.renderToString(
    asComponent(component),
    path
      ? { request: new Request(`http://localhost${path}`), params }
      : undefined,
  );
  // Source annotations hold local file paths, which could satisfy assertions
  return html.replace(/\sdata-astro-[\w-]+(?:="[^"]*")?/g, "");
}

export const filePath = (path: string) => resolve(process.cwd(), path);

export function readText(path: string) {
  expect(existsSync(filePath(path)), `${path} is missing`).toBe(true);
  return readFileSync(filePath(path), "utf8");
}

export const text = (html: string) =>
  html
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();

export const tags = (html: string, name: string): string[] =>
  html.match(new RegExp(`<${name}(?=[\\s/>])[^>]*>`, "g")) ?? [];

export const attr = (tag: string, name: string) =>
  tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1];

export const classes = (tag: string) =>
  (attr(tag, "class") ?? "").split(/\s+/).filter(Boolean);

export function element(html: string, name: string) {
  const found = html.match(new RegExp(`<${name}[\\s>][\\s\\S]*?</${name}>`));
  expect(found, `<${name}> is missing`).not.toBeNull();
  return found![0];
}
