import { expect, test } from "bun:test";
import { YAML } from "bun";
import { mkdtempSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/automate-me");
const probe = resolve(import.meta.dir, "../docs/verification/node-49");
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

test("automate-me is command-only with a /automate-me trigger", () => {
  expect(frontmatter.name).toBe("automate-me");
  expect(frontmatter["disable-model-invocation"]).toBe(true);
  expect(frontmatter.triggers).toContainEqual({ pattern: "/automate-me", type: "command", priority: 100 });
  expect(frontmatter).not.toHaveProperty("route");
});

test("automate-me pins the upstream file and is listed in the root manifest", () => {
  expect(manifest.upstream).toEqual({
    repo: "cursor/plugins",
    path: "pstack/skills/automate-me/SKILL.md",
    commit: "b5e70a6cd5086d029e369b7c46c1852b396912a5",
  });
  expect(root.artifacts.map((entry: { path: string }) => entry.path)).toContain("skills/automate-me");
});

test("automate-me carries the confirmed ideal result, with the mode skill only on explicit request", () => {
  const ideal = /^## Ideal result\n\n([\s\S]*?)(?=\n## )/m.exec(skill)?.[1];
  const requested = /^## Result of a requested mode skill\n\n([\s\S]*?)(?=\n## )/m.exec(skill)?.[1];
  expect(ideal).not.toContain("-mode");
  expect(requested).toContain("One personal `-mode` skill that states the principal's working conventions, each backed by evidence from their own sessions or their own words, in plain prose, created or updated in place after the principal confirms it.");
  expect(ideal).toContain("A proposal that turns the principal's working conventions into automations on the four Soma home surfaces");
  expect(ideal).toContain("with nothing applied until the principal approves that row.");
  expect(ideal).toContain("the four Soma home surfaces, each row backed by evidence");
  expect(requested).toContain("When the principal explicitly asks for a personal mode skill");
  expect(skill).toContain("Propose a personal mode skill only when the principal explicitly asks for one.");
});

test("automate-me routes to the four Soma home surfaces and applies only approved rows", () => {
  for (const surface of ["`profile/communication.md`", "`policy/behavior.md`", "`skills/the-algorithm/references/principles.local.md`", "`soma memory write`"]) {
    expect(skill).toContain(surface);
  }
  expect(skill).toContain("It applies a proposal only after the principal approves that row. Invoking `/automate-me` is not approval.");
  expect(skill).toContain("Do not run it.");
  expect(skill).toContain("which is never one of the four surfaces");
  expect(skill).toContain("by its code with a verb: \"approve W1\". A bare \"yes\"");
  expect(skill).toContain("In a headless run, leave every row pending and stop before applying.");
  expect(skill).toContain("never against a projection");
});

test("automate-me mines one workspace and names each substrate's store", () => {
  expect(skill).toContain("Never glob across projects");
  for (const store of ["~/.claude/projects/<slug>/*.jsonl", "~/.codex/sessions/", "~/.pi/agent/sessions/"]) {
    expect(skill).toContain(store);
  }
  expect(skill).toContain("say that transcript mining is unsupported there");
});

test("automate-me keeps the two-slice bar, the short interview and the covered-rule check", () => {
  expect(skill).toContain("seen in two or more slices");
  expect(skill).toContain("`AskUserQuestion` on Claude Code");
  expect(skill).toContain("Ask a few questions, not twenty.");
  expect(skill).toContain("drop it as covered, and name the rule");
  expect(skill).toContain("execution miss, not a new rule");
});

test("automate-me names no Cursor-only surface and no upstream tooling", () => {
  const banned = /~\/\.cursor|\.cursor\/skills|pstack-models\.mdc|poteto-mode|subagent_type|\breadonly\b|\bTask\(|generalPurpose|mcps\/|unslop|create-skill|AskQuestion|allow_multiple/;
  for (const path of files(member)) expect(banned.test(readFileSync(path, "utf8")), path).toBe(false);
});

test("member and evidence files name no private Soma home path", () => {
  const privateMarker = /~\/\.soma\/(memory|profile|imports)\b/;
  for (const path of [...files(member), ...files(probe)]) {
    expect(privateMarker.test(readFileSync(path, "utf8")), path).toBe(false);
  }
});

test("the extractor keeps only principal-authored turns", () => {
  const store = mkdtempSync(join(tmpdir(), "automate-me-store-"));
  const out = mkdtempSync(join(tmpdir(), "automate-me-out-"));
  const rows = [
    { type: "user", uuid: "keep", timestamp: "2026-10-01T00:00:00Z", message: { content: "push and open the PR" } },
    { type: "user", uuid: "tool", timestamp: "2026-10-01T00:01:00Z", message: { content: [{ type: "tool_result", content: "ok" }] } },
    { type: "user", uuid: "mate", timestamp: "2026-10-01T00:02:00Z", message: { content: "<teammate-message>do x</teammate-message>" } },
    { type: "user", uuid: "meta", timestamp: "2026-10-01T00:03:00Z", isMeta: true, message: { content: "caveat" } },
    { type: "user", uuid: "shell", timestamp: "2026-10-01T00:04:00Z", message: { content: "<bash-input> ls</bash-input>" } },
    { type: "user", uuid: "slash", timestamp: "2026-10-01T00:04:30Z", message: { content: "<command-name>/clear</command-name>\n<command-message>clear</command-message>" } },
    { type: "user", uuid: "ranger", timestamp: "2026-10-01T00:04:40Z", message: { content: "Node #2 on the-metafactory/soma-pstack stopped and needs me (ranger's reason: blocked). Then tell me what the next step is." } },
    { type: "user", uuid: "summary", timestamp: "2026-10-01T00:05:00Z", message: { content: "This session is being continued from a previous conversation" } },
    { type: "assistant", uuid: "agent", timestamp: "2026-10-01T00:06:00Z", message: { content: "done" } },
  ];
  writeFileSync(join(store, "session.jsonl"), rows.map(row => JSON.stringify(row)).join("\n"));
  const run = Bun.spawnSync(["bun", join(probe, "extract.ts"), store, out], { stdout: "pipe", stderr: "pipe" });
  expect(run.exitCode).toBe(0);
  const kept = ["slice-1", "slice-2", "slice-3"]
    .flatMap(name => readFileSync(join(out, `${name}.jsonl`), "utf8").split("\n").filter(Boolean))
    .map(line => JSON.parse(line).uuid);
  expect(kept).toEqual(["keep"]);
});

test("the probe proposal routes only multi-slice signals and applies nothing", () => {
  const proposal = readFileSync(join(probe, "proposal.md"), "utf8");
  expect(proposal).toContain("Status: proposed, nothing applied.");
  const rows = proposal.split("\n").filter(line => /^\| W\d+ \|/.test(line)).map(line => line.split("|").map(cell => cell.trim()));
  expect(rows.length).toBeGreaterThan(0);
  for (const row of rows) {
    const [, code, , slices, , , surface] = row;
    if (surface !== "none") expect(slices!.split(",").length, code).toBeGreaterThanOrEqual(2);
  }
  const slices = JSON.parse(readFileSync(join(probe, "slices.json"), "utf8"));
  expect(slices).toHaveLength(3);
  for (const slice of slices) expect(Object.keys(slice).sort()).toEqual(["from", "pointers", "slice", "to", "turns"]);
});

function commandsUnder(heading: string, expectedCount: number): string[] {
  const section = skill.split(`#### ${heading}\n`)[1]?.split(/^#{1,4} /m)[0];
  const blocks = [...(section ?? "").matchAll(/```sh\n([\s\S]*?)\n```/g)];
  expect(blocks.length, heading).toBe(1);
  const commands = blocks[0]![1]!.split("\n");
  expect(commands.length, heading).toBe(expectedCount);
  return commands;
}

const [slugCommand, codexCommand] = commandsUnder("Store commands", 2) as [string, string];
const [claudeCheck, piCheck] = commandsUnder("Workspace checks", 2) as [string, string];
const [codexEligibility] = commandsUnder("Codex session eligibility", 1) as [string];

function check(command: string, rows: object[]): string {
  const file = join(mkdtempSync(join(tmpdir(), "automate-me-check-")), "session.jsonl");
  writeFileSync(file, rows.map(row => JSON.stringify(row)).join("\n"));
  const run = Bun.spawnSync(["bash", "-c", command], { env: { ...process.env, FILE: file }, stdout: "pipe", stderr: "pipe" });
  expect(run.exitCode).toBe(0);
  return run.stdout.toString().trim();
}

test("the workspace checks tell apart two workspaces that share a transcript directory", () => {
  const slug = (path: string) => Bun.spawnSync(["bash", "-c", slugCommand.replace('"$PWD"', `'${path}'`)], { stdout: "pipe" }).stdout.toString();
  expect(slug("/work/a-b")).toBe(slug("/work/a/b"));
  for (const cwd of ["/work/a-b", "/work/a/b"]) {
    expect(check(claudeCheck, [{ type: "summary" }, { type: "user", cwd }, { type: "user", cwd: "/elsewhere" }])).toBe(cwd);
    expect(check(piCheck, [{ type: "session", cwd }, { type: "message" }])).toBe(cwd);
  }
  expect(check(claudeCheck, [{ type: "summary" }])).toBe("");
  expect(check(piCheck, [{ type: "message", cwd: "/work/a-b" }])).toBe("");
  expect(skill).toContain("keep the file only when the check prints exactly `<cwd>`");
});

test("the workspace check covers the default stores only; a file the principal names is read as named", () => {
  const guards = skill.split("\n").filter(line => line.startsWith("- "));
  const defaultGuard = guards.find(line => line.includes("In the default transcript stores, a directory name does not prove the workspace"));
  expect(defaultGuard).toContain("Run the workspace check under Tools on each session file found there");
  const namedGuard = guards.find(line => line.includes("designates as the transcript store"));
  expect(namedGuard).toContain("is read as named, with no workspace check");
  expect(namedGuard).toContain("not the default stores");
  expect(namedGuard).toContain("Every other guard still applies.");
  expect(skill).toContain("A file from a default store whose check prints nothing or another path stays unread.");
  expect(skill).toContain("A file the principal names skips only the workspace comparison");

  const cwd = "/work/a-b";
  const sessionRows = [{ type: "user", content: "hello" }];
  const defaultStoreFile = [{ type: "summary" }, ...sessionRows, { type: "user", cwd: "/work/a/b" }];
  expect(check(claudeCheck, defaultStoreFile)).not.toBe(cwd);
  expect(check(claudeCheck, sessionRows)).toBe("");
});

test("the Claude Code slug command maps every non-alphanumeric character to -", () => {
  expect(slugCommand).toContain('"$PWD"');
  const run = Bun.spawnSync(["bash", "-c", slugCommand.replace('"$PWD"', "'/srv/work/a.b c - d'")], { stdout: "pipe" });
  expect(run.stdout.toString()).toBe("-srv-work-a-b-c---d");
  expect(skill).toContain("`/srv/work/a.b c - d` gives `-srv-work-a-b-c---d`");
});

test("the Codex filter prints only a top-level session's cwd", () => {
  const sessions = mkdtempSync(join(tmpdir(), "automate-me-codex-"));
  const meta = (payload: object) => JSON.stringify({ type: "session_meta", payload: { base_instructions: "SYSTEM PROMPT", runtime_workspace_roots: ["/elsewhere"], ...payload } });
  const cases: Record<string, string> = {
    cli: meta({ cwd: "/work/a", source: "cli", thread_source: "user" }),
    exec: meta({ cwd: "/work/b", source: "exec" }),
    guardian: meta({ cwd: "/work/a", source: { subagent: { other: "guardian" } }, thread_source: "guardian_review" }),
    review: meta({ cwd: "/work/a", source: { subagent: "review" }, thread_source: "subagent" }),
    threadOnly: meta({ cwd: "/work/a", source: "exec", thread_source: "subagent" }),
    notMeta: JSON.stringify({ type: "response_item", payload: { cwd: "/work/a" } }),
  };
  const printed = Object.fromEntries(Object.entries(cases).map(([name, firstLine]) => {
    const file = join(sessions, `${name}.jsonl`);
    writeFileSync(file, `${firstLine}\n{"type":"event_msg"}\n`);
    const run = Bun.spawnSync(["bash", "-c", codexCommand], { env: { ...process.env, FILE: file }, stdout: "pipe", stderr: "pipe" });
    expect(run.exitCode, name).toBe(0);
    return [name, run.stdout.toString().trim()];
  }));
  expect(printed).toEqual({ cli: "/work/a", exec: "/work/b", guardian: "", review: "", threadOnly: "", notMeta: "" });
});

test("named Codex files skip only workspace matching and still exclude subagent sessions", () => {
  expect(skill).toContain("For every Codex file, including a principal-named file, run this eligibility check before reading its turns");
  expect(skill).toContain("Skip the file if the check fails, even when the principal named it");
  const cases: [object, boolean][] = [
    [{ type: "session_meta", payload: { source: "cli", cwd: "/elsewhere" } }, true],
    [{ type: "session_meta", payload: { source: "exec" } }, true],
    [{ type: "session_meta", payload: { source: { subagent: { other: "guardian" } }, cwd: "/elsewhere" } }, false],
    [{ type: "session_meta", payload: { source: { subagent: "review" } } }, false],
    [{ type: "session_meta", payload: { source: "exec", thread_source: "subagent" } }, false],
    [{ type: "response_item", payload: { role: "user", content: "agent-written prompt" } }, false],
  ];
  for (const [row, eligible] of cases) {
    const file = join(mkdtempSync(join(tmpdir(), "automate-me-named-codex-")), "session.jsonl");
    writeFileSync(file, JSON.stringify(row) + '\n{"type":"event_msg"}\n');
    const run = Bun.spawnSync(["bash", "-c", codexEligibility], { env: { ...process.env, FILE: file }, stdout: "pipe", stderr: "pipe" });
    expect(run.exitCode === 0, JSON.stringify(row)).toBe(eligible);
    expect(run.stdout.toString()).toBe("");
  }
});
