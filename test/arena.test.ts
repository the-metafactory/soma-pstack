import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/arena");
const probe = resolve(import.meta.dir, "../docs/verification/node-45");
const skill = readFileSync(join(member, "SKILL.md"), "utf8");
const frontmatter = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(skill)![1]!);
const manifest = YAML.parse(readFileSync(join(member, "arc-manifest.yaml"), "utf8"));
const root = YAML.parse(readFileSync(resolve(import.meta.dir, "../arc-manifest.yaml"), "utf8"));

function files(directory: string): string[] {
  return readdirSync(directory).flatMap(name => {
    const path = join(directory, name);
    return statSync(path).isDirectory() ? files(path) : [path];
  });
}

function phase(letter: string): string {
  return skill.split(`\n### Phase ${letter}:`)[1]!.split(/\n##+ /)[0]!;
}

function section(title: string): string {
  return skill.split(`\n## ${title}\n`)[1]!.split("\n## ")[0]!;
}

test("arena runs only when asked, with a /arena trigger", () => {
  expect(frontmatter.name).toBe("arena");
  expect(frontmatter["disable-model-invocation"]).toBe(true);
  expect(frontmatter.triggers).toContainEqual({ pattern: "/arena", type: "command", priority: 100 });
});

test("arena pins the upstream file and is listed in the root manifest", () => {
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/arena/SKILL.md",
    commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
  });
  expect(root.artifacts.map((entry: { path: string }) => entry.path)).toContain("skills/arena");
});

test("arena carries the confirmed ideal result", () => {
  expect(section("Ideal result").trim()).toBe(
    "Several independent candidates produce the same artifact from one prompt; a judge from another model vendor scores them against a rubric fixed before fan-out; the delivered artifact is the picked base with the strongest parts of the others grafted in, verified after the graft.",
  );
});

test("arena keeps model names inside the model-qualified route notes", () => {
  const outside = skill.replace(section("Route notes (model: opus, fable)"), "").replace("## Route notes (model: opus, fable)", "");
  expect(outside).not.toMatch(/\b(opus|sonnet|haiku|fable)\b/i);
});

