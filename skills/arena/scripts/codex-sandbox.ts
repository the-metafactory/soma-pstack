#!/usr/bin/env bun
// Starts a codex run inside a sandbox and checks its session header before
// letting it go on. arena, interrogate and show-me-your-work launch every codex
// seat through this script, so the profile, the closed stdin and the header
// check are written once.
//
// Usage:
//   bun codex-sandbox.ts exec --sandbox <read-only|workspace-write> -C <dir>
//       --prompt <file> -o <report> --session <file>
//       [--profile <name>] [--read <path>]... [--deny <path>]... [-m <model>]
//   bun codex-sandbox.ts sandbox --sandbox <mode> --profile <name> -C <dir>
//       [--read <path>]... [--deny <path>]... -- <command> [args...]
//
// exec runs `codex exec` with the prompt file on stdin, the final message in
// <report> and the whole session output in <session>. With --profile it applies
// a permissions profile: everything readable, nothing under $HOME, each --read
// path readable, each --deny path hidden, and with workspace-write only the
// -C directory writable. workspace-write also reads $HOME/.gitconfig and
// $HOME/.bun, which git and bun need for checks. Without --profile it runs
// codex's plain read-only sandbox and requires --sandbox read-only.
// Approvals are always off.
//
// The session header must read `approval: never` and `sandbox: read-only` or
// `sandbox: workspace-write [workdir]` with no network note. When it reads
// otherwise the script stops codex and exits 3. Without a header it exits 4;
// with codex missing from PATH, 127; on a usage error, 2. Otherwise it exits
// with codex's own status.
//
// sandbox runs a command through `codex sandbox` under the same profile, with
// stdin closed, as interrogate does to rerun a reported finding.
import { existsSync, statSync } from "node:fs";

const MODES = ["read-only", "workspace-write"] as const;
type Mode = (typeof MODES)[number];

interface Options {
  command: "exec" | "sandbox";
  mode?: Mode;
  profile?: string;
  dir?: string;
  prompt?: string;
  report?: string;
  session?: string;
  model?: string;
  reads: string[];
  denies: string[];
  rest: string[];
}

class UsageError extends Error {}

function fail(message: string, code: number): never {
  console.error(`codex-sandbox: ${message}`);
  process.exit(code);
}

function parse(argv: string[]): Options {
  const [command, ...args] = argv;
  if (command !== "exec" && command !== "sandbox") throw new UsageError("the first argument must be exec or sandbox");
  const options: Options = { command, reads: [], denies: [], rest: [] };
  for (let index = 0; index < args.length; index++) {
    const flag = args[index]!;
    if (flag === "--") {
      options.rest = args.slice(index + 1);
      break;
    }
    const value = args[++index];
    if (value === undefined) throw new UsageError(`${flag} needs a value`);
    switch (flag) {
      case "--sandbox":
        if (!(MODES as readonly string[]).includes(value)) throw new UsageError(`--sandbox must be one of ${MODES.join(", ")}`);
        options.mode = value as Mode;
        break;
      case "--profile":
        if (!/^[a-z][a-z0-9-]*$/.test(value)) throw new UsageError("--profile must be lowercase letters, digits and hyphens");
        options.profile = value;
        break;
      case "-C":
        options.dir = value;
        break;
      case "--prompt":
        options.prompt = value;
        break;
      case "-o":
        options.report = value;
        break;
      case "--session":
        options.session = value;
        break;
      case "-m":
        options.model = value;
        break;
      case "--read":
      case "--deny":
        // An unset shell variable turns a path into "" or a relative one; refuse it rather than drop the entry.
        if (!value.startsWith("/")) throw new UsageError(`${flag} needs an absolute path, got "${value}"`);
        (flag === "--read" ? options.reads : options.denies).push(value);
        break;
      default:
        throw new UsageError(`unknown option ${flag}`);
    }
  }
  if (!options.mode) throw new UsageError("--sandbox is required");
  if (!options.dir) throw new UsageError("-C is required");
  if (!existsSync(options.dir) || !statSync(options.dir).isDirectory()) throw new UsageError(`-C ${options.dir} is not a directory`);
  if (!options.profile && (options.reads.length || options.denies.length)) throw new UsageError("--read and --deny need --profile");
  if (!options.profile && options.mode !== "read-only") throw new UsageError("--sandbox workspace-write needs --profile, so $HOME stays unreadable");
  if (options.command === "exec") {
    for (const [flag, value] of [["--prompt", options.prompt], ["-o", options.report], ["--session", options.session]] as const) {
      if (!value) throw new UsageError(`${flag} is required`);
    }
    if (!existsSync(options.prompt!)) throw new UsageError(`--prompt ${options.prompt} does not exist`);
    if (options.rest.length) throw new UsageError("exec takes no command after --");
  } else {
    if (!options.profile) throw new UsageError("sandbox needs --profile");
    if (!options.rest.length) throw new UsageError("sandbox needs a command after --");
  }
  return options;
}

const quote = (path: string) => JSON.stringify(path);

