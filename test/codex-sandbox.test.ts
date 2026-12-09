import { afterAll, expect, test } from "bun:test";
import { chmodSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

const skills = resolve(import.meta.dir, "../skills");

const script = resolve(import.meta.dir, "../skills/arena/scripts/codex-sandbox.ts");
const roots: string[] = [];
afterAll(() => roots.splice(0).forEach(root => rmSync(root, { recursive: true, force: true })));

const header = (sandbox: string, approval = "never", workdir = "/w") =>
  ["OpenAI Codex v0.175.0", "--------", `workdir: ${workdir}`, "model: m", `approval: ${approval}`, `sandbox: ${sandbox}`, "session id: 1", "--------", ""].join("\n");

// A stub codex: it records its arguments and stdin, prints the header it is
// given, then the body, and exits with STUB_EXIT. STUB_SLEEP keeps it running
// after the header, as a real seat would.
function fixture() {
  const root = realpathSync(mkdtempSync(join(tmpdir(), "codex-sandbox-")));
  roots.push(root);
  const bin = join(root, "bin");
  const work = join(root, "work");
  mkdirSync(bin);
  mkdirSync(work);
  writeFileSync(join(bin, "codex"), [
    "#!/bin/sh",
    'for arg in "$@"; do printf "%s\\n" "$arg"; done > "$STUB_DIR/args"',
    'cat > "$STUB_DIR/stdin"',
    'cat "$STUB_DIR/header"',
    'if [ -n "$STUB_SLEEP" ]; then sleep "$STUB_SLEEP"; fi',
    'echo "the seat body"',
    'echo finished > "$STUB_DIR/finished"',
    'exit "${STUB_EXIT:-0}"',
    "",
  ].join("\n"));
  chmodSync(join(bin, "codex"), 0o755);
  writeFileSync(join(root, "prompt.md"), "a prompt with `backticks` and $HOME\n");
  return { root, bin, work };
}

function run(f: ReturnType<typeof fixture>, args: string[], stub: { header?: string; exit?: number; sleep?: string; path?: string } = {}) {
  if (stub.header !== undefined) writeFileSync(join(f.root, "header"), stub.header);
  const result = Bun.spawnSync([process.execPath, script, ...args], {
    env: {
      PATH: stub.path ?? `${f.bin}:${dirname(process.execPath)}:/usr/bin:/bin`,
      HOME: "/home/someone",
      STUB_DIR: f.root,
      STUB_EXIT: String(stub.exit ?? 0),
      STUB_SLEEP: stub.sleep ?? "",
    },
    stdout: "pipe",
    stderr: "pipe",
  });
  return { code: result.exitCode, stderr: result.stderr.toString() };
}

const execArgs = (f: ReturnType<typeof fixture>, mode: string, ...extra: string[]) => [
  "exec", "--sandbox", mode, "-C", f.work, "--prompt", join(f.root, "prompt.md"),
  "-o", join(f.root, "report.md"), "--session", join(f.root, "session.txt"), ...extra,
];
const args = (f: ReturnType<typeof fixture>) => readFileSync(join(f.root, "args"), "utf8").trimEnd().split("\n");

test("a writing seat runs under a profile that hides $HOME, closes stdin on the prompt file and passes the header check", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "workspace-write", "--profile", "arena", "--deny", "/tmp/arena-x/rubric.md"), { header: header("workspace-write [workdir]") });
  expect(result.code).toBe(0);
  expect(result.stderr).toContain("header ok (approval: never; sandbox: workspace-write [workdir])");
  expect(args(f)).toEqual([
    "exec", "--skip-git-repo-check",
    "-c", 'permissions.arena.filesystem={":root"="read", "/home/someone"="none", "/home/someone/.gitconfig"="read", "/home/someone/.bun"="read", "/tmp/arena-x/rubric.md"="none", ":project_roots"="write"}',
    "-c", 'default_permissions="arena"',
    "-c", 'approval_policy="never"',
    "-C", f.work, "-o", join(f.root, "report.md"), "-",
  ]);
  expect(readFileSync(join(f.root, "stdin"), "utf8")).toBe("a prompt with `backticks` and $HOME\n");
  expect(readFileSync(join(f.root, "session.txt"), "utf8")).toContain("the seat body");
});

test("a read-only reviewer profile writes nothing and reads only what it names under $HOME", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only", "--profile", "review", "--read", "/home/someone/work", "-m", "gpt-x"), { header: header("read-only") });
  expect(result.code).toBe(0);
  const argv = args(f);
  expect(argv).toContain('permissions.review.filesystem={":root"="read", "/home/someone"="none", "/home/someone/work"="read"}');
  expect(argv.join(" ")).toContain("-m gpt-x -C");
  expect(argv.join(" ")).not.toContain("write");
});

test("without a profile a judge runs codex's plain read-only sandbox", () => {
  const f = fixture();
  expect(run(f, execArgs(f, "read-only"), { header: header("read-only") }).code).toBe(0);
  expect(args(f).slice(0, 4)).toEqual(["exec", "--skip-git-repo-check", "--sandbox", "read-only"]);
  expect(run(f, execArgs(f, "workspace-write"), { header: header("workspace-write [workdir]") }).code).toBe(2);
});

