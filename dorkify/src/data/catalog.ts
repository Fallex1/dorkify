import operators from './operators.json';
import quickPicks from './quickPicks.json';
import type { OperatorDef } from '../types/schema';

export const OPERATORS = operators as OperatorDef[];
export const BUILDER_OPERATORS = OPERATORS.filter((operator) => operator.builder);
export const OPERATOR_GROUPS: string[] = Array.from(
  new Set(OPERATORS.map((operator) => operator.group))
);

export const QUICK_PICKS = quickPicks as Record<
  string,
  { label: string; options: string[] }
>;

export const operatorLabel = (id: string): string =>
  OPERATORS.find((operator) => operator.id === id)?.label ?? id;