function filesystem(options: Options, home: string): string {
  const entries: [string, "read" | "none" | "write"][] = [[":root", "read"], [home, "none"]];
  if (options.mode === "workspace-write") entries.push([`${home}/.gitconfig`, "read"], [`${home}/.bun`, "read"]);
  for (const path of options.reads) entries.push([path, "read"]);
  for (const path of options.denies) entries.push([path, "none"]);
  if (options.mode === "workspace-write") entries.push([":project_roots", "write"]);
  return `{${entries.map(([path, access]) => `${quote(path)}=${quote(access)}`).join(", ")}}`;
}

function profileArgs(options: Options, home: string): string[] {
  return ["-c", `permissions.${options.profile}.filesystem=${filesystem(options, home)}`];
}

function execArgs(options: Options, home: string): string[] {
  const sandbox = options.profile
    ? [...profileArgs(options, home), "-c", `default_permissions="${options.profile}"`]
    : ["--sandbox", "read-only"];
  const model = options.model ? ["-m", options.model] : [];
  return ["exec", "--skip-git-repo-check", ...sandbox, "-c", 'approval_policy="never"', ...model, "-C", options.dir!, "-o", options.report!, "-"];
}

type Header =
  | { state: "pending" }
  | { state: "missing" }
  | { state: "ok"; summary: string }
  | { state: "bad"; reason: string };

function readHeader(output: string, mode: Mode, finished: boolean): Header {
  const lines = output.split("\n").map(line => line.trimEnd());
  const open = lines.findIndex(line => /^-{4,}$/.test(line));
  const close = open < 0 ? -1 : lines.findIndex((line, index) => index > open && /^-{4,}$/.test(line));
  if (close < 0 && !finished) return { state: "pending" };
  const header = open < 0 ? [] : lines.slice(open + 1, close < 0 ? undefined : close);
  const field = (name: string) => header.find(line => line.startsWith(`${name}: `))?.slice(name.length + 2);
  const approval = field("approval");
  const sandbox = field("sandbox");
  if (approval === undefined || sandbox === undefined) return { state: "missing" };
  const want = mode === "workspace-write" ? "workspace-write [workdir]" : "read-only";
  const problems: string[] = [];
  if (approval !== "never") problems.push(`approval is "${approval}", not "never"`);
  if (sandbox !== want) problems.push(`sandbox is "${sandbox}", not "${want}"`);
  return problems.length
    ? { state: "bad", reason: problems.join("; ") }
    : { state: "ok", summary: `approval: ${approval}; sandbox: ${sandbox}` };
}

async function exec(options: Options, home: string): Promise<number> {
  const session = options.session!;
  const sink = Bun.file(session).writer();
  let closed = false;
  const child = Bun.spawn(["codex", ...execArgs(options, home)], {
    stdin: Bun.file(options.prompt!),
    stdout: "pipe",
    stderr: "pipe",
  });
  let seen = "";
  let header: Header = { state: "pending" };
  const settle = (finished: boolean) => {
    if (header.state !== "pending") return;
    header = readHeader(seen, options.mode!, finished);
    if (header.state === "ok") console.error(`codex-sandbox: header ok (${header.summary})`);
    if (header.state === "bad" || header.state === "missing") child.kill();
  };
  const pump = async (stream: ReadableStream<Uint8Array>) => {
    const decoder = new TextDecoder();
    for await (const chunk of stream) {
      if (closed) break;
      sink.write(chunk);
      if (header.state === "pending") {
        seen += decoder.decode(chunk, { stream: true });
        settle(false);
      }
    }
  };
  const pumps = Promise.all([pump(child.stdout), pump(child.stderr)]);
  const status = await child.exited;
  // A process codex started can hold the pipes open after codex exits or is
  // stopped, so the output gets a short grace period, not an open-ended wait.
  const drained = (header as Header).state;
  if (drained === "pending" || drained === "ok") await Promise.race([pumps, Bun.sleep(2000)]);
  settle(true);
  closed = true;
  await sink.end();
  const verdict = header as Header;
  if (verdict.state === "missing") fail(`codex printed no session header with approval and sandbox lines, so treat this seat as not run (output in ${session})`, 4);
  if (verdict.state === "bad") fail(`${verdict.reason}; codex was stopped, so treat this seat as not run (output in ${session})`, 3);
  return status;
}

async function sandbox(options: Options, home: string): Promise<number> {
  const child = Bun.spawn(
    ["codex", "sandbox", "-P", options.profile!, "-C", options.dir!, ...profileArgs(options, home), "--", ...options.rest],
    { stdin: "ignore", stdout: "inherit", stderr: "inherit" },
  );
  return child.exited;
}

if (import.meta.main) {
  let options: Options;
  try {
    options = parse(process.argv.slice(2));
  } catch (error) {
    if (!(error instanceof UsageError)) throw error;
    fail(`${error.message}\nusage: bun codex-sandbox.ts exec|sandbox --sandbox <mode> -C <dir> ... (see the header of this file)`, 2);
  }
  if (!Bun.which("codex")) fail("codex is not on PATH; run without the codex seat and say so", 127);
  const home = process.env.HOME;
  if (!home) fail("HOME is not set, so the profile cannot hide it", 2);
  process.exit(options.command === "exec" ? await exec(options, home) : await sandbox(options, home));
}
