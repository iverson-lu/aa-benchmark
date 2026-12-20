import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:8787';
const seed = JSON.parse(readFileSync('data/latest.json', 'utf8'));
const response = await fetch(`${base}/api/snapshot`);
assert.equal(response.status, 200);
const snapshot = await response.json();
const v5Audit = JSON.parse(readFileSync('data/2026-12-19-aa-v5-1-benchmarks.json', 'utf8'));
assert.equal(snapshot.dataDate, seed.models.map(model => model.data_date).sort().at(-1));
assert.equal(v5Audit.version, '5.1');
assert.equal(snapshot.models.length, seed.models.length);
assert.equal(new Set(v5Audit.models.map(m => m.id)).size, seed.models.length);
const components = ['intelligence', 'briefcase', 'automation', 'terminal_model', 'frontier_code', 'omniscience', 'gdp_pdf', 'hle_diamond', 'frontier_physics', 'terminal_science'];
for (const record of v5Audit.models) {
  const model = snapshot.models.find(model => model.id === record.id);
  assert.ok(model, record.id);
  assert.deepEqual(Object.keys(record.scores).sort(), [...components].sort(), record.id);
  assert.equal(model.critpt_hard ?? null, null);
  assert.equal(model.provenance.intelligence.effort, record.effort ?? undefined);
  for (const [key, value] of Object.entries(record.scores)) {
    assert.equal(model[key], value, `${record.id}.${key}: published v${v5Audit.version} snapshot`);
    assert.equal(model.provenance?.[key]?.sourceUrl, record.sourceUrl);
    assert.equal(model.provenance?.[key]?.checkedDate, record.checkedDate);
    assert.equal(model.provenance?.[key]?.status, value === null ? 'Not published' : 'Published');
  }
  for (const key of ['input_price', 'output_price']) {
    assert.equal(model[key], record.prices[key], `${record.id}.${key}: API price`);
    assert.equal(model.provenance?.[key]?.sourceUrl, record.prices.sourceUrl);
    assert.equal(model.provenance?.[key]?.checkedDate, record.prices.checkedDate);
    assert.equal(model.provenance?.[key]?.status, model[key] === null ? 'Not published' : 'Published');
  }
}
assert.equal(snapshot.models.length, seed.models.length);
const legacy = JSON.parse(readFileSync('data/2026-10-10-v4-3-2-snapshot.json', 'utf8'));
assert.equal(snapshot.legacyModels.length, legacy.models.length);
for (const expected of legacy.models) {
  const actual = snapshot.legacyModels.find(model => model.id === expected.id);
  for (const [key, value] of Object.entries(expected)) assert.deepEqual(actual[key], value, `Archived ${expected.id}.${key}`);
  assert.equal(actual.snapshotVersion, '4.3.2');
}
assert.ok(snapshot.legacyModels.some(model => model.id === 'gpt-5-6-terra'));
assert.ok(!snapshot.legacyModels.some(model => model.id === 'gpt-6-1-terra'));
const agentAudit = JSON.parse(readFileSync('data/agent-v2-benchmarks.json', 'utf8'));
assert.equal(agentAudit.models.length, seed.models.length);
for (const record of agentAudit.models) {
  const model = snapshot.models.find(model => model.id === record.id);
  for (const [key, value] of Object.entries(record.scores)) {
    assert.equal(model[key], value, `${record.id}.${key}: Agent v2.1`);
    assert.equal(model.provenance?.[key]?.sourceUrl, record.sourceUrl);
    assert.equal(model.provenance?.[key]?.checkedDate, record.checkedDate ?? agentAudit.checkedDate);
    assert.equal(model.provenance?.[key]?.status, value === null ? 'Not published' : 'Published');
    assert.equal(model.provenance?.[key]?.effort, record.effort ?? undefined);
  }
  assert.equal(model.harness, record.agent ? `${record.agent} / ${record.modelVariant}` : null);
}
for (const model of snapshot.models) {
  for (const key of ['terminal_model', 'terminal_harness']) {
    if (model[key] != null) assert.equal(model.provenance[key].benchmark, 'Terminal-Bench 4.1');
  }
}
const sourcedFields = ['input_price', 'output_price', 'intelligence', 'briefcase', 'gdp_pdf', 'frontier_code', 'omniscience', 'hle_diamond', 'frontier_physics', 'terminal_science', 'hle', 'gdpval', 'automation', 'scicode', 'terminal_model', 'deepswe', 'terminal_harness', 'swe_atlas', 'tokens_per_task', 'cost_per_task', 'harness', 'frontier_agent', 'swe_atlas_aa', 'agent_index', 'time_per_task'];
let sourcedCellCount = 0;
for (const expected of seed.models) {
  const actual = snapshot.models.find(m => m.id === expected.id);
  assert.ok(actual, expected.id);
  const provider = seed.providers.find(provider => provider.id === expected.provider_id);
  assert.equal(actual.provider, provider.name);
  assert.equal(actual.icon_key, provider.icon_key);
  for (const [key, value] of Object.entries(expected)) assert.deepEqual(actual[key], value, `${expected.id}.${key}`);
  for (const key of sourcedFields) {
    if (expected[key] == null) continue;
    sourcedCellCount++;
    assert.ok(actual.provenance?.[key]?.sourceUrl, `Missing source: ${expected.id}.${key}`);
  }
}
const page = await fetch(base);
assert.equal(page.status, 200);
const html = await page.text();
assert.ok(html.includes(`AA Intelligence Index v${v5Audit.version}`));
const assetPaths = [...html.matchAll(/(?:src|href)="(\/assets\/[^\"]+)"/g)].map(m => m[1]);
assert.ok(assetPaths.length >= 2);
for (const path of assetPaths) assert.equal((await fetch(`${base}${path}`)).status, 200, path);
for (const provider of seed.providers) {
  const icon = await fetch(`${base}/icons/${provider.icon_key}`);
  assert.equal(icon.status, 200, provider.name);
  assert.ok(icon.headers.get('content-type').includes('image/svg+xml'));
  assert.match(await icon.text(), /viewBox=/);
  assert.equal((await fetch(`${base}/icons/${provider.icon_key}`, {headers:{'If-None-Match':icon.headers.get('etag')}})).status, 304);
}
assert.equal((await fetch(`${base}/api/snapshot`, {method:'POST'})).status, 405);
assert.equal((await fetch(`${base}/api/missing`)).status, 404);
assert.equal((await fetch(`${base}/icons/providers/missing.svg`)).status, 404);
console.log(`PASS: ${seed.models.length} models match imported data; ${sourcedCellCount} populated data cells have sources; ${seed.providers.length} R2 icons, caching, static assets and read-only routes verified.`);
