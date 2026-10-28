import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { load } from 'cheerio';

// Explicit model/effort/harness selection; never take the top representative row.
const selections = {
  'claude-opus-5-5': ['claude-code-vs-codex', 'Claude Code', 'Claude Opus 5.5 (Max, Default Fallback)'],
  'claude-sonnet-5-5': ['claude-code-vs-codex', 'Claude Code', 'Claude Sonnet 5.5 (Max, Default Fallback)'],
  'claude-haiku-5-5': ['claude-code-vs-codex', 'Claude Code', 'Claude Haiku 5.5 (Max)'],
  'claude-fable-5-1': ['claude-code-vs-codex', 'Claude Code', 'Claude Fable 5.1 (Max, Default Fallback)'],
  'gpt-6-astra': ['claude-code-vs-codex', 'Codex', 'GPT-6 Astra (Max)'],
  'gpt-6-1-sol': ['claude-code-vs-codex', 'Codex', 'GPT-6.1 Sol (Max)'],
  'gpt-6-1-terra': ['claude-code-vs-codex', 'Codex', 'GPT-6.1 Terra (Max)'],
  'gpt-6-luna': ['claude-code-vs-codex', 'Codex', 'GPT-6 Luna (Max)'],
  'deepseek-v4-1-flash': ['claude-code-vs-codex', 'Codex', 'DeepSeek V4.1 Flash (Max)'],
  'gemini-4-argon': ['antigravity-cli-vs-claude-code', 'Antigravity CLI', 'Gemini 4 Argon (High)'],
  'gemini-3-8-flash': ['antigravity-sdk-vs-claude-code', 'Antigravity SDK', 'Gemini 3.8 Flash (High)'],
  'grok-4-7': ['grok-build-vs-claude-code', 'Grok Build', 'Grok 4.7 (Xhigh)'],
  'muse-spark-1-3-max': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Spark 1.3 (Max)'],
  'qwen3-8-max-0902': ['claude-code-vs-kimi-code-cli', 'Claude Code', 'Qwen3.8 Max'],
  'kimi-k3': ['claude-code-vs-kimi-code-cli', 'Kimi Code CLI', 'Kimi K3 (Max)'],
  'glm-5-3': ['claude-code-vs-opencode', 'Opencode', 'GLM-5.3 (Max)']
};
const sourceBase = 'https://artificialanalysis.ai/agents/coding-agents/comparisons/';
const tables = new Map();
await Promise.all([...new Set(Object.values(selections).map(s => s[0]))].map(async slug => {
  const response = await fetch(sourceBase + slug);
  assert.equal(response.status, 200, slug);
  const $ = load(await response.text());
  const table = $('table').toArray().map(t => $(t).find('tr').toArray().map(tr =>
    $(tr).find('th,td').toArray().map(td => $(td).text().trim())
  )).find(rows => rows[0]?.includes('Model'));
  assert.deepEqual(table?.[0], ['Agent', 'Model', 'Index', 'FrontierCode v1.1', 'Terminal-Bench 4.0', 'SWE-Atlas-QnA-AA', 'Cost / Task', 'Time / Task', 'Tokens / Task']);
  tables.set(slug, table);
}));
function number(text) {
  if (['', '—', 'N/A'].includes(text)) return null;
  const match = text.match(/^\$?(\d+(?:\.\d+)?)([%KMhm]?)$/);
  assert.ok(match, `Unexpected number: ${text}`);
  return Number(match[1]) * ({ K: 1e3, M: 1e6, h: 3600, m: 60 }[match[2]] ?? 1);
}
const seed = JSON.parse(readFileSync('data/latest.json', 'utf8'));
const keys = ['agent_index', 'frontier_agent', 'terminal_harness', 'swe_atlas_aa', 'cost_per_task', 'time_per_task', 'tokens_per_task'];
const backup = 'data/2026-10-10-agent-v1-5-archive.json';
if (!existsSync(backup)) writeFileSync(backup, JSON.stringify(seed.models.map(m => ({
  id: m.id, harness: m.harness, deepswe: m.deepswe, terminal_harness: m.terminal_harness,
  swe_atlas: m.swe_atlas, cost_per_task: m.cost_per_task, tokens_per_task: m.tokens_per_task
})), null, 2) + '\n');
const models = seed.models.map(model => {
  const selection = selections[model.id];
  let record;
  if (selection) {
    const [slug, harness, label] = selection;
    const matches = tables.get(slug).slice(1).filter(row => row[0] === harness && row[1] === label);
    assert.equal(matches.length, 1, `${model.id}: exact agent/model row`);
    const row = matches[0];
    const scores = Object.fromEntries(keys.map((key, i) => [key, number(row[i + 2])]));
    record = { id: model.id, sourceUrl: sourceBase + slug, agent: harness, modelVariant: label, scores,
      notes: model.id === 'qwen3-8-max-0902' ? 'AA labels this agent model Qwen3.8 Max without the 0902 suffix; the exact release suffix is unconfirmed.' : '' };
  } else {
    record = { id: model.id, sourceUrl: 'https://artificialanalysis.ai/agents/coding-agents', agent: null, modelVariant: null,
      scores: Object.fromEntries(keys.map(key => [key, null])), notes: 'No matching current v2.0 configuration was found in the checked model-variant tables. This does not imply that the model was never tested.' };
  }
  Object.assign(model, record.scores, { harness: record.agent ? `${record.agent} / ${record.modelVariant}` : null });
  return record;
});
writeFileSync('data/2026-10-28-agent-v2-benchmarks.json', JSON.stringify({ checkedDate: '2026-10-28', version: '2.0', methodologyUrl: 'https://artificialanalysis.ai/methodology/coding-agents-benchmarking', models }, null, 2) + '\n');
writeFileSync('data/latest.json', JSON.stringify(seed, null, 2) + '\n');
console.log(`Updated ${models.filter(m => m.agent).length} matching configurations; ${models.filter(m => !m.agent).length} without a current matching result.`);
