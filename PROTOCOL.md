# TxtChor Project Protocol

This document defines the strict engineering principles and operational protocol for the **TxtChor** project. Every code change, architecture decision, and verification step must adhere to these rules.

---

## 1. Think Before Coding
**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing any feature or change:
- **State assumptions explicitly:** If uncertain about any requirement, ask rather than guess.
- **Surface alternatives & tradeoffs:** If multiple interpretations or technical paths exist, present them clearly.
- **Simpler approach first:** If a simpler solution exists, propose it and push back against unnecessary complexity.
- **Pause when unclear:** Stop if requirements are ambiguous, state the confusion clearly, and ask for direction.

---

## 2. Simplicity First
**Minimum code that solves the problem. Nothing speculative.**

- **No unrequested features:** Build strictly what was asked, nothing speculative or premature.
- **No unnecessary abstractions:** Never create abstract factories, generic wrappers, or single-use interfaces.
- **No speculative flexibility:** Do not add configuration knobs or runtime flags that were not requested.
- **Zero bloat:** If 50 clean lines can do the job of 200 lines, rewrite it. Keep logic readable and maintainable.
- **Senior engineer standard:** Always evaluate: *"Would a senior engineer consider this overcomplicated?"* If yes, simplify immediately.

---

## 3. Surgical Changes
**Touch only what you must. Clean up only your own mess.**

- **Scope discipline:** Touch only files and lines directly relevant to the current task.
- **No collateral refactoring:** Do not reformat, reorganize, or rewrite adjacent working code.
- **Style consistency:** Match existing project formatting, naming conventions, and patterns.
- **Dead code handling:** If unrelated dead code is found, note it rather than deleting it unilaterally.
- **Orphan cleanup:** Remove any imports, variables, or functions rendered obsolete by your changes.
- **Traceability:** Every modified line must trace directly to a verified user requirement.

---

## 4. Goal-Driven Execution
**Define success criteria. Loop until verified.**

Transform every task into verifiable, testable milestones:
1. **State the plan:**
   - `[Step]` → verify: `[Check]`
2. **Execute step:** Implement the targeted logic cleanly.
3. **Run verification:** Run automated unit tests, build checks, and runtime inspections.
4. **Iterate until verified:** Do not declare a task complete until all verification checks pass with zero errors.
