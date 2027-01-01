// Just enough of the DOM to inspect rendered HTML and run a component script

const voidTags = new Set(["br", "hr", "img", "input", "link", "meta", "source"]);

const decode = (value: string) =>
  value
    .replace(/&(#38|amp);/g, "&")
    .replace(/&(#39|apos);/g, "'")
    .replace(/&(#34|quot);/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");

function matchesCompound(node: FakeElement, compound: string): boolean {
  const name = compound.match(/^(\*|[a-zA-Z][\w-]*)/)?.[0] ?? "";
  if (name && name !== "*" && node.name !== name.toLowerCase()) return false;

  const part =
    /#[\w-]+|\.[\w-]+|\[[\w-]+(?:=(?:"[^"]*"|'[^']*'|[^\]]*))?\]|:not\([^)]*\)/g;
  const rest = compound.slice(name.length);
  if (rest.replace(part, "") !== "") {
    throw new Error(`The fake DOM does not support "${compound}"`);
  }

  return (rest.match(part) ?? []).every((token) => {
    if (token[0] === "#") return node.getAttribute("id") === token.slice(1);
    if (token[0] === ".") return node.classList.contains(token.slice(1));
    if (token[0] === ":") return !matchesCompound(node, token.slice(5, -1));
    const [, key, value] = token.match(/^\[([\w-]+)(?:=(.*))?\]$/)!;
    if (value === undefined) return node.hasAttribute(key);
    return node.getAttribute(key) === value.replace(/^["']|["']$/g, "");
  });
}

export class FakeElement {
  nodes: (FakeElement | string)[] = [];
  clicks = 0;

  constructor(
    readonly name: string,
    readonly attributes = new Map<string, string>(),
    readonly parentElement: FakeElement | null = null,
  ) {}

  get children(): FakeElement[] {
    return this.nodes.filter((node) => node instanceof FakeElement);
  }

  get descendants(): FakeElement[] {
    return this.children.flatMap((child) => [child, ...child.descendants]);
  }

  get textContent(): string {
    return this.nodes
      .map((node) => (typeof node === "string" ? node : node.textContent))
      .join("");
  }

  get ancestors(): FakeElement[] {
    const parent = this.parentElement;
    return parent ? [parent, ...parent.ancestors] : [];
  }

  get isShown(): boolean {
    return [this, ...this.ancestors].every((node) => !node.hidden);
  }

  getAttribute(key: string) {
    return this.attributes.get(key) ?? null;
  }
  hasAttribute(key: string) {
    return this.attributes.has(key);
  }
  setAttribute(key: string, value: unknown) {
    this.attributes.set(key, String(value));
  }
  removeAttribute(key: string) {
    this.attributes.delete(key);
  }
  toggleAttribute(key: string, force = !this.hasAttribute(key)) {
    if (force) this.setAttribute(key, "");
    else this.removeAttribute(key);
    return force;
  }

  get hidden() {
    return this.hasAttribute("hidden");
  }
  set hidden(value: boolean) {
    this.toggleAttribute("hidden", Boolean(value));
  }

  get dataset(): Record<string, string | undefined> {
    const key = (name: string) =>
      `data-${name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;
    return new Proxy(
      {},
      {
        get: (_, name: string) => this.getAttribute(key(name)) ?? undefined,
        set: (_, name: string, value) => {
          this.setAttribute(key(name), value);
          return true;
        },
      },
    );
  }

  get classList() {
    const list = () =>
      (this.getAttribute("class") ?? "").split(/\s+/).filter(Boolean);
    const save = (names: string[]) =>
      this.setAttribute("class", names.join(" "));
    return {
      contains: (name: string) => list().includes(name),
      add: (...names: string[]) => save([...new Set([...list(), ...names])]),
      remove: (...names: string[]) =>
        save(list().filter((name) => !names.includes(name))),
      toggle: (name: string, force = !list().includes(name)) => {
        save(list().filter((other) => other !== name));
        if (force) save([...list(), name]);
        return force;
      },
    };
  }

  // Only the last compound of each selector is checked
  matches(selector: string) {
    return selector
      .split(",")
      .some((one) =>
        matchesCompound(this, one.trim().split(/\s*>\s*|\s+/).at(-1)!),
      );
  }
  closest(selector: string) {
    return (
      [this, ...this.ancestors].find((node) => node.matches(selector)) ?? null
    );
  }
  querySelectorAll(selector: string) {
    return this.descendants.filter((node) => node.matches(selector));
  }
  querySelector(selector: string) {
    return this.querySelectorAll(selector)[0] ?? null;
  }
  getElementById(id: string) {
    return this.descendants.find((node) => node.getAttribute("id") === id) ?? null;
  }

  click() {
    this.clicks++;
  }
  addEventListener() {}
}

export function parse(html: string) {
  const root = new FakeElement("#root");
  let current = root;
  const tokens =
    html.match(
      /<!--[\s\S]*?-->|<![^>]*>|<\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+|</g,
    ) ?? [];

  for (const token of tokens) {
    if (token.startsWith("<!")) continue;
    if (token.startsWith("</")) {
      current = current.parentElement ?? root;
    } else if (token.length > 1 && token.startsWith("<")) {
      const [, name] = token.match(/^<([^\s/>]+)/)!;
      const attributes = new Map<string, string>();
      const source = token.slice(name.length + 1, -1).replace(/\/$/, "");
      for (const [, key, double, single, bare] of source.matchAll(
        /([^\s"'=<>/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g,
      )) {
        attributes.set(key, decode(double ?? single ?? bare ?? ""));
      }
      const node = new FakeElement(name.toLowerCase(), attributes, current);
      current.nodes.push(node);
      if (!token.endsWith("/>") && !voidTags.has(node.name)) current = node;
    } else {
      current.nodes.push(decode(token));
    }
  }
  return root;
}
