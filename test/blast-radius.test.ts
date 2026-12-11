import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/blast-radius");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

function nonPortableContent(text: string): boolean {
  return /~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\//i.test(text)
    || (/\bTask\b/.test(text) && /\b(?:subagent_type|readonly)\b/.test(text));
}

test("blast-radius pins the re-port source and retains explicit invocation metadata", () => {
  const manifest: unknown = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));
  expect(manifest).toMatchObject({
    upstream: {
      repo: "cursor/plugins",
      path: "pstack/skills/blast-radius/SKILL.md",
      commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
    },
  });
  const frontmatter: unknown = YAML.parse(skill.split("---\n")[1] ?? "");
  expect(frontmatter).toMatchObject({
    name: "blast-radius",
    "disable-model-invocation": true,
    route: "Before merging or shipping a change whose effects can reach past its diff, or a small diff you do not trust.",
  });
  const policy: unknown = YAML.parse(readFileSync(join(member, "agents/openai.yaml"), "utf8"));
  expect(policy).toEqual({ policy: { allow_implicit_invocation: false } });
});

test("blast-radius states the ideal result confirmed in S18-pre", () => {
  const ideal = skill.split("## Ideal result\n\n")[1]?.split("\n\n")[0];
  expect(ideal).toBe("A list of what the change could break outside its diff, each risk with its chance and cost and a real `file:line`, the risks checked and cleared listed apart, and the one or two facts the change's safety rests on proven by running real code, with the level of proof each reached stated.");
  const port = readFileSync(join(member, "references/port.md"), "utf8");
  const resolutionTarget = port.match(/\[S18-pre resolution\]\(([^)]*)\)/)?.[1];
  expect(resolutionTarget, "references/port.md -> S18-pre resolution").toBe("https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506");
});

test("blast-radius member links resolve", () => {
  for (const file of files(member).filter(path => path.endsWith(".md"))) {
    for (const [, target] of readFileSync(file, "utf8").matchAll(/\]\(([^)#:]+)(?:#[^)]*)?\)/g)) {
      expect(existsSync(resolve(file, "..", target ?? "")), `${relative(member, file)} -> ${target}`).toBe(true);
    }
  }
});

test("blast-radius rejects Cursor-only surfaces in every member file", () => {
  for (const file of files(member)) {
    expect(nonPortableContent(readFileSync(file, "utf8")), relative(member, file)).toBe(false);
  }
});

test.each([
  "~/.cursor/rules/example.mdc",
  ".cursor/skills/blast-radius",
  "pstack-models.mdc",
  "poteto-mode",
  'Task({ subagent_type: "worker" })',
  'Task({ readonly: true })',
  "generalPurpose",
  "mcps/example/tool.json",
])("portability check detects %s", text => {
  expect(nonPortableContent(text)).toBe(true);
});
