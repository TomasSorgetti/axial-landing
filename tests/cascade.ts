// What a rendered node gets from its Tailwind classes and from the style sheets,
// below and from 1100px
import { readdirSync } from "node:fs";
import type { FakeElement } from "./dom";
import { filePath, readText } from "./helpers";

export type Screen = "narrow" | "wide";

const prefixes = { narrow: "max-[1100px]:", wide: "min-[1100px]:" };
const queries = {
  narrow: /max-width:\s*1099(\.\d+)?px|width\s*(<\s*1100px|<=\s*1099(\.\d+)?px)/,
  wide: /min-width:\s*1100px|width\s*>=\s*1100px/,
};

type Rule = { media: string; selector: string; body: string };

function parseRules(css: string, media = ""): Rule[] {
  const rules: Rule[] = [];
  let from = 0;
  while (from < css.length) {
    const open = css.indexOf("{", from);
    if (open < 0) break;
    let depth = 1;
    let end = open + 1;
    for (; end < css.length && depth > 0; end++) {
      if (css[end] === "{") depth++;
      if (css[end] === "}") depth--;
    }
    const selector = css.slice(from, open).split(";").at(-1)!.trim();
    const body = css.slice(open + 1, end - 1);
    if (selector.startsWith("@media")) {
      rules.push(...parseRules(body, selector));
    } else if (!selector.startsWith("@")) {
      rules.push({ media, selector, body });
    }
    from = end;
  }
  return rules;
}

let sheets: string | undefined;
let parsed: Rule[] | undefined;

// Every stylesheet and style block of src
export const styleSheets = () =>
  (sheets ??= readdirSync(filePath("src"), {
    recursive: true,
    encoding: "utf8",
  })
    .map((file) => `src/${file.replaceAll("\\", "/")}`)
    .flatMap((file) => {
      if (file.endsWith(".css")) return [readText(file)];
      if (!file.endsWith(".astro")) return [];
      return (
        readText(file).match(/(?<=<style[^>]*>)[\s\S]*?(?=<\/style>)/g) ?? []
      );
    })
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, ""));

export const classNames = (node: FakeElement) =>
  (node.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);

const matches = (node: FakeElement, compound: string) => {
  try {
    return node.matches(compound);
  } catch {
    return false;
  }
};

// Specificity of the rule on the node, or 0 when it does not apply
function weight(selector: string, node: FakeElement) {
  let best = 0;
  for (const one of selector.replace(/:global\(([^)]*)\)/g, "$1").split(",")) {
    const compounds = one.trim().split(/\s*[>+~]\s*|\s+/);
    if (!matches(node, compounds.at(-1)!)) continue;

    let ancestors = node.ancestors;
    const found = compounds
      .slice(0, -1)
      .reverse()
      .every((compound) => {
        const at = ancestors.findIndex((other) => matches(other, compound));
        ancestors = ancestors.slice(at + 1);
        return at >= 0;
      });
    if (!found) continue;

    const count = (pattern: RegExp) => one.match(pattern)?.length ?? 0;
    best = Math.max(
      best,
      count(/#[\w-]+/g) * 100 +
        count(/\.[\w-]+|\[[^\]]*\]/g) * 10 +
        compounds.filter((compound) => /^[a-z]/i.test(compound)).length,
    );
  }
  return best;
}

// Rules that apply to the node, the winning one last
export const rulesOn = (node: FakeElement, media: (query: string) => boolean) =>
  (parsed ??= parseRules(styleSheets()))
    .map((rule, order) => ({
      ...rule,
      order,
      weight: weight(rule.selector, node),
    }))
    .filter((rule) => rule.weight > 0 && media(rule.media))
    .sort((a, b) => a.weight - b.weight || a.order - b.order);

const variant = /^((?:[a-z][\w-]*(?:\[[^\]]*\])?|\[&[^\]]*\]):)+/;

function applied(node: FakeElement, screen: Screen) {
  const utilities = { base: [] as string[], media: [] as string[] };
  for (const name of classNames(node)) {
    const prefix = name.match(variant)?.[0] ?? "";
    const utility = name.slice(prefix.length).replaceAll("_", " ");
    if (!prefix) utilities.base.push(utility);
    else if (prefix === prefixes[screen]) utilities.media.push(utility);
  }
  const bodies = (media: (query: string) => boolean) =>
    rulesOn(node, media)
      .map((rule) => rule.body)
      .join(";");

  return {
    utilities,
    css: {
      base: bodies((query) => query === ""),
      media: bodies((query) => queries[screen].test(query)),
    },
  };
}

export function look(node: FakeElement, screen: Screen = "wide") {
  const { utilities, css } = applied(node, screen);
  return [...utilities.base, ...utilities.media, css.base, css.media].join(" ");
}

// The winning setting of a property: style sheets beat Tailwind's utility layer
export function pick(
  node: FakeElement,
  screen: Screen,
  utility: RegExp,
  property: string,
) {
  const declaration = new RegExp(`(?<![\\w-])(${property}):\\s*[^;}]+`, "g");
  const { utilities, css } = applied(node, screen);
  return (
    css.media.match(declaration)?.at(-1) ??
    css.base.match(declaration)?.at(-1) ??
    utilities.media.find((name) => utility.test(name)) ??
    utilities.base.find((name) => utility.test(name)) ??
    ""
  );
}

export const display = (node: FakeElement, screen: Screen) =>
  pick(
    node,
    screen,
    /^(hidden|block|inline|inline-block|flex|inline-flex|grid|inline-grid|contents)$/,
    "display",
  );

export const isShown = (node: FakeElement, screen: Screen) =>
  [node, ...node.ancestors].every(
    (one) => !/^(hidden$|display:\s*none)/.test(display(one, screen)),
  );
