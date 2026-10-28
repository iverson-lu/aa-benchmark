import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const base = process.argv[2] ?? 'http://localhost:8787';
const seed = JSON.parse(readFileSync('data/latest.json', 'utf8'));
const response = await fetch(`${base}/api/snapshot`);
assert.equal(response.status, 200);
const snapshot = await response.json();
const v5Audit = JSON.parse(readFileSync('data/2026-10-28-aa-v5-benchmarks.json', 'utf8'));
for (const record of v5Audit.models) {
  const model = snapshot.models.find(model => model.id === record.id);
  assert.ok(model, record.id);
  for (const [key, value] of Object.entries(record.scores)) {
    assert.equal(model[key], value, `${record.id}.${key}: published v5.0 snapshot`);
    assert.equal(model.provenance?.[key]?.sourceUrl, record.sourceUrl);
    assert.equal(model.provenance?.[key]?.status, value === null ? 'Not published' : 'Published');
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
const agentAudit = JSON.parse(readFileSync('data/2026-10-28-agent-v2-benchmarks.json', 'utf8'));
for (const record of agentAudit.models) {
  const model = snapshot.models.find(model => model.id === record.id);
  for (const [key, value] of Object.entries(record.scores)) {
    assert.equal(model[key], value, `${record.id}.${key}: Agent v2.0`);
    assert.equal(model.provenance?.[key]?.sourceUrl, record.sourceUrl);
    assert.equal(model.provenance?.[key]?.status, value === null ? 'Not published' : 'Published');
  }
  assert.equal(model.harness, record.agent ? `${record.agent} / ${record.modelVariant}` : null);
}
const sourcedFields = ['input_price', 'output_price', 'intelligence', 'briefcase', 'gdp_pdf', 'frontier_code', 'omniscience', 'hle_diamond', 'critpt_hard', 'terminal_science', 'hle', 'gdpval', 'automation', 'scicode', 'terminal_model', 'deepswe', 'terminal_harness', 'swe_atlas', 'tokens_per_task', 'cost_per_task', 'harness', 'frontier_agent', 'swe_atlas_aa', 'agent_index', 'time_per_task'];
let sourcedCellCount = 0;
for (const expected of seed.models) {
  const actual = snapshot.models.find(m => m.id === expected.id);
  assert.ok(actual, expected.id);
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
