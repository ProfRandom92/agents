# CompText Agent Marketplace

Private-first marketplace for reusable CompText workflows across Codex and supported ChatGPT plugin surfaces.

## CompText Benchmark

`comptext-benchmark` is a skill-first wrapper around the existing CompText Benchmark Lab. MCP is optional rather than required.

Bundled skills:
- `run-benchmark` — reproducible Raw vs CompText runs.
- `inspect-benchmark` — run state, failures, and evidence.
- `compare-benchmark` — quality and efficiency verdicts.

The Benchmark Lab remains the execution/evidence layer. The plugin adds reusable routing and progressive disclosure. Deterministic scripts compile large results into a compact `comptext-proof-summary/v1` receipt before model interpretation.

## CompText Evidence

`comptext-evidence` is a separate explicit-only freshness gate for completion evidence. It keeps evidence ownership out of the benchmark plugin and implements the narrow ordering invariant: successful mutation → verification pending → successful verification → completion eligible. Failed mutations do not invalidate already-fresh evidence.

Verified fixtures cover stale-after-mutation, fresh-after-verification, and failed-mutation-does-not-stale. Plugin Eval scores it **95/100 (A)** with **383 active static tokens**. On the current Codex host, a no-skill control used 13,916 tokens and the namespaced evidence fixture used 14,967, an observed incremental overhead of about **1,051 tokens** for that run. This is a host-specific measurement, not a universal cost claim.

## Local install

```bash
codex plugin marketplace add /root/comptext/marketplaces/comptext-agent-marketplace
codex plugin add comptext-benchmark@comptext-agent-marketplace
codex plugin list --json
```

## Git-backed install

```bash
codex plugin marketplace add ProfRandom92/agents --ref comptext-marketplace
codex plugin add comptext-benchmark@comptext-agent-marketplace
codex plugin add comptext-evidence@comptext-agent-marketplace
```

## Verified state

- Codex CLI: `0.149.0`
- Plugin: `comptext-benchmark` `0.1.5`
- Benchmark Lab tests: **19/19 passing**
- Plugin Eval: **95/100, Grade A**
- Active static budget: **1,172 tokens**
- Golden-path Codex run: **6,911 tokens**
- Original run baseline: **35,344 tokens**
- Agent-context reduction vs original: about **80%**
- Deterministic receipt: byte-identical on repeated generation
- Fixture: Raw `1000` → CompText `420` input/effective-context tokens, **58% reduction**, no quality regression

The fixture is a deterministic smoke test, not a statistical external benchmark claim.

## Design principles

`Compute before Context` → `Route before Load` → `Evidence before Trust` → `Verify before Memory` → `Measure before Claim`.

For ChatGPT desktop testing, install from the Plugins Directory marketplace source and start a new Work/Codex chat before invoking the plugin or one of its bundled skills.
