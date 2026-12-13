import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/benchmark-checklist");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter = YAML.parse(skill.split("---")[1]!);
const manifest = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));
const port = readFileSync(join(member, "references/port.md"), "utf8");

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test("benchmark-checklist pins upstream and ships every file in its pinned inventory", () => {
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/benchmark-checklist/SKILL.md",
    commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
  });
  const upstreamFiles = ["SKILL.md"];
  const shippedFiles = files(member).map(file => relative(member, file));
  expect(shippedFiles).toEqual(expect.arrayContaining(upstreamFiles));
});

test("benchmark-checklist retains Soma routing and explicit invocation", () => {
  expect(frontmatter.name).toBe("benchmark-checklist");
  expect(frontmatter.description).toBe("Vet a measured performance number before reporting or acting on it: limiter, tuning, limits, errors, repeat runs, end-to-end relevance, and whether the work ran. Use when you run a benchmark or claim a speedup or regression.");
  expect(frontmatter.route).toBe("Running a benchmark, measuring performance yourself, or reporting a speedup or regression you measured, before you report or act on the number.");
  expect(frontmatter["disable-model-invocation"]).toBe(true);
  expect(frontmatter.triggers).toEqual([{ pattern: "/benchmark-checklist", type: "command", priority: 100 }]);
});

test("benchmark-checklist scopes the confirmed ideal result to full benchmark claims", () => {
  const ideal = skill.split("## Ideal result\n\n")[1]?.split("\n\n## ")[0];
  expect(ideal).toBe("A full benchmark claim that ships with its number, unit, run count, range and named limiter, every checklist question answered from a run rather than from reading code, and the verdict (faster, slower, no measurable difference, inconclusive) stated first. It is inconclusive when you claim a difference but cannot name the limiter.");
  expect(port).toContain("https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506");
});

test("every relative link in benchmark-checklist resolves", () => {
  for (const file of files(member)) {
    for (const [, target] of readFileSync(file, "utf8").matchAll(/\]\(([^)#:]+)(?:#[^)]*)?\)/g)) {
      expect(existsSync(resolve(file, "..", target!)), `${relative(member, file)} -> ${target}`).toBe(true);
    }
  }
});

function cursorOnly(text: string): boolean {
  return /~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\//i.test(text)
    || (/\bTask\b/.test(text) && /\b(?:subagent_type|readonly)\b/.test(text));
}

test("benchmark-checklist rejects Cursor-only surfaces in every member file", () => {
  for (const file of files(member)) {
    expect(cursorOnly(readFileSync(file, "utf8")), relative(member, file)).toBe(false);
  }
});

test.each([
  "~/.cursor/rules/example.mdc",
  ".cursor/skills/benchmark-checklist",
  "pstack-models.mdc",
  "poteto-mode",
  'Task({ subagent_type: "worker" })',
  'Task({ readonly: true })',
  "generalPurpose",
  "mcps/example/tool.json",
])("benchmark-checklist portability check detects %s", text => {
  expect(cursorOnly(text)).toBe(true);
});
