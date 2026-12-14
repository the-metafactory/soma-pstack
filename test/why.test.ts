import { expect, test } from "bun:test";
import { YAML } from "bun";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/why");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)![1]!);
const manifest = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test("why is model-invocable and shaped for Soma", () => {
  expect(frontmatter.name).toBe("why");
  expect(frontmatter.description.length).toBeGreaterThan(0);
  expect(frontmatter.route.length).toBeGreaterThan(0);
  expect(frontmatter.triggers.length).toBeGreaterThan(0);
  expect(frontmatter).not.toHaveProperty("disable-model-invocation");
});

test("why binds TraceIntent and pins the upstream commit", () => {
  expect(manifest.algorithmCapability.satisfies).toEqual(["TraceIntent"]);
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/why/",
    commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
  });
  const somaSkill = JSON.parse(readFileSync(join(member, "soma-skill.json"), "utf8"));
  expect(somaSkill.schema).toBe("soma.skill.v1");
  expect(somaSkill.name).toBe("why");
  expect(somaSkill.algorithmCapability.satisfies).toEqual(manifest.algorithmCapability.satisfies);
});

test("why carries the confirmed ideal result", () => {
  const ideal = /^## Ideal result\n\n([\s\S]*?)(?=\n## |(?![\s\S]))/m.exec(skill)?.[1]?.trim();
  expect(ideal).toBe("A cited read on why the code is the way it is, taken from the record (commits, PR discussions, issues, docs) rather than from the code: the authors' own words cited, inferences marked as inferences, and what the record does not answer named.");
});

test("why keeps secrets out of quoted records", () => {
  const guards = /^## Guards\n\n([\s\S]*?)(?=\n## )/m.exec(skill)?.[1];
  expect(guards).toMatch(/redact secrets and tokens/i);
});

test("why carries no substrate-specific surfaces outside the upstream provenance", () => {
  const banned = /cursor|Task\(|subagent_type|generalPurpose|readonly|pstack-models\.mdc|poteto-mode|mcps\//i;
  for (const file of files(member)) {
    const text = readFileSync(file, "utf8")
      .replace(/^  repo: cursor\/plugins$/gm, "")
      .replace(/^Source: `cursor\/plugins`,/gm, "Source:");
    expect(banned.test(text), file).toBe(false);
  }
});
