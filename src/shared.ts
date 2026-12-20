export const metrics = [
  { key: 'intelligence', label: 'AA Intelligence', unit: '(v5.1)', group: 'aa', lower: false, description: 'Artificial Analysis Intelligence Index v5.1: nine evaluations across Knowledge Work, Coding, Science, and General, each category weighted 25%. Scores are not directly comparable with v4.3.2. Higher is better.' },
  { key: 'briefcase', label: 'AA-Briefcase v1.1', unit: 'Elo · Work · 15%', group: 'model', lower: false, description: 'Realistic knowledge-work projects, scored using pairwise Elo. Weight in AA Intelligence v5.1: 15%.' },
  { key: 'automation', label: 'AutomationBench-AA 1.5', unit: '% · Work · 5%', group: 'model', lower: false, description: 'Measures whether a model can complete multi-step workflows across simulated business apps using tools.' },
  { key: 'gdp_pdf', label: 'GDP.pdf v1.1', unit: '% · Work · 5%', group: 'model', lower: false, description: 'Reasoning over long professional PDFs, with rubric-based all-pass grading. Weight in AA Intelligence v5.1: 5%.' },
  { key: 'frontier_code', label: 'FrontierCode-AA 2.0', unit: '% · Coding · 15%', group: 'model', lower: false, description: 'Repository changes graded with tests and merge-quality rubrics. Weight in AA Intelligence v5.1: 15%.' },
  { key: 'terminal_model', label: 'Terminal-Bench 4.1', unit: 'Standard harness (%)', group: 'model', lower: false, description: 'Model evaluated using the standardized mini-swe-agent harness. This is not a harness-free test. Weight in AA Intelligence v5.1: 10%.' },
  { key: 'terminal_science', label: 'Terminal-Bench-Science 0.1', unit: '% · Science · 15%', group: 'model', lower: false, description: 'Scientific research tasks completed in a terminal, verified with tests. Weight in AA Intelligence v5.1: 15%.' },
  { key: 'frontier_physics', label: 'FrontierPhysics', unit: '% · Science · 10%', group: 'model', lower: false, description: 'Agentic research tasks in frontier physics. Weight in AA Intelligence v5.1: 10%.' },
  { key: 'omniscience', label: 'AA-Omniscience v1.1', unit: 'Index · General · 15%', group: 'model', lower: false, description: 'Published factual-reliability index; negative values are valid. AA v5.1 uses accuracy (10%) and non-hallucination rate (5%) separately, not this displayed index directly.' },
  { key: 'hle_diamond', label: 'HLE-Diamond', unit: '% · General · 10%', group: 'model', lower: false, description: 'Refined 1,000-question Humanity’s Last Exam subset with text and image questions. Not comparable with legacy HLE. Weight in AA Intelligence v5.1: 10%.' },
  { key: 'hle', label: 'HLE (Legacy)', unit: '(%)', group: 'legacy', lower: false, description: 'Original Humanity’s Last Exam. Historical result, excluded from AA v5.1; not HLE-Diamond.' },
  { key: 'gdpval', label: 'GDPval-AA v2.1', unit: 'Legacy · Elo', group: 'legacy', lower: false, description: 'Historical professional-work evaluation, excluded from AA v5.1.' },
  { key: 'scicode', label: 'SciCode (Legacy)', unit: '(%)', group: 'legacy', lower: false, description: 'Historical scientific programming evaluation, excluded from AA v5.1.' },
  { key: 'deepswe', label: 'DeepSWE v1.1 (Legacy)', unit: '(%)', group: 'legacy', lower: false, description: 'Historical v1.5 Agent evaluation, excluded from Coding Agent Index v2.1.' },
  { key: 'swe_atlas', label: 'SWE-Atlas-QnA (Legacy)', unit: '(%)', group: 'legacy', lower: false, description: 'Historical repository Q&A result using the previous grading setup; not the v2.1 AA-adjusted evaluation.' },
  { key: 'agent_index', label: 'AA Coding Agent Index', unit: 'v2.1 · Published', group: 'agent', lower: false, description: 'Official displayed Coding Agent Index v2.1 for the selected agent/model configuration. Rounded display scores can differ from recomputation.' },
  { key: 'frontier_agent', label: 'FrontierCode-AA 2.0', unit: 'Harness (%)', group: 'agent', lower: false, description: 'Real repository changes tested in the selected coding agent. One third of Coding Agent Index v2.1. Uses the selected coding-agent harness.' },
  { key: 'terminal_harness', label: 'Terminal-Bench 4.1', unit: 'Harness (%)', group: 'agent', lower: false, description: 'Pass rate for the complete coding-agent setup on terminal tasks; results reflect both the model and its agent tools.' },
  { key: 'swe_atlas_aa', label: 'SWE-Atlas-QnA-AA', unit: 'Harness (%)', group: 'agent', lower: false, description: 'Repository Q&A with AA-adjusted grading. One third of Coding Agent Index v2.1; not interchangeable with legacy SWE-Atlas-QnA.' },
  { key: 'tokens_per_task', label: 'Tokens / Task', unit: 'Avg total', group: 'agent', lower: true, description: 'Average tokens used by the coding agent to complete a task. Lower means less token use, not necessarily better task quality.' },
  { key: 'cost_per_task', label: 'Cost / Task', unit: 'Avg API cost', group: 'agent', lower: true, description: 'Average model API cost for one coding-agent task in Artificial Analysis’s evaluation. Lower is cheaper.' },
  { key: 'time_per_task', label: 'Time / Task', unit: 'Avg wall time', group: 'agent', lower: true, description: 'Average wall-clock time per task for the recorded agent configuration. Stored in seconds and displayed in minutes or hours.' }
] as const;
export type MetricKey = typeof metrics[number]['key'];
export interface Provenance {
  source?: string; sourceUrl?: string; methodologyUrl?: string;
  date?: string; checkedDate?: string; benchmark?: string; harness?: string; effort?: string;
  status?: 'Published' | 'Not tested' | 'Not published' | 'N/A' | 'Pending' | 'Previous gen' | 'Estimated';
  notes?: string;
}
export type MetricValue = number | null | (Provenance & { value: number | null });
export type DataKey = MetricKey | 'input_price' | 'output_price' | 'harness';
export type Model = Record<MetricKey, MetricValue> & {
  id: string; name: string; provider_id: string; provider: string; icon_key: string;
  model_type: 'closed' | 'open'; input_price: number | null; output_price: number | null;
  harness: string | null; tag: string | null; note: string | null;
  display_order: number; data_date: string;
  provenance?: Partial<Record<DataKey, Provenance>>;
  snapshotVersion?: '4.3.2';
};
export interface Snapshot { models: Model[]; dataDate: string | null; legacyModels?: Model[] }
