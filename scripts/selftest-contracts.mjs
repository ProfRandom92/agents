import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { canonicalText, sha256Canonical } from './canonical-json.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'comptext-contracts-'));
const run = (script, args) => {
  const p = spawnSync(process.execPath, [path.join(root, 'scripts', script), ...args], { encoding: 'utf8' });
  if (p.status !== 0) throw new Error(p.stderr || `${script} failed`);
  return p.stdout.trim();
};

assert.equal(canonicalText({b:2,a:1}), canonicalText({a:1,b:2}));
assert.equal(sha256Canonical({b:2,a:1}), sha256Canonical({a:1,b:2}));
assert.notEqual(sha256Canonical({a:1}), sha256Canonical({a:2}));

const exp = path.join(root, 'experiments', 'context-contract');
const contextText1 = run('build-context-ir.mjs', [path.join(exp,'structured-source.json'), path.join(exp,'structured-contract.json')]);
const contextText2 = run('build-context-ir.mjs', [path.join(exp,'structured-source.json'), path.join(exp,'structured-contract.json')]);
assert.equal(contextText1, contextText2);
const context = JSON.parse(contextText1);
assert.equal(context.validation.valid, true);
assert.deepEqual(context.required_order, ['extract','validate','serialize']);

const contextPath = path.join(tmp, 'context.json');
fs.writeFileSync(contextPath, `${contextText1}\n`);
const freshnessText = spawnSync(process.execPath, [
  path.join(root,'plugins/comptext-evidence/scripts/freshness-gate.mjs'),
  path.join(root,'plugins/comptext-evidence/fixtures/fresh-after-verification.jsonl')
], { encoding:'utf8' });
assert.equal(freshnessText.status, 0);
const freshnessPath = path.join(tmp, 'freshness.json');
fs.writeFileSync(freshnessPath, freshnessText.stdout);

const receiptText1 = run('build-run-receipt.mjs', [contextPath, path.join(exp,'structured-evaluation.json'), freshnessPath]);
const receiptText2 = run('build-run-receipt.mjs', [contextPath, path.join(exp,'structured-evaluation.json'), freshnessPath]);
assert.equal(receiptText1, receiptText2);
const receipt = JSON.parse(receiptText1);
assert.equal(receipt.schema, 'comptext-run-receipt/v1');
assert.equal(receipt.freshness.verified, true);
assert.equal(receipt.verdict, 'accepted');

const baseline = JSON.parse(run('replay-sufficiency.mjs', [path.join(exp,'replay-gold.json'), path.join(exp,'replay-baseline.json')]));
const candidate = JSON.parse(run('replay-sufficiency.mjs', [path.join(exp,'replay-gold.json'), path.join(exp,'replay-candidate.json')]));
assert.equal(baseline.verdict, 'rejected');
assert.equal(candidate.verdict, 'accepted');
assert.equal(candidate.worst_case.action_probe_pass_rate, 1);

for (const schema of ['contracts/comptext-context-v1.schema.json','contracts/comptext-run-receipt-v1.schema.json']) {
  JSON.parse(fs.readFileSync(path.join(root,schema),'utf8'));
}

console.log(JSON.stringify({status:'PASS', checks:14, context_bytes:Buffer.byteLength(contextText1), receipt_bytes:Buffer.byteLength(receiptText1)}));