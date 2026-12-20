import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { load } from 'cheerio';

// Explicit model/effort/harness selection; never take the top representative row.
const selections = {
  'mai-code-2-1': ['copilot-cli-vs-claude-code', 'GitHub Copilot', 'MAI Code 2.1 (Max)'],
  'muse-glimmer-1-5': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Glimmer 1.5 (Xhigh)'],
  'gpt-6-3-astra': ['claude-code-vs-codex', 'Codex', 'GPT-6.3 Astra (Max)'],
  'gemini-helium': ['antigravity-cli-vs-claude-code', 'Antigravity CLI', 'Gemini Helium (Xhigh)'],
  'muse-wonder-full': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Wonder Full (Max)'],
  'muse-ember-1-1': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Ember 1.1 (Max)'],
  'deepseek-v4-1-flash-1017': ['deepseek-harness-vs-claude-code', 'DSH', 'DeepSeek V4.1 Flash 1017 (Max)'],
  'mistral-5-0-flash': ['mistral-vibe-vs-claude-code', 'Mistral Vibe', 'Mistral 5 Flash (Max)'],
  'mistral-large-4': ['mistral-vibe-vs-claude-code', 'Mistral Vibe', 'Mistral Large 4 (High)'],
  'gemini-4-neon': ['antigravity-cli-vs-claude-code', 'Antigravity CLI', 'Gemini 4 Neon (Xhigh)'],
  'deepseek-v4-1-flash-1214': ['deepseek-harness-vs-claude-code', 'DSH', 'DeepSeek V4.1 Flash 1214 (Max)'],
  'claude-fable-5-2': ['claude-code-vs-codex', 'Claude Code', 'Claude Fable 5.2 (Max, Default Fallback)'],
  'claude-opus-5-5': ['claude-code-vs-codex', 'Claude Code', 'Claude Opus 5.5 (Max, Default Fallback)'],
  'claude-sonnet-5-5': ['claude-code-vs-codex', 'Claude Code', 'Claude Sonnet 5.5 (Max, Default Fallback)'],
  'claude-haiku-5-5': ['claude-code-vs-codex', 'Claude Code', 'Claude Haiku 5.5 (Max)'],
  'claude-fable-5-1': ['claude-code-vs-codex', 'Claude Code', 'Claude Fable 5.1 (Max, Default Fallback)'],
  'gpt-6-astra': ['claude-code-vs-codex', 'Codex', 'GPT-6 Astra (Max)'],
  'gpt-6-2-astra': ['claude-code-vs-codex', 'Codex', 'GPT-6.2 Astra (Max)'],
  'gpt-6-2-sol': ['claude-code-vs-codex', 'Codex', 'GPT-6.2 Sol (Max)'],
  'gpt-6-1-sol': ['claude-code-vs-codex', 'Codex', 'GPT-6.1 Sol (Max)'],
  'gpt-6-1-terra': ['claude-code-vs-codex', 'Codex', 'GPT-6.1 Terra (Max)'],
  'gpt-6-luna': ['claude-code-vs-codex', 'Codex', 'GPT-6 Luna (Max)'],
  'gemini-4-carbon': ['antigravity-cli-vs-claude-code', 'Antigravity CLI', 'Gemini 4 Carbon (High)'],
  'gemini-4-argon': ['antigravity-cli-vs-claude-code', 'Antigravity CLI', 'Gemini 4 Argon (High)'],
  'gemini-4-hydrogen': ['antigravity-cli-vs-claude-code', 'Antigravity CLI', 'Gemini 4 Hydrogen (Xhigh)'],
  'grok-4-7': ['grok-build-vs-claude-code', 'Grok Build', 'Grok 4.7 (Xhigh)'],
  'muse-spark-1-3-max': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Spark 1.3 (Max)'],
  'muse-wonder': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Wonder (Max)'],
  'muse-ember': ['muse-code-vs-claude-code', 'Muse Code', 'Muse Ember (Max)'],
  'qwen3-8-max-0902': ['claude-code-vs-kimi-code-cli', 'Claude Code', 'Qwen3.8 Max'],
  'kimi-k3-1-pro': ['claude-code-vs-kimi-code-cli', 'Kimi Code CLI', 'Kimi K3.1 Pro'],
  'glm-5-3': ['claude-code-vs-opencode', 'OpenCode', 'GLM-5.3 (Max)']
};
const sourceBase = 'https://artificialanalysis.ai/agents/coding-agents/comparisons/';
const benchmarkColumns = {
  'Index': 'agent_index',
  'FrontierCode-AA 2.0': 'frontier_agent',
  'Terminal-Bench 4.1': 'terminal_harness',
  'SWE-Atlas-QnA-AA': 'swe_atlas_aa',
  'Cost / Task': 'cost_per_task',
  'Time / Task': 'time_per_task',
  'Tokens / Task': 'tokens_per_task'
};
const tables = new Map();
await Promise.all([...new Set(Object.values(selections).map(s => s[0]))].map(async slug => {
  const response = await fetch(sourceBase + slug);
  assert.equal(response.status, 200, slug);
  const $ = load(await response.text());
  const table = $('table').toArray().map(t => $(t).find('tr').toArray().map(tr =>
    $(tr).find('th,td').toArray().map(td => $(td).text().trim())
  )).find(rows => rows[0]?.includes('Model'));
  const headers = table?.[0] ?? [];
  for (const column of ['Agent', 'Model', ...Object.keys(benchmarkColumns)]) {
    assert.equal(headers.filter(header => header === column).length, 1, `${slug}: ${column}`);
  }
  tables.set(slug, table.slice(1).map(row => Object.fromEntries(headers.map((header, index) => [header, row[index]]))));
}));
function number(text) {
  if (['', '-', '—', 'N/A'].includes(text)) return null;
  const match = text.match(/^\$?(\d+(?:\.\d+)?)([%KMhm]?)$/);
  assert.ok(match, `Unexpected number: ${text}`);
  return Number((Number(match[1]) * ({ K: 1e3, M: 1e6, h: 3600, m: 60 }[match[2]] ?? 1)).toFixed(6));
}
const seed = JSON.parse(readFileSync('data/latest.json', 'utf8'));
const keys = Object.values(benchmarkColumns);
const backup = 'data/2026-10-10-agent-v1-5-archive.json';
if (!existsSync(backup)) writeFileSync(backup, JSON.stringify(seed.models.map(m => ({
  id: m.id, harness: m.harness, deepswe: m.deepswe, terminal_harness: m.terminal_harness,
  swe_atlas: m.swe_atlas, cost_per_task: m.cost_per_task, tokens_per_task: m.tokens_per_task
})), null, 2) + '\n');
const checkedDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Shanghai' }).format(new Date());
const models = seed.models.map(model => {
  const selection = selections[model.id];
  let record;
  // AA lists this configuration on the full leaderboard only.
  if (model.id === 'glm-5-3-flash') {
    const previous = JSON.parse(readFileSync('data/agent-v2-benchmarks.json', 'utf8')).models.find(m => m.id === model.id);
    assert.ok(previous?.agent === 'OpenCode');
    return previous;
  }
  if (selection) {
    const [slug, harness, label] = selection;
    const matches = tables.get(slug).filter(row => row.Agent.toLowerCase() === harness.toLowerCase() && row.Model === label);
    assert.equal(matches.length, 1, `${model.id}: exact agent/model row`);
    const row = matches[0];
    const scores = Object.fromEntries(Object.entries(benchmarkColumns).map(([column, key]) => [key, number(row[column])]));
    record = { id: model.id, sourceUrl: sourceBase + slug, agent: harness, modelVariant: label, effort: row['Reasoning Effort'] || null, scores,
      notes: model.id === 'qwen3-8-max-0902' ? 'AA labels this agent model Qwen3.8 Max without the 0902 suffix; the exact release suffix is unconfirmed.'
        : model.id === 'gemini-4-hydrogen' ? 'Agent results use Xhigh reasoning; the model-side Intelligence Index results use High reasoning.' : '' };
  } else {
    record = { id: model.id, sourceUrl: 'https://artificialanalysis.ai/agents/coding-agents', agent: null, modelVariant: null, effort: null,
      scores: Object.fromEntries(keys.map(key => [key, null])), notes: 'No matching current v2.1 configuration was found in the checked model-variant tables. This does not imply that the model was never tested.' };
  }
  Object.assign(model, record.scores, { harness: record.agent ? `${record.agent} / ${record.modelVariant}` : null, data_date: checkedDate });
  if (record.agent) record.notes = [record.agent, record.modelVariant, record.notes].filter(Boolean).join(' · ');
  return { ...record, checkedDate };
});
writeFileSync('data/agent-v2-benchmarks.json', JSON.stringify({ checkedDate, version: '2.1', methodologyUrl: 'https://artificialanalysis.ai/methodology/coding-agents-benchmarking', models }, null, 2) + '\n');
writeFileSync('data/latest.json', JSON.stringify(seed, null, 2) + '\n');
console.log(`Updated ${models.filter(m => m.agent).length} matching configurations; ${models.filter(m => !m.agent).length} without a current matching result.`);
