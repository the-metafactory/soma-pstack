---
name: benchmark-checklist
description: "Vet a measured performance number before reporting or acting on it: limiter, tuning, limits, errors, repeat runs, end-to-end relevance, and whether the work ran. Use when you run a benchmark or claim a speedup or regression."
route: "Running a benchmark, measuring performance yourself, or reporting a speedup or regression you measured, before you report or act on the number."
nudge:
  - tool: '^Bash$'
    command: '^(?:hyperfine|bench|benchmarks?)(?:\s|$)'
    text: 'Before you report or act on this benchmark number, it must name its limiter, compare tuned sides, stay within hardware limits, count errors, hold across repeated alternating runs, be weighed against the end-to-end path and prove the timed work ran (checklist: {path}).'
disable-model-invocation: true
triggers:
  - pattern: "/benchmark-checklist"
    type: command
    priority: 100
---

# Benchmark checklist

## Ideal result

A performance claim that ships with its number, unit, run count, range and named limiter, every checklist question answered from a run rather than from reading code, and the verdict (faster, slower, no measurable difference, inconclusive) stated first. It is inconclusive when the limiter is unknown.

## Route notes

The ideal result describes a full benchmark claim. A quick ballpark the principal asked for follows the one-run exception below.

Use this when you produce a performance number: a PR's before and after, a regression claim, an optimize-loop harness, or a library or config choice. Answer each question with evidence from a run, not a guess about the code.

For a quick ballpark the principal asked for, one run is enough. Still check questions 4 and 7, and say that it is one run. Skip the rest unless that run looks wrong. A choice between options is never a ballpark.

### Before you run anything

- Write down the claim you expect to make, in the words you would ship ("export is 30% faster at p50 on the 60k-row dataset"). The questions test that sentence.
- Read the measurement script. Note what it times, counts, and ignores.
- Check the load average with `uptime` and the core count with `sysctl -n hw.ncpu` on macOS or `nproc` on Linux. If the machine is busy, find out what is running. If you cannot stop it, interleave the sides so both see the same noise, and say so in the report.

### The questions

1. **Why not double?** Name the limiter. Profile in a run you do not report, because profilers and tracers slow the work down. Use CPU per process (`top`, `pidstat`), a runtime profiler (`bun --cpu-prof`, `node --cpu-prof`, `py-spy`, `perf`), I/O wait, and syscall counts (`strace -c` on Linux), then map the hot spot to source. Watch the load generator too: if it saturates first, you measured the load generator. If a change did not move the number, the limiter explains why, so find it before you call the change useless.
2. **Was it tuned?** Run every side the way production runs it: release builds, production flags and env, batching and transaction settings, connection pools, caches as warm or cold as production sees them, and the same versions and data. If one side runs on defaults, you compared configurations, not implementations. A limiter that is a setting (a commit per row, a debug build, a missing index) means that side is untuned. Tune it and measure again before you pick a winner. If you cannot tune it, do not pick a winner from that run. When the principal is choosing what to adopt, narrowing the claim to the code as it ships today does not fix this, because they adopt the option, not today's settings.
3. **Did it break limits?** Do the arithmetic. Compare bytes per second with disk and network bandwidth, operations per second times cost per operation with your cores, and the time saved with the time the changed piece took. Removing a piece that takes 10% of the run can make the run at most about 11% faster. A result past a limit measured something other than the work, such as a cache, a no-op, or a bug.
4. **Did it error?** Count failures and non-success responses, and check that outputs are correct, not just present. Rejections are often fast, and timeouts and retries are slow. If the script does not count errors, add the count.
5. **Does it reproduce?** Run each side at least 5 times, alternating (A, B, A, B, and so on) so warmup, lazy initialization, caches, and drift favor neither. Report the median and range. A gap smaller than the run-to-run variation is no measurable difference. When the call is close, use a rank-sum test or the harness's own statistics.
6. **Does it matter?** Next to any micro result, measure the end-to-end path a user waits on, with realistic data sizes and concurrency, and report the micro result as a share of the whole. A helper that takes 1% of a request can make the request at most 1% faster, however fast the helper gets.
7. **Did it even happen?** Confirm the work ran inside the timed region: the request reached the server, the rows were written, the bytes were read, and the code used the result. Lazy code (generators nobody iterates, promises nobody awaits, results the JIT can discard) and timeouts produce numbers for work that never happened.

### Report

- Lead with the verdict: faster, slower, no measurable difference, or inconclusive. Scope the verdict to the path being claimed. When the component and end-to-end verdicts differ, state the end-to-end verdict first and give the component result as supporting evidence.
- Give the number with its unit, the run count, the range, and the limiter. For example, "p50 41 ms → 33 ms, median of 7 runs per side, range 32 to 35 ms after, bound by JSON parsing on one core."
- Call the verdict inconclusive when you claim a difference but cannot name the limiter, when a side ran untuned, or when you could not check questions 4 and 7. Name the gap.
- For a full claim, cover questions 1–7 in the supporting evidence. For each, cite the recorded observation or name the specific evidence missing. For tuning, say how each side was tuned or whether that is unknown. For physical limits, compare the observed demand with applicable recorded ceilings, including service quotas, and name any missing measurements that prevent the comparison. Component checks establish only what ran at component scope. Answer errors, correctness and timed work separately for any end-to-end claim.
- Keep a PR body to one primary number. Put the runs, range, and limiter evidence in a linked notes file or the Algorithm run's verification entry.

### Other perf material

- Vet the [Perf issue playbook](../playbooks/references/perf-issue.md)'s baseline before the playbook plans from it, and every number after that.
- Vet the [Hillclimb playbook](../playbooks/references/hillclimb.md)'s harness before it is frozen. The frozen harness then prints error and work counts, so each keep-or-revert checks questions 4 and 7 for free.

Source: ported from pstack (MIT, © 2026 Lauren Tan); upstream pin in [arc-manifest.yaml](arc-manifest.yaml), adaptations in [references/port.md](references/port.md).
