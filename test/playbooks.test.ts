import { expect, test } from "bun:test";
import { YAML } from "bun";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";

const member = resolve(import.meta.dir, "../skills/playbooks");
const index = readFileSync(resolve(member, "SKILL.md"), "utf8");
const cards = readdirSync(resolve(member, "references")).filter(name => name.endsWith(".md")).sort();
const readCard = (card: string) => readFileSync(resolve(member, "references", card), "utf8");
const stepsOf = (text: string) => text.split("\n").filter(line => /^\d+\. /.test(line));
const sectionOf = (text: string, heading: string) => {
  const parts = text.split(/^## /m);
  const found = parts.find(part => part.startsWith(`${heading}\n`));
  return found === undefined ? "" : found.slice(heading.length + 1);
};
const guardsOf = (card: string) => sectionOf(readCard(card), "Guards");
const routeOf = (card: string) => sectionOf(readCard(card), "Route notes");

// Soma's working method projects this table verbatim and rewrites each
// `references/` pointer to an absolute path, so its header and row shape are a
// contract with Soma (src/home/working-method.ts).
test("the index table keeps the shape Soma projects", () => {
  const table = index.split("\n").filter(line => line.startsWith("|"));
  expect(table.slice(0, 2)).toEqual(["| Card | Task shape |", "| --- | --- |"]);
  for (const row of table.slice(2)) expect(row).toMatch(/^\| `references\/[a-z-]+\.md` \| [^|]+ \|$/);
});

test("the index lists every card exactly once and nothing else", () => {
  const rows = [...index.matchAll(/^\| `references\/([a-z-]+\.md)` \|/gm)].map(match => match[1]!).sort();
  expect(rows).toEqual(cards);
});

// A copy of the slugs Soma's PLAYBOOK_CARD_RULES hints at (src/algorithm/
// algorithm-classifier.ts). Its mode hook prints a card's path only when the file
// exists, so a rename here silently drops the hint; a new slug there needs a line here.
test("the cards Soma's classifier hints at exist", () => {
  for (const slug of ["bug-fix", "investigation"]) expect(cards).toContain(`${slug}.md`);
});

// Moved from Soma's bundled-skill-references test (soma#922): cards are short by
// contract, cheap enough to load per run. A card is a contract card (soma#1201):
// the five headings in this order, optional Route notes for the remaining
// method, and no Steps section. A card serves every model, so its Route notes
// heading carries no `(model: …)` qualifier and any other heading fails.
const CARD_HEADINGS = ["You own", "Criteria", "Anti", "Guards", "Route notes", "Principles", "Reply"];
const REQUIRED_HEADINGS = ["You own", "Criteria", "Anti", "Guards", "Reply"];
test("every card is a contract card", () => {
  const misshapen: string[] = [];
  for (const card of cards) {
    const text = readCard(card);
    const body = text.trimEnd().split("\n");
    const headings = body.filter(line => line.startsWith("## ")).map(line => line.slice(3));
    if (body.length > 50) misshapen.push(`${card}: ${body.length} lines`);
    if (!body.some(line => line.startsWith("**Task shape:**"))) misshapen.push(`${card}: no **Task shape:**`);
    for (const heading of REQUIRED_HEADINGS) if (!headings.includes(heading)) misshapen.push(`${card}: no ## ${heading}`);
    for (const heading of headings) if (!CARD_HEADINGS.includes(heading)) misshapen.push(`${card}: unexpected ## ${heading}`);
    const order = headings.map(heading => CARD_HEADINGS.indexOf(heading));
    if (order.some((rank, index) => index > 0 && rank <= order[index - 1]!)) misshapen.push(`${card}: headings out of order`);
    if (headings.at(-1) !== "Reply") misshapen.push(`${card}: does not end with Reply`);
    if (stepsOf(text).length !== stepsOf(routeOf(card)).length) misshapen.push(`${card}: numbered steps outside the Route notes`);
    if (!guardsOf(card).split("\n").some(line => line.startsWith("- "))) misshapen.push(`${card}: no guard`);
  }
  expect(misshapen).toEqual([]);
});

// Each card's guards as they stood in its Steps before the move to contract cards
// (soma#1201). A guard reworded or dropped here fails; changing one is a decision,
// made in this table, not a side effect of an edit.
const GUARDS: Record<string, string[]> = {
  "authoring-a-skill.md": ["every referenced file exists, links resolve", "read the projected copy once"],
  "autonomous-run.md": [
    "only when it serves the goal",
    "State the exit condition as a checkable predicate before the first iteration.",
    "Append one row per fork, revert or verified unit to the run's decision trail",
    "Discard changes that did not help.",
    "Put each side fix in its own PR.",
    "Stop for the principal only on an irreversible action, a real preference call, or a dead end.",
    "Never relax the predicate to declare victory.",
  ],
  "bug-fix.md": [
    "Reproduce the failure on the surface the report names, before any edit",
    "Rerun the original reproduction on the same surface",
    "Wrong surface or \"inconclusive\" is not a pass.",
    "commit the failing reproduction as one before the fix",
    "Revert anything a refuted hypothesis motivated.",
    "Run the suites the change can reach",
  ],
  "cleanup.md": [
    "never by hand",
    "Cross-check every candidate against what is live",
    "read that session's transcript in a subagent",
    "A live session wins over `safe`.",
    "Remove nothing before approval.",
    "Use `--force` only for ignored build output. Branches survive; delete one only when asked.",
    "skip any the principal keeps",
  ],
  "eval.md": [
    "freeze the variants, the tasks, the grading checks, the exclusion rule and the promote threshold",
    "Hold the checks and the rubric back from candidates.",
    "does not say other candidates exist",
    "`eval`, `test`, `judge`, `experiment`, `rubric`, `score`, `compare`, `benchmark`, `candidate` or `arena`",
    "The judge is not the producer and comes from a vendor other than yours",
    "count an order flip as a tie",
    "Call a gap inside the noise inconclusive.",
    "not from its own report",
    "intention-to-treat totals",
    "Read every output yourself and compare to the judge.",
  ],
  "feature.md": [
    "Write the criteria before the code",
    "Verify on the surface the user will touch, not only through unit tests.",
    "Get a second opinion at the commitment boundary",
    "goes through [`/arena`](../../arena/SKILL.md): read its SKILL.md and follow it",
    "If the design is contested, read [`/interrogate`](../../interrogate/SKILL.md) and follow it",
  ],
  "forensics.md": [
    "If a capture exists, treat it as fixed data and do not rerun it.",
    "label the finding as the strongest hypothesis the artifact supports",
    "A frame with no source mapping is not yet a diagnosis.",
    "route the fix to the Bug fix or Perf issue card",
  ],
  "hillclimb.md": [
    "vet it with `benchmark-checklist`, then freeze it",
    "Record the baseline and a green run of the regression gate before any change.",
    "the metric moves past noise and the gate stays green; otherwise revert it in full",
    "Correctness and simplicity outrank the number.",
    "Never relax the predicate.",
  ],
  "investigation.md": ["Change no file, branch or tracker.", "Separate what you read from what you infer; mark inference as such."],
  "opening-a-pr.md": [
    "Never commit to trunk, and never sweep unrelated changes into the branch.",
    "the `no-comments` pass",
    "Push only under the principal's approval or a grant that covers this work.",
    "Open the PR ready, not as a draft",
    "Opening a PR does not start a review loop.",
  ],
  "pause-safely.md": [
    "Take no irreversible action to pause: no new push, PR or deploy.",
    "Start nothing new.",
    "Cancel any delegated work still running, or record where it will land.",
    "`wip:` commit",
  ],
  "perf-issue.md": [
    "vet it with `benchmark-checklist`",
    "from a profile or trace, not from the source",
    "Keep a change only when the metric moves past noise and the suites stay green; revert the rest.",
    "Measure again with the same harness",
  ],
  "planning.md": ["Tests alone don't count.", "No plan file unless the principal asks", "Hand back and stop. Execution starts only on the principal's go."],
  "prototype.md": ["outside production source", "Drive each variant through `verify-<project>`", "The principal picks."],
  "refactor.md": [
    "Type check and lint are not a pin.",
    "the pin green",
    "migrate every caller and delete the old interface in the same change. No compatibility shims.",
    "Check every rename against strings, docs and back-references, not only the compiler.",
    "Prove behavior is unchanged on the real artifact",
    "otherwise revert it",
  ],
  "session-pickup.md": ["A prior self-report is not proof."],
  // The verdict, patch-id, CI and read-back guards moved into `soma ship merge`
  // (soma#1210, S13). Its base-branch check refuses a PR stacked on an unmerged
  // parent, which keeps the bottom-up order. The card keeps what the verb cannot judge.
  "shipping.md": [
    "Merge only with `soma ship merge <pr>`.",
    "a `merge` grant in the permissions table",
    "Without it, stop at merge-ready and report.",
    "Green CI alone is not a verdict.",
    "touches security, auth, secrets, data deletion or a migration",
    "Change nothing else in the stack while it lands",
    "diagnose a stalled merge before you touch it",
  ],
};

test("every card's guards from before the move are still under its Guards", () => {
  expect(Object.keys(GUARDS).sort()).toEqual(cards);
  const lost = cards.flatMap(card => GUARDS[card]!.filter(guard => !guardsOf(card).includes(guard)).map(guard => `${card}: ${guard}`));
  expect(lost).toEqual([]);
});

test("the shipping card leaves the merge preconditions to soma ship merge", () => {
  const text = readCard("shipping.md");
  for (const step of ["patch-id", "gh pr view", "--force-with-lease"]) expect(text, step).not.toContain(step);
  expect(text).not.toContain("gh pr merge <");
  expect(sectionOf(text, "Reply")).toMatch(/What landed, each PR's verdict and the head it covered.*where the run stopped/);
});

test("the bug-fix card guards reproduction on the named surface before the fix", () => {
  expect(guardsOf("bug-fix.md")).toMatch(/Reproduce the failure on the surface the report names, before any edit/);
});

test("the index no longer asks for card steps to be copied verbatim", () => {
  expect(index).not.toMatch(/verbatim/i);
  expect(index).not.toMatch(/skip: </);
  expect(index).toMatch(/\*\*Guards\*\* bind on every run/);
});

test("an index row that names a card's task shape repeats it exactly", () => {
  for (const card of ["prototype.md", "planning.md"]) {
    const shape = /^\*\*Task shape:\*\* (.+)\.$/m.exec(readCard(card))?.[1];
    expect(index, card).toContain(`| \`references/${card}\` | ${shape} |`);
  }
});

test("the investigation card routes how and why questions through Soma's trace capabilities", () => {
  expect(routeOf("investigation.md")).toContain(
    "For a how question, trace it through the registry's `TraceMechanics`; for a why question, through `TraceIntent`.",
  );
});

test("a card names principles by their path under the Soma skills directory", () => {
  for (const card of cards) expect(readCard(card), card).not.toMatch(/`references\/principles\//);
});

// The principles live in Soma, so this runs only where a Soma home is installed,
// and skips otherwise. SOMA_SKILLS_DIR points it at another skills directory, such
// as a Soma checkout's src/skills; a SOMA_SKILLS_DIR that does not exist fails.
const somaSkills = process.env.SOMA_SKILLS_DIR ?? join(homedir(), ".soma", "skills");
const somaPrinciples = join(somaSkills, "the-algorithm", "references", "principles");
test.skipIf(process.env.SOMA_SKILLS_DIR === undefined && !existsSync(somaPrinciples))(
  "every principle a card names exists in the installed Soma",
  () => {
    expect(existsSync(somaPrinciples), somaPrinciples).toBe(true);
    const pointers = cards.flatMap(card =>
      [...readCard(card).matchAll(/`(the-algorithm\/references\/principles\/[^`]+)`/g)].map(match => ({ card, path: match[1]! })),
    );
    expect(pointers.length).toBeGreaterThan(cards.length);
    expect(pointers.filter(({ path }) => !existsSync(join(somaSkills, path))).map(({ card, path }) => `${card}: ${path}`)).toEqual([]);
  },
);

// A command-only member (`disable-model-invocation: true`) is reached by its
// command, so a card names it as `/name`, and that name must be a member whose
// frontmatter declares the command.
const pack = resolve(import.meta.dir, "../skills");
test("every command a card or the index names is a pack member that declares it", () => {
  const sources = [["SKILL.md", index], ...cards.map(card => [card, readCard(card)])];
  const commands = sources.flatMap(([name, text]) => [...text!.matchAll(/`\/([a-z-]+)`/g)].map(match => ({ name, command: match[1]! })));
  expect(commands.length).toBeGreaterThan(0);
  const missing = commands.filter(({ command }) => {
    const skill = join(pack, command, "SKILL.md");
    if (!existsSync(skill)) return true;
    const frontmatter = YAML.parse(/^---\n([\s\S]*?)\n---/.exec(readFileSync(skill, "utf8"))![1]!);
    const triggers: { pattern?: string; type?: string }[] = frontmatter.triggers ?? [];
    return !triggers.some(({ pattern, type }) => type === "command" && pattern === `/${command}`);
  });
  expect(missing.map(({ name, command }) => `${name}: /${command}`)).toEqual([]);
});

// A command-only member stays out of the skill catalog, so a card that sends the
// agent to one links its SKILL.md for the agent to read and follow.
test("every relative link in a card resolves", () => {
  const links = cards.flatMap(card => [...readCard(card).matchAll(/\]\((\.[^)]+)\)/g)].map(match => ({ card, path: match[1]! })));
  expect(links.length).toBeGreaterThan(0);
  const broken = links.filter(({ path }) => !existsSync(resolve(member, "references", path)));
  expect(broken.map(({ card, path }) => `${card}: ${path}`)).toEqual([]);
});