for (const [name, printed, mode] of [
  ["a network note", "workspace-write [workdir] (network access enabled)", "workspace-write"],
  ["an extra writable root", "workspace-write [workdir, /tmp]", "workspace-write"],
  ["a writable sandbox for a read-only seat", "workspace-write [workdir]", "read-only"],
] as const) {
  test(`a header with ${name} stops codex and exits non-zero`, () => {
    const f = fixture();
    const result = run(f, execArgs(f, mode, "--profile", "seat"), { header: header(printed), sleep: "5" });
    expect(result.code).toBe(3);
    expect(result.stderr).toContain("codex was stopped");
    expect(() => readFileSync(join(f.root, "finished"))).toThrow();
  });
}

test("an approval other than never fails the header check", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only"), { header: header("read-only", "on-request") });
  expect(result.code).toBe(3);
  expect(result.stderr).toContain('approval is "on-request", not "never"');
});

test("a run that prints no header exits non-zero even when codex exits 0", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only"), { header: "Error: not logged in\n" });
  expect(result.code).toBe(4);
  expect(result.stderr).toContain("no session header");
});

test("a workdir path that contains the word network passes the header check", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only"), { header: header("read-only", "never", "/tmp/network-lab") });
  expect(result.code).toBe(0);
});

test("a closed header without approval and sandbox lines stops codex and exits 4", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only"), { header: "--------\nworkdir: /w\n--------\n", sleep: "5" });
  expect(result.code).toBe(4);
  expect(() => readFileSync(join(f.root, "finished"))).toThrow();
});

test("the session file keeps everything codex printed after the header", () => {
  const f = fixture();
  expect(run(f, execArgs(f, "read-only"), { header: header("read-only") }).code).toBe(0);
  const session = readFileSync(join(f.root, "session.txt"), "utf8");
  expect(session.startsWith(header("read-only"))).toBe(true);
  expect(session).toContain("the seat body\n");
});

test("text before the header, such as the stdin notice, does not hide it", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only"), { header: `Reading additional input from stdin...\n${header("read-only")}` });
  expect(result.code).toBe(0);
});

test("after a good header the script exits with codex's own status", () => {
  const f = fixture();
  expect(run(f, execArgs(f, "read-only"), { header: header("read-only"), exit: 7 }).code).toBe(7);
});

test("codex missing from PATH fails with that message", () => {
  const f = fixture();
  const result = run(f, execArgs(f, "read-only"), { path: dirname(process.execPath) });
  expect(result.code).toBe(127);
  expect(result.stderr).toContain("codex is not on PATH");
});

test("sandbox reruns a command under the same profile with stdin closed", () => {
  const f = fixture();
  writeFileSync(join(f.root, "header"), "");
  const result = run(f, ["sandbox", "--sandbox", "workspace-write", "--profile", "interrogate", "--deny", "/scope", "-C", f.work, "--", "sh", "rerun.sh"]);
  expect(result.code).toBe(0);
  expect(args(f)).toEqual([
    "sandbox", "-P", "interrogate", "-C", f.work,
    "-c", 'permissions.interrogate.filesystem={":root"="read", "/home/someone"="none", "/home/someone/.gitconfig"="read", "/home/someone/.bun"="read", "/scope"="none", ":project_roots"="write"}',
    "--", "sh", "rerun.sh",
  ]);
  expect(readFileSync(join(f.root, "stdin"), "utf8")).toBe("");
});

test("usage errors exit 2 before codex runs", () => {
  const f = fixture();
  for (const argv of [
    ["exec"],
    ["exec", "--sandbox", "read-only", "-C", f.work],
    ["exec", "--sandbox", "read-only", "--read", "/x", ...execArgs(f, "read-only").slice(3)],
    ["exec", "--sandbox", "read-only", "--profile", "Bad Name", "-C", f.work],
    ["sandbox", "--sandbox", "read-only", "-C", f.work, "--", "true"],
    ["sandbox", "--sandbox", "workspace-write", "--profile", "seat", "--deny", "", "-C", f.work, "--", "true"],
  ]) expect(run(f, argv).code, argv.join(" ")).toBe(2);
  expect(() => readFileSync(join(f.root, "args"))).toThrow();
});

// A launch is the command name followed by an argument; prose that names `codex exec` is not one.
const launch = /\bcodex (?:exec|sandbox)[ \t]+[-<"'\\]/;

test("no skill launches codex itself; arena, interrogate and show-me-your-work go through the script", () => {
  const files = [...new Bun.Glob("**/*.md").scanSync(skills)];
  expect(files.filter(file => launch.test(readFileSync(join(skills, file), "utf8")))).toEqual([]);
  const uses = (member: string) =>
    [...readFileSync(join(skills, member, "SKILL.md"), "utf8").matchAll(/codex-sandbox\.ts (exec|sandbox) --sandbox (\S+)(?: --profile (\S+))?/g)]
      .map(([, command, mode, profile]) => `${command} ${mode} ${profile ?? "-"}`);
  expect(uses("arena")).toEqual(["exec workspace-write arena", "exec read-only -"]);
  expect(uses("interrogate")).toEqual(["exec workspace-write interrogate", "sandbox workspace-write interrogate"]);
  expect(uses("show-me-your-work")).toEqual(["exec read-only review"]);
  expect(readFileSync(join(skills, "show-me-your-work", "SKILL.md"), "utf8")).toContain("--read <work-dir> -C <work-dir>");
});

test("the launch pattern catches a launch and passes a mention", () => {
  for (const text of ["codex exec -o out.md - < p.md", "codex exec --sandbox read-only", "codex sandbox -P x", 'codex exec "go"', "codex exec \\\n  -c x"]) expect(launch.test(text), text).toBe(true);
  for (const text of ["one `codex exec` runner", "a codex exec seat", "codex-sandbox.ts exec --sandbox read-only"]) expect(launch.test(text), text).toBe(false);
});
