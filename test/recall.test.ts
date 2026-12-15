import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/recall");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const manifest: unknown = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));
const frontmatter: unknown = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)?.[1] ?? "");

function files(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? files(path) : [path];
  });
}

test("recall retains Soma's routing and description", () => {
  expect(frontmatter).toMatchObject({
    name: "recall",
    description: expect.stringContaining("Algorithm runs, Soma memory, session transcripts"),
    triggers: expect.arrayContaining([{ pattern: "/recall", type: "command", priority: 100 }]),
  });
  expect(frontmatter).not.toHaveProperty("disable-model-invocation");
});

test("recall pins the upstream member at b5e70a6 and inventories its files", () => {
  expect(manifest).toMatchObject({
    upstream: {
      repo: "cursor/plugins",
      path: "pstack/skills/recall/SKILL.md",
      commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
    },
    capabilities: {
      network: expect.arrayContaining([
        expect.objectContaining({ host: "discord.com" }),
        expect.objectContaining({ host: "confluence.switch.ch" }),
      ]),
    },
  });
  const upstreamFiles = ["SKILL.md"];
  const present = files(member).map(file => relative(member, file));
  for (const file of upstreamFiles) expect(present, file).toContain(file);
  const port = readFileSync(join(member, "references/port.md"), "utf8");
  expect(port).toContain("https://github.com/the-metafactory/soma/issues/1245#issuecomment-7599849506");
  expect(skill.trimEnd().split("\n").pop()).toStartWith("Source: ported from pstack");
});

test("recall carries the principal's confirmed ideal result verbatim", () => {
  const ideal = /^## Ideal result\n\n([^\n]+)/m.exec(skill)?.[1];
  expect(ideal).toBe("A tight current-state brief on the topic: where the work stands, what was tried and did not hold, what is still reported, and the next step, drawn from the principal's own session history, live state and the shared record (source control, tracker, docs), each claim with its source.");
});

test("recall owns source investigators and keeps Soma's source coverage and evidence boundaries", () => {
  for (const source of ["soma algorithm list", "soma memory search", "gh issue list", "git log", "soma graph frontier", "discord read", "confluence search"]) {
    expect(skill, source).toContain(source);
  }
  expect(skill).toContain("One investigator per available shared-record source");
  expect(skill).toContain("parallel with own-record mining");
  expect(skill).toContain("full transcript");
  expect(skill).toContain("Never read another project's transcripts unless asked");
  expect(skill).toContain("Recall writes nothing");
  expect(skill).toContain("`git fetch` is the sole exception");
});

test("recall reports a review of unknown status as unknown, never as not started", () => {
  const threads = /^- \*\*Threads\.\*\* (.+)$/m.exec(skill)?.[1] ?? "";
  expect(threads).toContain("`[status unknown]`");
  expect(threads).toContain("takes `[status unknown]` and names the missing record");
  expect(threads).toContain("`[planned, not started]` needs evidence that no work began");
  expect(threads).toContain("an absent result or tally is not that evidence");
});

test("recall accounts for swept, absent and unavailable sources", () => {
  const sources = /^- \*\*Sources\.\*\* (.+)$/m.exec(skill)?.[1] ?? "";
  expect(sources).toContain("One line per source");
  for (const source of ["own record", "git and `gh`", "work graph", "chat", "long-form docs", "error tracking"]) {
    expect(sources, source).toContain(source);
  }
  for (const status of ["`swept`", "`not reached`", "command and error", "no source in this pack", "no named target"]) {
    expect(sources, status).toContain(status);
  }
});

for (const file of files(member)) {
  const name = relative(member, file);
  test(`recall rejects Cursor-only surfaces in ${name}`, () => {
    const text = readFileSync(file, "utf8");
    expect(/~\/\.cursor\b|\.cursor\/skills\b|pstack-models\.mdc\b|poteto-mode\b|\bgeneralPurpose\b|\bmcps\//i.test(text), name).toBe(false);
    expect(/\bTask\b/.test(text) && /\b(?:subagent_type|readonly)\b/.test(text), name).toBe(false);
  });
  if (file.endsWith(".md")) {
    test(`recall relative links resolve in ${name}`, () => {
      for (const [, target] of readFileSync(file, "utf8").matchAll(/\]\((\.[^)#]+)(?:#[^)]*)?\)/g)) {
        expect(existsSync(resolve(dirname(file), target ?? "")), `${name} -> ${target}`).toBe(true);
      }
    });
  }
}