test("the feature card routes several valid shapes to arena and a contested design to interrogate", () => {
  const guards = guardsOf("feature.md").split("\n");
  expect(guards.some(guard => /several valid shapes[^\n]*`\/arena`/.test(guard))).toBe(true);
  expect(guards.some(guard => /design is contested[^\n]*`\/interrogate`/.test(guard))).toBe(true);
});

// The skill contract (soma#1196, docs/skill-contract.md in Soma): a skill holds the
// ideal result, tools, guards, facts and gotchas, and route notes for a named model.
// The card asks for those kinds, not for instructions, and gates review on the lint.
test("the authoring card asks for the five kinds and gates review on soma skill check", () => {
  const card = readCard("authoring-a-skill.md");
  const owned = sectionOf(card, "You own").toLowerCase();
  for (const kind of ["ideal result", "tools", "guards", "facts and gotchas", "route notes"]) expect(owned).toContain(kind);
  expect(guardsOf("authoring-a-skill.md")).toMatch(/Run `soma skill check <skill-dir>` before you ask for review/);
  expect(sectionOf(card, "Anti")).toMatch(/lists steps for the agent and names no ideal result is not ready for review/);
  expect(card).not.toMatch(/Tell the agent what to do/);
});

test("the eval card picks candidate and judge models by arena's phases, and those phases exist", () => {
  const card = readCard("eval.md");
  expect(card).toMatch(/\[`arena`\]\(\.\.\/\.\.\/arena\/SKILL\.md\) Phase A \(Frame\) step 3/);
  expect(card).toMatch(/\[`arena`\]\(\.\.\/\.\.\/arena\/SKILL\.md\) Phase C \(Cross-judge\)/);
  const arena = readFileSync(join(pack, "arena", "SKILL.md"), "utf8");
  const frame = arena.split(/^##+ /m).find(section => section.startsWith("Phase A: Frame\n"));
  expect(stepsOf(frame ?? "")[2]).toMatch(/^3\. Pick the runners\./);
  expect(arena).toMatch(/^### Phase C: Cross-judge$/m);
});

test("large refactors and work no card fits are offered to the principal as figure-it-out", () => {
  expect(readCard("refactor.md")).toMatch(/Large or cross-cutting[^\n]*offer the principal `\/figure-it-out`/);
  const noCard = index.split("\n").find(line => line.startsWith("3. No card matches"));
  expect(noCard).toContain("No card matches: run without one and record that in the run's decisions.");
  expect(noCard).toMatch(/offer the principal `\/figure-it-out`/);
});

test("an autonomous run takes side work only for the goal, in its own PR, and keeps a heartbeat", () => {
  const card = readCard("autonomous-run.md");
  expect(card).toMatch(/only when it serves the goal/);
  expect(card).toMatch(/side fix in its own PR/);
  expect(card).toMatch(/return to the predicate check after each side fix/i);
  expect(card).toMatch(/event to watch[^\n]*heartbeat as fallback/);
});

test("the playbooks member pins the upstream commit its cards were synced to", () => {
  expect(readFileSync(resolve(member, "arc-manifest.yaml"), "utf8")).toContain("commit: aa9d1dfec8a1e0a24e6cd71fb4f85d8ce66e75cb");
});

test("the eval card carries upstream's blinding rules", () => {
  const card = readCard("eval.md");
  expect(card).toMatch(/never for a list of the skills, principles or files it applied/);
  expect(card).toMatch(/does not say other candidates exist/);
  for (const word of ["eval", "test", "judge", "experiment", "rubric", "score", "compare", "benchmark", "candidate", "arena"]) {
    expect(card).toContain(`\`${word}\``);
  }
  expect(card).toMatch(/from the files it opened and the shape of its code/);
});

test("the eval card carries the controls upstream added at aa9d1df", () => {
  const card = readCard("eval.md");
  expect(card).toMatch(/preregister[^\n]*exclusion rule and the promote threshold/i);
  expect(card).toMatch(/unmodified control arm on identical \`\(task, model\)\` cells/);
  expect(card).toMatch(/negative-control task/);
  expect(card).toMatch(/swap the A\/B order across two passes and count an order flip as a tie/);
  expect(card).toMatch(/simply the longer outputs/);
  expect(card).toMatch(/intention-to-treat totals/);
  expect(card).toMatch(/blinded baseline-versus-variant pairs/);
  expect(card).not.toMatch(/medium-fast/);
});

test("the bug-fix card seeds hypotheses with how and why and commits the failing repro first", () => {
  const card = readCard("bug-fix.md");
  expect(card).toMatch(/seeded with `how` over the affected subsystem and `why` for its regression history/);
  expect(card).toMatch(/failing reproduction[^\n]*before the fix/);
});

test("the refactor card commits the subtraction, then the reshape, then follow-on cleanup", () => {
  expect(routeOf("refactor.md")).toMatch(/the subtraction first, then the reshape, then any follow-on cleanup/);
});

test("session pickup parses a long transcript in a subagent and picks one of four verdicts", () => {
  const card = readCard("session-pickup.md");
  const route = routeOf("session-pickup.md");
  expect(route).toMatch(/long transcript in a subagent/);
  expect(route).toMatch(/continue the execution, ship a finished recommendation, ratify or override a prior conclusion, or postmortem a failed run/);
  expect(card).toContain("`the-algorithm/references/principles/guard-the-context-window.md`");
});