test("arena keeps upstream's phase letters and names, which other skills cite", () => {
  const headings = [...skill.matchAll(/^### Phase ([A-Z]): (.+)$/gm)].map(match => `${match[1]} ${match[2]}`);
  expect(headings).toEqual(["A Frame", "B Fan out", "C Cross-judge", "D Pick a base", "E Graft", "F Verify"]);
  for (const step of [1, 2, 3, 4]) expect(phase("A")).toContain(`\n${step}. `);
});

test("arena's default roster spans two families with a codex seat, and the principal can replace it", () => {
  const runners = phase("A").split("\n3. ")[1]!.split("\n4. ")[0]!;
  expect(runners).toMatch(/roster the principal names/i);
  expect(runners).toMatch(/three candidates in parallel, spanning two model families/);
  expect(runners).toMatch(/at least two runners/);
  const roster = section("Route notes (model: opus, fable)");
  expect(roster.match(/`(opus|fable|codex exec)`/g)?.slice(0, 3)).toEqual(["`opus`", "`fable`", "`codex exec`"]);
  expect(roster).toMatch(/codex` is missing or fails to start, run without it and say the roster lost its second family/);
});

test("the binding rules sit under Guards, so they hold on any route", () => {
  const guards = section("Guards");
  expect(guards).toMatch(/never write a candidate yourself/i);
  expect(guards).toMatch(/stop and say the arena cannot run here/);
  expect(guards).toContain("[scripts/codex-sandbox.ts](scripts/codex-sandbox.ts)");
  expect(guards).toMatch(/Never pass its prompt inline/);
  expect(guards).toMatch(/judge is never from the parent's vendor/);
  expect(guards).toMatch(/never label a judge from the parent's vendor as cross-family/i);
  expect(guards).toMatch(/skip the judge/);
  expect(guards).toMatch(/already authenticated CLI/);
  expect(guards).toMatch(/Leave the candidate worktrees and branches in place/);
});

// What the profile allows and the header check are tested on the script itself, in test/codex-sandbox.test.ts.
test("the codex runner starts through the sandbox script, writable only in its directory and blind to the rubric", () => {
  const fanOut = phase("B");
  const command = /```sh\n([\s\S]*?)```/.exec(fanOut)![1]!.replace(/\\\n\s*/g, " ");
  expect(existsSync(join(member, "scripts", "codex-sandbox.ts"))).toBe(true);
  expect(command).toContain("bun <arena-skill-dir>/scripts/codex-sandbox.ts exec --sandbox workspace-write --profile arena");
  expect(command).toContain("--deny /tmp/arena-<slug>/rubric.md");
  expect(command).toContain("-C /tmp/arena-<slug>/candidate-<n>");
  expect(command).toContain("--prompt /tmp/arena-<slug>-codex/prompt-<n>.md");
  expect(command).toContain("-o /tmp/arena-<slug>-codex/report-<n>.md");
  expect(command).toContain("--session /tmp/arena-<slug>-codex/session-<n>.txt");
  expect(command).not.toMatch(/network|danger|--full-auto|--read/);
  expect(fanOut).toMatch(/`approval: never` and `sandbox: workspace-write \[workdir\]`/);
  expect(phase("A")).toMatch(/never a linked worktree/);
});

test("worktree candidates hand back a commit and the judge reads one labeled tree", () => {
  expect(phase("A")).toContain('isolation: "worktree"');
  const fanOut = phase("B");
  expect(fanOut).toMatch(/worktree path, branch and commit/);
  expect(fanOut).toMatch(/git archive <sha>/);
  expect(fanOut).toContain("/tmp/arena-<slug>/candidate-<n>/");
  expect(phase("C")).toMatch(/codex-sandbox\.ts exec --sandbox read-only -C \/tmp\/arena-<slug> /);
});

test("arena's codex judge is confined, blind to model identity and limited to declared hosts", () => {
  const judge = phase("C");
  expect(judge).toMatch(/from a vendor other than the parent's/);
  const command = /`(bun <arena-skill-dir>\/scripts\/codex-sandbox\.ts exec --sandbox read-only[^`]*)`/.exec(judge)![1]!;
  expect(command).toContain("-C /tmp/arena-<slug> ");
  expect(command).toContain("-o /tmp/arena-<slug>-codex/judge-verdict.md");
  expect(command).toContain("--prompt /tmp/arena-<slug>-codex/judge-prompt.md");
  expect(command).toContain("--session /tmp/arena-<slug>-codex/judge-session.txt");
  expect(judge).toMatch(/`approval: never` and `sandbox: read-only`/);
  expect(judge).toMatch(/judge may share a family with one candidate/);
  expect(judge).toMatch(/Do not look for a third family/);
  expect(judge).toMatch(/only by label, never by model/);
  expect(judge).toMatch(/Phase D scoring is the check/);
  expect(section("Outputs")).toContain("the candidate the judge shared a family with");
  const hosts: string[] = manifest.capabilities.network.map((entry: { host: string }) => entry.host).sort();
  expect(hosts).toEqual(["api.anthropic.com", "api.openai.com"]);
  for (const host of hosts) expect(section("Guards")).toContain(`\`${host}\``);
});

const citations = [...skill.matchAll(/`(the-algorithm\/references\/principles\/[^`]+)`/g)].map(match => match[1]!);

test("arena anchors every principle citation to Soma's the-algorithm skill", () => {
  expect(citations.length).toBe(4);
  expect(skill).not.toMatch(/`references\/principles\//);
  expect(skill).not.toMatch(/\*\*prove-it-works\*\*/);
});

// The principles live in Soma, so this runs only where a Soma home is installed,
// and skips otherwise, as test/playbooks.test.ts does.
const somaSkills = process.env.SOMA_SKILLS_DIR ?? join(homedir(), ".soma", "skills");
const somaPrinciples = join(somaSkills, "the-algorithm", "references", "principles");
test.skipIf(process.env.SOMA_SKILLS_DIR === undefined && !existsSync(somaPrinciples))(
  "every principle arena cites exists in the installed Soma",
  () => {
    expect(citations.filter(path => !existsSync(join(somaSkills, path)))).toEqual([]);
  },
);

test("the probe synthesis note names the base, the judge, each graft, rejections and verification", () => {
  const note = readFileSync(join(probe, "synthesis.md"), "utf8");
  for (const section of ["Base", "Cross-judge", "Grafts", "Rejected", "Convergence and dropouts", "Verification"]) {
    expect(note, section).toContain(`## ${section}\n`);
  }
  const judge = note.split("## Cross-judge\n")[1]!.split("\n## ")[0]!;
  expect(judge).toMatch(/judged by \S+/);
  expect(judge).not.toMatch(/judged by (?:claude|opus|sonnet|fable|haiku)/i);
  const candidates = readdirSync(probe).filter(name => /^candidate-\d+$/.test(name));
  expect(candidates.length).toBeGreaterThanOrEqual(2);
});

test("the committed probe evidence names no host path", () => {
  expect(files(probe).filter(path => readFileSync(path, "utf8").includes("/Users/"))).toEqual([]);
});

test("the default-roster probe ran the judge confined, prompt on stdin", () => {
  const header = readFileSync(join(probe, "d1-run", "judge-confined-session.txt"), "utf8");
  expect(header).toContain("approval: never");
  expect(header).toContain("sandbox: read-only");
});

test("the default-roster probe ran a codex seat and records the judge's shared family", () => {
  const run = join(probe, "d1-run");
  const header = readFileSync(join(run, "codex-runner-session.txt"), "utf8");
  expect(header).toContain("approval: never");
  expect(header).toContain("sandbox: workspace-write [workdir]");
  expect(header).not.toMatch(/network/i);
  const note = readFileSync(join(run, "synthesis.md"), "utf8");
  expect(note).toMatch(/codex exec` runner/);
  expect(note).toMatch(/judge shared a family with candidate-\d/);
  expect(readdirSync(run).filter(name => /^candidate-\d+$/.test(name)).length).toBe(3);
});

// Reads upstream's own file list, so it runs only where a cursor/plugins clone is named.
const upstreamRepo = process.env.PSTACK_UPSTREAM_REPO;
test.skipIf(upstreamRepo === undefined)("every upstream arena file is present or listed in references/port.md", () => {
  const prefix = "pstack/skills/arena/";
  const tree = Bun.spawnSync(["git", "-C", upstreamRepo!, "ls-tree", "-r", "--name-only", manifest.upstream.commit, "--", prefix]);
  expect(tree.exitCode, tree.stderr.toString()).toBe(0);
  const upstream = tree.stdout.toString().split("\n").filter(Boolean).map(path => path.slice(prefix.length));
  expect(upstream).toContain("SKILL.md");
  const port = readFileSync(join(member, "references", "port.md"), "utf8");
  expect(upstream.filter(file => !existsSync(join(member, file)) && !port.includes(`\`${file}\``))).toEqual([]);
});

test("arena names no Cursor-only surface outside the upstream pin and source note", () => {
  const banned = /cursor|\bTask tool\b|\bTask\(|subagent_type|\breadonly\s*[:=]|generalPurpose|pstack-models\.mdc|poteto-mode|grok-|composer-|gemini-|mcps\//i;
  for (const file of files(member)) {
    const text = readFileSync(file, "utf8")
      .replace(/^  repo: cursor\/plugins$/gm, "")
      .replace(/^Source: `cursor\/plugins`,/gm, "Source:");
    expect(banned.test(text), file).toBe(false);
    // `readonly` is also a TypeScript keyword, so the bare word is banned in prose only.
    if (file.endsWith(".md")) expect(/\breadonly\b/i.test(text), file).toBe(false);
  }
});

test("arena ends with a one-line source note naming the file and commit", () => {
  expect(skill.trimEnd().split("\n").pop()).toStartWith(
    "Source: ported from pstack `pstack/skills/arena/SKILL.md` at commit b5e70a6cd5086d029e369b7c46c1852b396912a5",
  );
});
