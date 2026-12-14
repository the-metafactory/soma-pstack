import { expect, test } from "bun:test";
import { YAML } from "bun";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/sharpen");
const probe = resolve(import.meta.dir, "../docs/verification/node-15");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)![1]!);
const manifest = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

test("sharpen is model-invocable and has triggers", () => {
  expect(frontmatter.name).toBe("sharpen");
  expect(frontmatter.triggers.length).toBeGreaterThan(0);
  expect(frontmatter).not.toHaveProperty("disable-model-invocation");
});

test("sharpen pins the upstream commit", () => {
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/sharpen/",
    commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
  });
});

test("sharpen asks for the professional's additions, raw material, methods and an outside check", () => {
  expect(skill).toContain("1. Say what a top professional in this field would do here that I'm not asking for.");
  expect(skill).toContain("2. Name the rawest material they would start from instead of what has already been digested for me.");
  expect(skill).toContain("3. Name the specific methods and tools they would use.");
  expect(skill).toContain("4. Say what, other than you or me, would show the result is right.");
});

test("sharpen prototypes what an experiment can settle and leaves preferences open", () => {
  expect(skill).toContain("prototype any choice an experiment can settle and recommend an option based on what it observed.");
  expect(skill).toContain("Leave product or preference choices that no experiment can settle for me to make.");
  expect(skill).toContain("stays unmade");
});

test("sharpen carries the confirmed ideal result", () => {
  const ideal = /^## Ideal result\n\n([\s\S]*?)(?=\n## |(?![\s\S]))/m.exec(skill)?.[1]?.trim();
  expect(ideal).toBe("A rewritten prompt that asks for a deeper version of the task, not a bigger one: what a top professional would do, the rawest material, the specific methods and tools, and an outside check that shows the result is right. It asks to prototype choices an experiment can settle and leaves preference choices to the principal.");
});

test("sharpen ships SKILL.md and the port note", () => {
  const present = files(member).map(file => relative(member, file));
  expect(present).toContain("SKILL.md");
  expect(present).toContain("references/port.md");
});

test("the probe output has the four parts and the rewrite", () => {
  const output = readFileSync(join(probe, "sharpened.md"), "utf8");
  const headings = [...output.matchAll(/^## (.+)$/gm)].map(match => match[1]!);
  expect(headings.length).toBe(5);
  expect(headings.slice(0, 4).map(heading => heading[0])).toEqual(["1", "2", "3", "4"]);
  expect(headings[4]).toBe("Rewritten prompt");
});

test("the probe rewrite keeps every choice the brief stated and answers none it left open", () => {
  const brief = readFileSync(join(probe, "scratch-brief.md"), "utf8");
  const rewrite = readFileSync(join(probe, "sharpened.md"), "utf8").split("## Rewritten prompt")[1]!;
  expect(rewrite).toContain(brief.trim());
  const stated = ["Bun script", "dedupe.ts", "~/Pictures", "SHA-256", "as JSON", "Don't delete or move anything", "under 100 lines"];
  for (const choice of stated) expect(rewrite, choice).toContain(choice);
  const overrides = [/group by size/i, /avoid hashing/i, /only (?:the )?files that share a size/i];
  const [instructions = "", questions = ""] = rewrite.split("Open questions for me");
  for (const override of overrides) expect(instructions, String(override)).not.toMatch(override);
  expect(questions).toMatch(/hash every file[^\n]*\?/i);
  expect(rewrite).toContain("Open questions for me");
  expect(rewrite).toMatch(/near-duplicates[^\n]*\?/);
});

test("sharpen names no Cursor-only surface", () => {
  for (const file of files(member)) {
    const name = relative(member, file);
    const text = readFileSync(file, "utf8");
    expect(/~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\//i.test(text), name).toBe(false);
    expect(/\bsubagent_type\b|\bTask\(/.test(text), name).toBe(false);
    expect(/\bTask\b/.test(text) && /\breadonly\b/.test(text), name).toBe(false);
  }
});
