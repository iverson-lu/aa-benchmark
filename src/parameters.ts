import data from '../data/open-parameters.json';
import { element } from './dom';

// Counts in billions. A is the number active per generated token.
const sizes: Record<string, { total: number; active: number | null; url: string; note?: string }> = data;

export function parameterLabel(id: string) {
  const size = sizes[id];
  if (!size) return '';
  const total = size.total >= 1000 ? `${size.total / 1000}T` : `${size.total}B`;
  return size.active === null ? `${total} · Dense` : `${total}-A${size.active}B · MoE`;
}

export function appendParameters(parent: HTMLElement, id: string) {
  const size = sizes[id];
  if (!size) return;
  const link = element('a', 'parameter-count', parameterLabel(id));
  link.href = size.url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.title = [
    `${size.total} billion parameters.`,
    size.active === null ? 'Dense architecture.' : `${size.active} billion active per generated token.`,
    size.note, 'View model card on Hugging Face.'
  ].filter(Boolean).join(' ');
  link.addEventListener('click', event => event.stopPropagation());
  parent.append(link);
}
