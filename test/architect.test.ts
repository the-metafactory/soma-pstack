import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/architect");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)![1]!);
const manifest = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));
const root = YAML.parse(readFileSync(resolve(import.meta.dir, "../arc-manifest.yaml"), "utf8"));
const port = readFileSync(join(member, "references/port.md"), "utf8");

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test("architect retains its explicit invocation metadata", () => {
  expect(frontmatter.name).toBe("architect");
  expect(frontmatter["disable-model-invocation"]).toBe(true);
  expect(frontmatter).not.toHaveProperty("route");
  expect(frontmatter.triggers).toEqual([
    { pattern: "/architect", type: "command", priority: 100 },
    { pattern: "architect this", type: "keyword", priority: 60 },
  ]);
});

test.each(["no-comments", "figure-it-out"])("%s links architect's explicit invocation contract", caller => {
  const text = readFileSync(resolve(member, "..", caller, "SKILL.md"), "utf8");
  expect(text, caller).toContain("[`architect`](../architect/SKILL.md) and follow it");
});

test("architect pins upstream and accounts for its retired references", () => {
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/architect/",
    commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
  });
  expect(root.artifacts.map((entry: { path: string }) => entry.path)).toContain("skills/architect");
  for (const name of ["design-red-flags.md", "rationale-template.md", "runner-prompt.md"]) {
    expect(existsSync(join(member, "references", name)), name).toBe(false);
    expect(port).toContain(`references/${name}`);
  }
});

test("architect states the ideal result confirmed in S18-pre", () => {
  const ideal = skill.split("## Ideal result\n\n")[1]?.split("\n\n## ")[0];
  expect(ideal).toBe("Before code exists, the change has a written shape: every system it touches is traced, and the chosen shape gives each piece of state one owner, each task one way to do it, and callers the least to know.");
  expect(port).toContain("https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506");
});

test("every relative link in the member resolves", () => {
  for (const file of files(member)) {
    for (const [, target] of readFileSync(file, "utf8").matchAll(/\]\(([^)#:]+)(?:#[^)]*)?\)/g)) {
      expect(existsSync(resolve(file, "..", target!)), `${file} -> ${target}`).toBe(true);
    }
  }
});

function nonPortableContent(text: string): boolean {
  return /~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\/|\bgrok-|claude-opus|principle skill|fix-root-causes|prove-it-works/i.test(text)
    || (/\bTask\b/.test(text) && /\b(?:subagent_type|readonly)\b/.test(text));
}

test("architect rejects Cursor-only surfaces, model names and unported principles in every member file", () => {
  for (const file of files(member)) {
    expect(nonPortableContent(readFileSync(file, "utf8")), relative(member, file)).toBe(false);
  }
});

test.each([
  "~/.cursor/rules/example.mdc",
  ".cursor/skills/architect",
  "pstack-models.mdc",
  "poteto-mode",
  'Task({ subagent_type: "worker" })',
  'Task({ readonly: true })',
  "generalPurpose",
  "mcps/example/tool.json",
  "grok-4",
  "claude-opus-5-5",
  "principle skill",
  "fix-root-causes",
  "prove-it-works",
])("portability check detects %s", text => {
  expect(nonPortableContent(text)).toBe(true);
});
