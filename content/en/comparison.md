---
title: Context Architecture vs. context engineering vs. harness engineering
description: How context engineering, harness engineering and Context Architecture overlap in a repository. A migration shows what the agent sees, how it gets feedback and which decisions the team can verify.
eyebrow: Comparison
definition: Context engineering selects and maintains the information available to the model. Harness engineering designs the environment in which an agent acts and receives feedback. Context Architecture structures the repository so people and agents can find its rules and verify that they hold.
---

A team can already be applying Context Architecture without knowing the name. If its repository
satisfies the [rule and the nine principles](/), it qualifies regardless of which agent the team
uses or whether it calls the work harness engineering.

## How the practices overlap

A single file can serve all three purposes. Consider an `AGENTS.md` that tells a contributor
where to find the tests for a module and how to run them.

| Practice | Question | Example |
| --- | --- | --- |
| Context engineering | What information does the model need for this step? | Load the module's instructions when the agent starts working there. |
| Harness engineering | How can the agent act on that information and correct a mistake? | Let it run the command and read the failure before proposing a change. |
| Context Architecture | What does the repository claim, and what fails if that claim becomes false? | Check that the documented path exists and the command still runs the intended tests. |

::diagram-layers
::

The terms vary across teams. [Anthropic (September 2025)](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
includes retrieving information as needed and summarizing earlier steps in context engineering.
[OpenAI (February 2026)](https://openai.com/index/harness-engineering/) describes harness engineering
that includes organizing code by domain, enforcing dependency boundaries and checking documentation.
[Birgitta Böckeler (April 2026)](https://martinfowler.com/articles/harness-engineering.html)
describes guides that steer the agent and sensors that give it feedback. A repository's structure
and tests can serve both purposes.

## Retiring a dependency

Suppose a team is removing an i18n library in stages. New components must use plain text.
Hundreds of existing components still import the library. An agent following a nearby example
can easily copy the import even after the team updates its instructions.

**Context engineering.** When the agent opens a component, provide the migration decision and
a nearby component that already uses the new pattern. The example shows how to make the change.

**Harness engineering.** Run lint after the edit. If the agent adds a prohibited import, return
the file, the offending line and an example of the replacement. The agent can correct the change
in the same session.

**Context Architecture.** Make the migration rule explicit in the repository. For example, a CI
check can compare the imports added by a PR with the base revision. Test the check with two
cases. An unchanged legacy import should pass. A new import in a file that already uses the
library should fail. A list of exempt files would miss the second case.

The same lint rule can give the agent feedback and enforce the team's decision. The scope matters.
A check for direct imports still allows a new call through an existing import. If the team wants
to prevent every new use, it must also check those calls.

## What an existing harness already covers

Start with a claim the team relies on. Introduce a change that violates it and identify what fails.
Then check who can disable that verification.

In the migration example, remove the lint step from CI in a test branch. Can the same PR introduce
the import and pass without authorization? Principle 09 applies the rule to the checks themselves.
The repository defines who can authorize a change to them. Branch protection and required reviews
can enforce that decision.

If the harness already covers both cases, the team can keep those mechanisms. The
[implementation guide](/guide) shows how to audit the rest of the repository. Changing agents
should leave the team's decisions in force, even if the way each agent gets feedback changes.

## Readiness checks

A readiness report can inventory tools and flag broken references. For each result, check what
it establishes. Finding a lint configuration, running it on a PR and blocking an unauthorized
change to it are three different guarantees. A report can verify any of them if it exercises the
corresponding failure.

## Related work

- **Ford, Parsons and Kua (2017).** Architectural fitness functions evaluate a specific property of
  an architecture. A check on dependencies between domains is one example.
- **Birgitta Böckeler (May 2026).** [Maintainability sensors for coding agents](https://www.martinfowler.com/articles/sensors-for-coding-agents.html)
  explores how agents get feedback on maintainability and regressions.
- The [glossary](/glossary) covers other uses of the term context architecture and defines the
  adjacent practices as used in this specification.
