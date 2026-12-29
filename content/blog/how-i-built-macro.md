---
title: How I Built Macro with Kiro Specs and 31 Property-Based Test Suites
description: How specs, code-enforced limits and property-based tests keep an AI-assisted load-testing tool safe.
date: 2026-12-04
tags: [typescript, testing, kiro, kiroween]
canonical: https://dev.to/yaelahyu/how-i-built-macro-with-kiro-specs-and-31-property-based-test-suites-1288
---

*This post is written as part of the Kiroween 2026 hackathon.*

Most teams find their breaking point during a real outage. Writing [Grafana k6](https://k6.io/) load tests by hand takes time, so it is tempting to ask an LLM to generate and run them from a plain-English prompt.

That creates an obvious risk: an AI agent with access to an HTTP load generator and Docker is one prompt injection away from turning into an SSRF tool or an accidental DDoS script. And on the reporting side, an LLM summarizing latency numbers can quietly invent a p95 figure that never appeared in the run.

I built **Macro** ([macro.my.id](https://macro.my.id), [github.com/mbayue/macro](https://github.com/mbayue/macro)) around one rule: **the model proposes, code decides.** The AI drafts the test plan, advises whether to continue after each stage, and explains the report. Deterministic TypeScript code enforces every target, limit, k6 script, network boundary, and measured number.

Because the safety guarantees live in code boundaries rather than prompt instructions, I built Macro spec-first in Kiro instead of improvising with vibe coding.

---

## Why Spec-Driven Development Mattered Here

Before writing application routes or UI components, I wrote two specs committed at the root of the repository under [`.kiro/specs/`](https://github.com/mbayue/macro/tree/main/.kiro/specs):

1. **`.kiro/specs/macro/requirements.md`**: 17 EARS-formatted requirements covering the Traffic Event composer, Planner Agent, Policy Gate, SHA-256 plan approval, gVisor (`runsc`) sandbox execution, CONNECT-only egress proxy, Containment Probe, Supervisor, Capacity Report, and Number Guard.
2. **`.kiro/specs/macro/design.md`**: System architecture, API and SSE contracts, state machines, and **25 formal correctness properties** traced back to those requirements.
3. **`.kiro/specs/macro/tasks.md`**: Phased implementation checklist across the Bun + TypeScript backend, Docker socket proxy, egress proxy, and frontend.
4. **`.kiro/specs/app-react-redesign/`** (`design.md`, `inventory.md`, `tasks.md`): When rebuilding `/app/` in React 19, Vite, Tailwind CSS 4, and TanStack Router, this spec documented every route (`#/`, `#/run/<id>`, `#/probe/<id>`, `#/runs`), live polling invariant, and strict CSP constraint (`no inline style= attributes`) so the UI rewrite did not break existing behavior or shared links.

The difference from vibe coding showed up during refactoring. Whenever I tightened origin verification or reworked the React Test Studio, the specs acted as a fixed contract: a refactor could not quietly drop a Policy Gate bound, change the SHA-256 approval invariant, or render unverified numbers in the report.

---

## Separating AI Proposals from Deterministic Enforcement

Macro puts four non-AI boundaries between user input and live traffic:

```text
Plain-English Prompt
  -> Planner LLM (forced tool call, untrusted input)
  -> Policy Gate (allowlist or verified HTTPS origin, <= 500 VUs, <= 600s, 1-6 stages)
  -> Approved Plan stored by SHA-256 hash (re-checked before start)
  -> Fixed k6 template inside gVisor (runsc) sandbox
       |-- no default route, non-root, read-only rootfs, 1 GiB RAM, 1 CPU
       +-- HTTPS CONNECT only via egress proxy (blocks private, link-local, metadata IPs)
  -> k6 measurements -> Capacity Report + Number Guard (withholds AI prose with unmeasured numbers)
```

On the client side, **Test Studio** and **Report Q&A** use **Firebase AI Logic** (`PREFER_ON_DEVICE` mode) with Chrome's on-device Gemini Nano when available and Cloud Gemini fallback protected by App Check, Remote Config, and Firestore rules. Guidance from `.kiro/skills/` helped wire the Firebase AI Logic, App Check, Remote Config, and Firestore rules pieces cleanly. Even there, Report Q&A responses pass through the client-side Number Guard before rendering.

---

## Turning 25 Design Properties into 31 `fast-check` Test Suites

Unit tests check the happy path and the edge cases you already thought of. For security boundaries like URL parsing, CIDR blocklists, concurrency locks, and text number extraction, hand-picked examples leave gaps.

Using Kiro's design properties as the test blueprint, I built **31 `fast-check` property-based test (PBT) files** in [`test/`](https://github.com/mbayue/macro/tree/main/test):

- **Property 1 (`test/plan-roundtrip.test.ts`):** Runs 300+ generated plans through `parsePlan(printPlan(p))` and checks byte-identical round-tripping, including edge cases like plan names containing triple backticks.
- **Property 5 & 6 (`test/policy-model.test.ts`):** Compares `src/plan/policy.ts` against a completely independent reference checker written directly from Requirements 4.2 to 4.6, verifying the exact set of violated `(rule, path)` pairs across random adversarial plans.
- **Property 10 (`test/proxy-decision.test.ts`):** Tests `proxy/ip.ts` against an independent 32-bit IPv4 / 128-bit BigInt IPv6 CIDR model covering loopback, RFC 1918, CGNAT (`100.64.0.0/10`), and cloud metadata (`169.254.0.0/16`) ranges so no IP literal or private address can pass the CONNECT egress proxy.
- **Property 20 (`test/admission-concurrency.test.ts`):** Fires 2 to 20 concurrent start requests across `/runs`, `/approve`, and `/probe` with randomized delays to prove at most one active run can start at once.
- **Property 21 to 23 (`test/number-guard.test.ts`):** Generates formatted numbers (integers, fixed decimals, comma-grouped numbers) alongside letter-prefixed technical tokens (`p95`, `v1`, `k6`, `v1.2`) to verify `guardText` rejects any unmeasured number without false positives on route or version identifiers.

Alongside the fast unit and PBT suite (`bun test`), `test/vm/` tests real Docker and gVisor container execution: k6 stages, egress blocking, OOM enforcement, timeouts, and the 5-part Containment Probe.

---

## Measured Output from the Live Deployment

On the live deployment against the isolated demo shop (`yue.macro.my.id`), a 4-stage run (25, 50, 100, and 200 VUs) measured safe capacity at **100 VUs**. At **200 VUs**, `store_home` was the first route to degrade at **p95 1,611 ms** against the **1,500 ms** stop threshold.

You can try it directly without signing in (using the Demo Target or the 5-check Containment Probe), or sign in with GitHub, Google, or Magic Link to verify an HTTPS domain you own via DNS TXT, `/.well-known/`, or Domain Connect:

- **Live app:** [https://macro.my.id](https://macro.my.id)
- **GitHub (MIT + `.kiro/` specs):** [https://github.com/mbayue/macro](https://github.com/mbayue/macro)
- **Demo video (2m 33s):**

![Macro demo for the Kiroween 2026 hackathon](https://youtu.be/z1wPeOaswhY)
