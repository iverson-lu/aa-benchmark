import { type Model } from './shared';

export interface ModelFamily {
  id: string;
  name: string;
  // Explicit newest-first order: never infer release order from data_date,
  // scores, NEW tags, or strings such as "6.1" and "6".
  versions: readonly string[];
  keepVisible?: readonly string[];
}
export const modelFamilies: readonly ModelFamily[] = [
  { id: 'gpt-astra', name: 'GPT Astra', versions: ['gpt-6-3-astra', 'gpt-6-2-astra', 'gpt-6-astra'] },
  { id: 'gpt-sol', name: 'GPT Sol', versions: ['gpt-6-2-sol', 'gpt-6-1-sol', 'gpt-6-sol', 'gpt-5-6-sol'] },
  { id: 'gpt-luna', name: 'GPT Luna', versions: ['gpt-6-luna', 'gpt-5-6-luna'] },
  { id: 'claude-opus', name: 'Claude Opus', versions: ['claude-opus-5-5', 'claude-opus-5'] },
  { id: 'claude-sonnet', name: 'Claude Sonnet', versions: ['claude-sonnet-5-5', 'claude-sonnet-5'] },
  { id: 'claude-fable', name: 'Claude Fable', versions: ['claude-fable-5-2', 'claude-fable-5-1'] },
  { id: 'kimi-k3', name: 'Kimi K3', versions: ['kimi-k3-1-pro', 'kimi-k3'] },
  { id: 'muse-ember', name: 'Muse Ember', versions: ['muse-ember-1-1', 'muse-ember'] },
  { id: 'mistral', name: 'Mistral', versions: ['mistral-5-0-flash', 'mistral-large-4'] },
  { id: 'qwen-max', name: 'Qwen Max', versions: ['qwen4-max', 'qwen3-8-max-0902'] },
  { id: 'deepseek-v4-1-flash', name: 'DeepSeek V4.1 Flash', versions: ['deepseek-v4-1-flash-1214', 'deepseek-v4-1-flash-1017', 'deepseek-v4-1-flash'] }
];
const familyByModel = new Map(modelFamilies.flatMap(family => family.versions.map(id => [id, family] as const)));
export function modelFamily(model: Model): ModelFamily {
  // Unconfigured models remain independent, visible entries. Different product
  // lines (Astra/Terra, Argon/Flash, Pro/Flash, etc.) are not implicitly merged.
  return familyByModel.get(model.id) ?? { id: model.id, name: model.name, versions: [model.id] };
}
const historyOnly = new Set([
  'qwen3-8-27b-xhigh', 'gemini-4-argon', 'gemini-4-hydrogen',
  'muse-wonder', 'muse-spark-1-3-max'
]);
export function defaultModels(models: Model[]): Model[] {
  const present = new Set(models.map(model => model.id));
  const latest = new Set(models.map(model => modelFamily(model).versions.find(id => present.has(id))!));
  // Preserve the benchmark table's existing order and closed/open grouping.
  return models.filter(model => !historyOnly.has(model.id) &&
    (latest.has(model.id) || modelFamily(model).keepVisible?.includes(model.id)));
}
