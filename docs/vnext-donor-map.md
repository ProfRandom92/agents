# CompText vNext donor map

The source repositories are component donors, not product boundaries.
Domain-, event-, and showcase-specific branding must not enter the runtime contract.

## comptext-sparkctl — TAKE
- Canonical JSON before hashing.
- SHA-256-bound evidence envelopes.
- `OperationalContext` shape: required/satisfied/missing fields.
- Constraints, dependency edges, blockers, recovery paths, non-claims.
- No raw payload in the compact operational context.
- Deterministic build/validate/render separation.

## comptext-sparkctl — CHANGE
- Preserve semantically ordered arrays such as `required_order`; do not lexically sort them.
- Treat hashes as tamper-sensitive integrity, not legal/forensic proof.
- Generalize SPARK schema names into domain-neutral CompText contracts.

## Daimler experiment — TAKE
- Repeated replay as a first-class evaluation axis.
- Truth/constraint anchoring and drift tracking.
- Baseline vs stabilized replay comparisons.
- Explicit skepticism toward suspiciously high internal scores.
- Adversarial and external-evaluator roadmap.
## Daimler experiment — CHANGE
- Promote action sufficiency and gold probes above keyword-only retention.
- Separate deterministic metrics from optional LLM-judge metrics.
- Score worst replay cycle, not only averages.
- Reject token wins that reduce constraints, truth retention, or correct next actions.

## MedGemma-CompText — TAKE
- Schema-first extraction into compact structured state.
- Preserve the current/high-value window more strongly than redundant history.
- Domain modules as evidence that extraction strategies can be pluggable.
- Edge-case fixtures for missing fields, Unicode, long inputs, and formatting variation.

## MedGemma-CompText — REJECT/REWORK
- Do not promote opaque abbreviation notation as the generic representation.
- Do not use character-count token estimates as the primary benchmark metric.
- Do not generalize clinical keyword routing into the core router.
- Replace MD5-style cache identifiers with canonical SHA-256 digests for shared receipts.
- Carry no clinical, PHI, HAI-DEF, Daimler, SPARK, hackathon, or interview semantics into core contracts.

## vNext ownership
`contracts/` owns the domain-neutral IR and receipt schemas.
Strategies transform source data into that IR.
Evaluators measure quality, replay sufficiency, freshness, efficiency, and regressions.
Plugins expose narrow workflows; they do not own the data model.
MCP/runners remain optional execution adapters.