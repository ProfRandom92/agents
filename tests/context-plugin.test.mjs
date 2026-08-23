import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = '/root/comptext/marketplaces/comptext-agent-marketplace';
const script = path.join(root, 'plugins/comptext-context/scripts/build-context.mjs');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ct-context-test-'));
const source = path.join(tmp, 'source.json');
const contract = path.join(tmp, 'contract.json');
fs.writeFileSync(source, JSON.stringify({source_digest:'sha256:'+'a'.repeat(64),field_paths:['task','constraints','next']}));
fs.writeFileSync(contract, JSON.stringify({strategy:'structured',required_field_paths:['task','constraints','next'],constraints:['no-secrets'],required_order:['extract','validate','serialize']}));

const run = () => spawnSync(process.execPath, [script, source, contract], {encoding:'utf8'});
const first = run();
assert.equal(first.status, 0, first.stderr);
const second = run();
assert.equal(second.status, 0, second.stderr);
assert.equal(first.stdout, second.stdout);
const out = JSON.parse(first.stdout);
assert.equal(out.schema, 'comptext-context/v1');
assert.equal(out.validation.valid, true);
assert.deepEqual(out.required_order, ['extract','validate','serialize']);
assert.match(out.context_id, /^sha256:[0-9a-f]{64}$/);
console.log(JSON.stringify({status:'PASS', plugin:'comptext-context'}));