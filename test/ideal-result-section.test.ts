import { expect, test } from "bun:test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const skills = resolve(import.meta.dir, "../skills");
const MAX_WORDS = 80;

function idealResult(text: string): string | undefined {
  const start = text.indexOf("\n## Ideal result\n");
  if (start < 0) return undefined;
  const body = text.slice(start + "\n## Ideal result\n".length);
  const end = body.search(/^## /m);
  return (end < 0 ? body : body.slice(0, end)).trim();
}

const members = readdirSync(skills).filter(name => existsSync(join(skills, name, "SKILL.md")));

test("the skills directory has members to check", () => {
  expect(members.length).toBeGreaterThan(10);
});

for (const name of members) {
  const section = idealResult(readFileSync(join(skills, name, "SKILL.md"), "utf8"));
  if (section === undefined) continue;
  test(`${name}: the Ideal result section holds only the outcome paragraphs`, () => {
    expect(section, "subheading").not.toMatch(/^#{1,6} /m);
    expect(section, "list or table").not.toMatch(/^\s*(?:[-*+] |\d+[.)] |\|)/m);
    expect(section, "code block").not.toContain("```");
    const words = section.split(/\s+/).length;
    expect(words, `${words} words`).toBeLessThanOrEqual(MAX_WORDS);
  });
}
