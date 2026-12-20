import { metrics, type MetricKey } from './shared';
import { capabilityKeys } from './analysis';
export type ColumnKey = 'name' | 'provider' | 'price' | 'harness' | 'delta' | 'value' | MetricKey;
const info = ['name', 'provider', 'price'] as const;
export const views = {
  overview: { label: 'Overview', columns: [...info, 'intelligence', 'briefcase', 'hle_diamond', 'terminal_model', 'harness', 'agent_index', 'terminal_harness'] },
  capability: { label: 'Model Capability', columns: [...info, 'intelligence', ...capabilityKeys] },
  agent: { label: 'Agent', columns: ['name', 'provider', 'harness', 'agent_index', 'frontier_agent', 'terminal_harness', 'swe_atlas_aa'] },
  efficiency: { label: 'Cost Efficiency', columns: [...info, 'intelligence', 'frontier_agent', 'terminal_harness', 'tokens_per_task', 'cost_per_task', 'value'] },
  all: { label: 'All', columns: [...info, ...metrics.filter(metric => metric.group !== 'legacy').flatMap<ColumnKey>(metric => metric.key === 'agent_index' ? ['harness', metric.key] : [metric.key])] },
  legacy: { label: 'Legacy · v4.3.2 · All columns', columns: [...info, 'intelligence', 'hle', 'gdpval', 'automation', 'scicode', 'terminal_model', 'harness', 'deepswe', 'terminal_harness', 'swe_atlas', 'tokens_per_task', 'cost_per_task'] }
} satisfies Record<string, { label: string; columns: ColumnKey[] }>;
export type ViewKey = keyof typeof views;
export function validView(value: string | null): ViewKey { return value && Object.hasOwn(views, value) ? value as ViewKey : 'overview'; }
export function column(key: ColumnKey, legacy = false): { label: string; unit: string; group: string; description: string } {
  const metric = metrics.find(metric => metric.key === key);
  if (legacy && metric) return {
    ...metric,
    label: metric.label.replace(' (Legacy)', ''),
    unit: key === 'intelligence' ? '(v4.3.2)' : key === 'gdpval' ? '(Elo)' : key === 'terminal_model' ? 'Model (%)' : metric.unit,
    group: ['deepswe', 'swe_atlas'].includes(key) ? 'agent' : metric.group === 'legacy' ? 'model' : metric.group,
    description: 'Archived 2026-10-10 result from Intelligence Index v4.3.2 / Coding Agent Index v1.5. Historical snapshot; not a current score.'
  };
  if (metric) return metric;
  return {
    name: { label: 'Model', unit: '', group: 'meta', description: 'The model version evaluated.' },
    provider: { label: 'Provider', unit: '', group: 'meta', description: 'The organization that provides the model.' },
    price: { label: 'Price', unit: 'USD / 1M · Input / Output', group: 'meta', description: 'Published API price per million input and output tokens. Actual task cost also depends on how many tokens are used.' },
    harness: { label: 'Agent Harness', unit: '', group: 'agent', description: 'The coding-agent application and configuration used for the agent benchmark results.' },
    delta: { label: 'Harness Δ', unit: 'Terminal-Bench · pts', group: 'agent', description: 'Agent Terminal-Bench score minus the standardized mini-swe-agent score, in percentage points, where both are available. Configurations may differ.' },
    value: { label: 'Value Index', unit: 'Internal · 0–100', group: 'agent', description: 'Internal cost efficiency based on the recomputed Coding Agent Index v2.1 divided by Agent Cost / Task. Scaled against the full snapshot; not an AA benchmark.' }
  }[key as 'name' | 'provider' | 'price' | 'harness' | 'delta' | 'value'];
}
