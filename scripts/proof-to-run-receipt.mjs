import fs from 'node:fs';
import { canonicalText, sha256Canonical } from './canonical-json.mjs';

const input = process.argv[2];
if (!input) {
  console.error('usage: node proof-to-run-receipt.mjs <proof-summary.json>');
  process.exit(2);
}

const proof = JSON.parse(fs.readFileSync(input, 'utf8'));
if (proof.schema !== 'comptext-proof-summary/v1') throw new Error('unsupported proof schema');
const regressions = proof.regressions ?? {};
const hasRegression = Object.values(regressions).some(Boolean);
const accepted = proof.status === 'completed' && !hasRegression && proof.verdict === 'improved_or_equal';

const preimage = {
  schema: 'comptext-run-receipt/v1',
  run_id: proof.run_id,
  source_digest: proof.manifest_digest,
  evidence_digest: proof.result_digest,
  strategy: 'comptext-benchmark.compare',
  quality: proof.quality ?? {},
  efficiency: proof.efficiency ?? {},
  freshness: {
    verified: false,
    reason: 'NOT_APPLICABLE_TO_BENCHMARK_ARTIFACT'
  },
  warnings: hasRegression ? ['quality_regression_detected'] : [],
  limitations: proof.model?.provider === 'fixture' ? ['deterministic_fixture'] : [],
  verdict: accepted ? 'accepted' : (hasRegression ? 'rejected' : 'inconclusive')
};
const receipt = {
  ...preimage,
  canonical_digest: sha256Canonical(preimage)
};

process.stdout.write(`${canonicalText(receipt)}\n`);