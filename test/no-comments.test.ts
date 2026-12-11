import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/no-comments");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const manifest: unknown = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));
const frontmatter: unknown = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)?.[1] ?? "");

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

test("no-comments retains Soma routing and the description of its supported use", () => {
  expect(frontmatter).toMatchObject({
    name: "no-comments",
    description: expect.stringContaining("when asked to remove comments from files"),
    route: expect.any(String),
  });
  expect(frontmatter).not.toHaveProperty("disable-model-invocation");
});

test("no-comments pins upstream at b5e70a6 and cites the confirmed resolution", () => {
  expect(manifest).toMatchObject({
    upstream: {
      repo: "cursor/plugins",
      path: "pstack/skills/no-comments/SKILL.md",
      commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
    },
  });
  const port = readFileSync(join(member, "references/port.md"), "utf8");
  expect(port).toContain("https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506");
});

test("no-comments contains the upstream file inventory at b5e70a6", () => {
  const upstreamFiles = ["SKILL.md"];
  const present = files(member).map(file => relative(member, file));
  for (const file of upstreamFiles) expect(present, file).toContain(file);
});

test("no-comments carries the principal's confirmed ideal result", () => {
  const ideal = /^## Ideal result\n\n([\s\S]*?)(?=\n## |(?![\s\S]))/m.exec(skill)?.[1]?.trim();
  expect(ideal).toBe("The scoped diff keeps no comment that restates the code or that a type, test or lint could encode; every kept comment is proven to be about something we cannot change, accepted findings are fixed, and each claimed constraint is offered as an encoding.");
});

for (const file of files(member)) {
  const name = relative(member, file);
  test(`no-comments rejects Cursor-only surfaces in ${name}`, () => {
    const text = readFileSync(file, "utf8");
    const forbidden = /~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\//i;
    expect(forbidden.test(text), name).toBe(false);
    expect(/\bTask\b/.test(text) && /\b(?:subagent_type|readonly)\b/.test(text), name).toBe(false);
  });
  if (file.endsWith(".md")) {
    test(`no-comments relative links resolve in ${name}`, () => {
      const text = readFileSync(file, "utf8");
      for (const [, target] of text.matchAll(/\]\((\.[^)#]+)(?:#[^)]*)?\)/g)) {
        expect(existsSync(resolve(dirname(file), target ?? "")), `${name} -> ${target}`).toBe(true);
      }
    });
  }
}
