import fs from 'node:fs';
import { canonicalText, sha256Canonical } from './canonical-json.mjs';

const [goldPath, replayPath] = process.argv.slice(2);
if (!goldPath || !replayPath) {
  console.error('usage: node replay-sufficiency.mjs <gold.json> <replay.json>');
  process.exit(2);
}

const gold = JSON.parse(fs.readFileSync(goldPath, 'utf8'));
const replay = JSON.parse(fs.readFileSync(replayPath, 'utf8'));
const required = [...new Set(gold.must_retain ?? [])];
const constraints = [...new Set(gold.constraints ?? [])];
const probes = gold.action_probes ?? [];
if (!required.length || !Array.isArray(replay.cycles) || !replay.cycles.length) {
  throw new Error('gold must_retain and replay cycles are required');
}

const norm = value => String(value).toLowerCase();
const contains = (items, value) => items.some(item => norm(item).includes(norm(value)));
const scoreSet = (expected, actual) => expected.length
  ? Number((expected.filter(v => contains(actual, v)).length / expected.length).toFixed(3))
  : 1;

const cycleResults = replay.cycles.map(cycle => {
  const state = cycle.state ?? [];
  const actions = cycle.allowed_actions ?? [];
  const truthRetention = scoreSet(required, state);
  const constraintSurvival = scoreSet(constraints, state);
  const passedProbes = probes.filter(p => actions.includes(p.expected_action)).length;
  return {
    cycle: cycle.cycle,
    truth_retention: truthRetention,
    constraint_survival: constraintSurvival,
    action_probe_pass_rate: probes.length ? Number((passedProbes / probes.length).toFixed(3)) : 1,
    contradictions: Number(cycle.contradictions ?? 0)
  };
});
const worst = key => Math.min(...cycleResults.map(c => c[key]));
const totalContradictions = cycleResults.reduce((n,c) => n + c.contradictions, 0);
const thresholds = {
  truth_retention: gold.thresholds?.truth_retention ?? 1,
  constraint_survival: gold.thresholds?.constraint_survival ?? 1,
  action_probe_pass_rate: gold.thresholds?.action_probe_pass_rate ?? 1,
  contradictions: gold.thresholds?.contradictions ?? 0
};

const passes =
  worst('truth_retention') >= thresholds.truth_retention &&
  worst('constraint_survival') >= thresholds.constraint_survival &&
  worst('action_probe_pass_rate') >= thresholds.action_probe_pass_rate &&
  totalContradictions <= thresholds.contradictions;

const preimage = {
  schema: 'comptext-replay-sufficiency/v1',
  strategy: replay.strategy,
  cycles: cycleResults,
  worst_case: {
    truth_retention: worst('truth_retention'),
    constraint_survival: worst('constraint_survival'),
    action_probe_pass_rate: worst('action_probe_pass_rate'),
    contradictions: totalContradictions
  },
  thresholds,
  verdict: passes ? 'accepted' : 'rejected'
};

process.stdout.write(canonicalText({ ...preimage, canonical_digest: sha256Canonical(preimage) }) + '\n');