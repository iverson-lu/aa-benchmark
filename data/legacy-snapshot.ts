import snapshot from './2026-10-10-v4-3-2-snapshot.json';
import { provenance } from './legacy-provenance';
import { metrics, type Model } from '../src/shared';

// Immutable original rows, including GPT-5.6 Terra rather than its successor.
export const legacyModels: Model[] = snapshot.models.map(model => {
  const provider = snapshot.providers.find(provider => provider.id === model.provider_id)!;
  return {
    ...Object.fromEntries(metrics.map(metric => [metric.key, null])), ...model,
    provider: provider.name, icon_key: provider.icon_key, snapshotVersion: '4.3.2',
    provenance: Object.fromEntries(Object.entries(provenance[model.id] ?? {}).filter(([key]) =>
      model[key as keyof typeof model] !== null && model[key as keyof typeof model] !== undefined
    ))
  } as Model;
});
