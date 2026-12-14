import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

const root = realpathSync(resolve(import.meta.dir, ".."));
const member = join(root, "skills/reflect");
const notice = join(root, "NOTICE.md");

// Symlinks are refused before anything in the member is read, so no read can leave the repository.
function files(directory: string): string[] {
  if (realpathSync(directory) !== directory) throw new Error(`symlink in reflect member: ${directory}`);
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    if (entry.isSymbolicLink()) throw new Error(`symlink in reflect member: ${path}`);
    return entry.isDirectory() ? files(path) : [path];
  });
}

const memberFiles = files(member);
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter: unknown = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)?.[1] ?? "");
const manifest: unknown = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));

test("reflect preserves explicit-only invocation", () => {
  const config: unknown = YAML.parse(readFileSync(join(member, "agents/openai.yaml"), "utf8"));
  expect(config).toMatchObject({ policy: { allow_implicit_invocation: false } });
  expect(frontmatter).toMatchObject({
    name: "reflect",
    description: expect.stringContaining("Only when the principal explicitly requests reflection or invokes /reflect; never auto-invoke."),
  });
  expect(frontmatter).not.toHaveProperty("disable-model-invocation");
});

test("reflect pins upstream b5e70a6 and accounts for the upstream inventory", () => {
  expect(manifest).toMatchObject({
    upstream: {
      repo: "cursor/plugins",
      path: "pstack/skills/reflect/",
      commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
    },
  });
  const upstreamFiles = ["SKILL.md"];
  const present = memberFiles.map(file => relative(member, file));
  for (const file of upstreamFiles) expect(present, file).toContain(file);
  const port = readFileSync(join(member, "references/port.md"), "utf8");
  expect(port).toContain("https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506");
});

test("reflect carries the principal's confirmed ideal result", () => {
  const ideal = /^## Ideal result\n\n([\s\S]*?)(?=\n## |(?![\s\S]))/m.exec(skill)?.[1]?.trim();
  expect(ideal).toBe("Durable learnings from the session, each routed to a concrete edit on a skill the session used, presented as Accepted (problem, proposal, skill), Rejected (reason) and Backlog (what a check could enforce instead of prose). No skill is edited before the principal approves.");
});

for (const file of memberFiles) {
  const name = relative(member, file);
  test(`reflect rejects Cursor-only surfaces in ${name}`, () => {
    const text = readFileSync(file, "utf8");
    expect(/~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\//i.test(text), name).toBe(false);
    expect(/\bTask\b/.test(text) && /\b(?:subagent_type|readonly)\b/.test(text), name).toBe(false);
  });
  if (file.endsWith(".md")) {
    test(`reflect local links stay in the member or point at NOTICE.md in ${name}`, () => {
      const text = readFileSync(file, "utf8");
      for (const [, target] of text.matchAll(/\[[^\]]+\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
        if (target === undefined || /^[a-z]+:/i.test(target)) continue;
        const destination = resolve(dirname(file), target);
        expect(existsSync(destination), `${name} -> ${target}`).toBe(true);
        const real = realpathSync(destination);
        expect(real === notice || real.startsWith(member + sep), `${name} -> ${target}`).toBe(true);
      }
    });
  }
}
