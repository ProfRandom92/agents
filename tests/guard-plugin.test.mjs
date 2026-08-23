import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';

const script = '/root/comptext/marketplaces/comptext-agent-marketplace/plugins/comptext-guard/hooks/pre_tool_use_policy.py';
function run(command) {
  const event = JSON.stringify({tool_input:{command},cwd:'/tmp/repo'});
  return spawnSync('python3', [script], {input:event,encoding:'utf8'});
}
function output(command) {
  const p = run(command);
  assert.equal(p.status, 0, p.stderr);
  return p.stdout.trim() ? JSON.parse(p.stdout) : null;
}

assert.equal(output('git status'), null);
assert.equal(output('cat .env').hookSpecificOutput.permissionDecision, 'deny');
assert.equal(output('git push origin main').hookSpecificOutput.permissionDecision, 'deny');
assert.equal(output('gh release create v1').hookSpecificOutput.permissionDecision, 'deny');
assert.match(output('echo README.md').hookSpecificOutput.additionalContext, /Protected path/);
console.log(JSON.stringify({status:'PASS', plugin:'comptext-guard'}));