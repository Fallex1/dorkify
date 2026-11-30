import { BUILDER_OPERATORS, OPERATORS, OPERATOR_GROUPS, QUICK_PICKS } from '../data/catalog';
import type { ActiveOperator, OperatorDef, QueryWarning } from '../types/schema';
import { splitList } from '../engine/buildQuery';

interface OperatorPickerProps {
  operators: ActiveOperator[];
  warnings: QueryWarning[];
  onToggle: (id: string) => void;
  onValue: (id: string, value: string) => void;
  onPick: (id: string, option: string) => void;
  /** false inside the phone sheet: chips only */
  fields: boolean;
  idPrefix: string;
}

const slug = (value: string): string =>
  value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const OperatorPicker = ({
  operators,
  warnings,
  onToggle,
  onValue,
  onPick,
  fields,
  idPrefix,
}: OperatorPickerProps) => {
  const activeIds = new Set(operators.map((operator) => operator.id));

  const warningFor = (id: string): QueryWarning | undefined =>
    warnings.find(
      (warning) =>
        warning.operatorId === id &&
        (warning.code === 'EMPTY_OPERATOR_VALUE' ||
          warning.code === 'INVALID_OPERATOR_VALUE')
    );

  const fieldFor = (def: OperatorDef) => {
    const active = operators.find((operator) => operator.id === def.id);
    if (!active) return null;
    const picks = QUICK_PICKS[def.id];
    const chosen = new Set(splitList(active.value));
    const warning = warningFor(def.id);
    const hintId = `${idPrefix}-op-${def.id}-hint`;

    return (
      <div className="op-field" key={`field-${def.id}`}>
        <div className="op-field__top">
          <label className="op-field__label" htmlFor={`op-${def.id}`}>
            {def.inputLabel ?? def.description}
          </label>
          <code className="op-field__syntax" aria-hidden="true">
            {def.label}
          </code>
        </div>
        <input
          id={`op-${def.id}`}
          type="text"
          value={active.value}
          onChange={(event) => onValue(def.id, event.target.value)}
          placeholder={def.placeholder}
          autoComplete="off"
          spellCheck={false}
          aria-invalid={Boolean(warning)}
          aria-describedby={hintId}
        />
        {picks && (
          <div className="picks" role="group" aria-label={`${picks.label} shortcuts`}>
            {picks.options.map((option) => (
              <button
                key={option}
                type="button"
                className="pick"
                aria-pressed={chosen.has(option)}
                onClick={() => onPick(def.id, option)}
              >
                {option}
              </button>
            ))}
          </div>
        )}
        <p
          id={hintId}
          className={warning ? 'op-field__warn' : 'op-field__help'}
          role={warning ? 'alert' : undefined}
        >
          {warning ? warning.message : def.hint ?? def.description}
        </p>
      </div>
    );
  };

  return (
    <>
      {OPERATOR_GROUPS.map((group) => {
        const defs = BUILDER_OPERATORS.filter((operator) => operator.group === group);
        if (defs.length === 0) return null;
        const labelId = `${idPrefix}-group-${slug(group)}`;
        return (
          <div className="op-group" key={group} role="group" aria-labelledby={labelId}>
            <p className="op-group__label" id={labelId}>
              {group}
            </p>
            <div className="op-row">
              {defs.map((def) => {
                const active = activeIds.has(def.id);
                return (
                  <button
                    key={def.id}
                    type="button"
                    className="chip"
                    aria-pressed={active}
                    onClick={() => onToggle(def.id)}
                  >
                    <span className="chip__plus" aria-hidden="true">
                      {active ? '−' : '+'}
                    </span>
                    {def.label}
                    <span className="sr-only">
                      {`, ${def.description}`}
                    </span>
                  </button>
                );
              })}
            </div>
            {fields && OPERATORS.filter((def) => activeIds.has(def.id) && def.group === group).map(fieldFor)}
          </div>
        );
      })}
    </>
  );
};
