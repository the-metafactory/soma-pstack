import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/no-prose");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)![1]!);
const manifest = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));

test("no-prose is command-only, as upstream has it", () => {
  expect(frontmatter["disable-model-invocation"]).toBe(true);
  expect(frontmatter.triggers).toEqual([{ pattern: "/no-prose", type: "command", priority: 100 }]);
  expect(frontmatter).not.toHaveProperty("route");
});

test("no-prose pins upstream aa9d1df", () => {
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/no-prose/SKILL.md",
    commit: "aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb",
  });
  expect(manifest.capabilities.network).toEqual([]);
  expect(manifest.capabilities.secrets).toEqual([]);
});

test("every relative link resolves, and the principle is named by its path under the Soma skills directory", () => {
  const links = [...skill.matchAll(/\]\((\.[^)]+)\)/g)].map(match => match[1]!);
  expect(links).toContain("../playbooks/references/eval.md");
  expect(links.filter(link => !existsSync(resolve(member, link)))).toEqual([]);
  expect(skill).toContain("`the-algorithm/references/principles/encode-lessons-in-structure.md`");
});

test("Soma's guards hold: source not installed copies, policy as proposal, retirement on the principal's yes", () => {
  expect(skill).toMatch(/never an installed or projected copy/);
  expect(skill).toMatch(/behavior policy and purpose text[^\n]*proposal for the principal/);
  expect(skill).toMatch(/Deleting a whole skill, card or doc is a retirement[^\n]*wait for the principal's yes/);
  expect(skill).toMatch(/Keep operational, risk and policy guardrails until real enforcing code exists/);
});

test("the ablation preregisters its prune rule and keeps the three conditions", () => {
  expect(skill).toMatch(/Preregister the prune rule before running any arm/);
  for (const condition of ["Condition A", "Condition B", "Condition C"]) expect(skill).toContain(condition);
});
