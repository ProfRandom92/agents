import fs from 'node:fs';
import { canonicalText, sha256Canonical } from './canonical-json.mjs';

const [contextPath, evaluationPath, freshnessPath] = process.argv.slice(2);
if (!contextPath || !evaluationPath) {
  console.error('usage: node build-run-receipt.mjs <context.json> <evaluation.json> [freshness.json]');
  process.exit(2);
}

const context = JSON.parse(fs.readFileSync(contextPath, 'utf8'));
const evaluation = JSON.parse(fs.readFileSync(evaluationPath, 'utf8'));
const freshness = freshnessPath
  ? JSON.parse(fs.readFileSync(freshnessPath, 'utf8'))
  : { verified: false, reason: 'NOT_EVALUATED' };

if (context.schema !== 'comptext-context/v1') throw new Error('unsupported context schema');
if (!evaluation.run_id || !evaluation.strategy) throw new Error('missing run_id or strategy');
if (!['accepted','rejected','inconclusive','blocked'].includes(evaluation.verdict)) {
  throw new Error('invalid verdict');
}

const preimage = {
  schema: 'comptext-run-receipt/v1',
  run_id: evaluation.run_id,
  source_digest: context.source_digest,
  evidence_digest: sha256Canonical(context),
  strategy: evaluation.strategy,
  quality: evaluation.quality ?? {},
  efficiency: evaluation.efficiency ?? {},
  freshness: { verified: freshness.verified === true || freshness.next_completion_allowed === true, reason: freshness.reason ?? 'UNKNOWN' },
  warnings: [...new Set(evaluation.warnings ?? [])].sort(),
  limitations: [...new Set(evaluation.limitations ?? [])].sort(),
  verdict: evaluation.verdict
};

const receipt = {
  ...preimage,
  canonical_digest: sha256Canonical(preimage)
};

process.stdout.write(`${canonicalText(receipt)}\n`);