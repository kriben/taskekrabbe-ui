import { useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import type { FieldInfo } from '../types';

/** Human-readable labels for JSON Schema constraint keys. */
const CONSTRAINT_LABELS: Record<string, string> = {
  minimum: 'Min',
  maximum: 'Max',
  exclusiveMinimum: 'Min (exclusive)',
  exclusiveMaximum: 'Max (exclusive)',
  multipleOf: 'Multiple of',
  minLength: 'Min length',
  maxLength: 'Max length',
  pattern: 'Pattern',
  minItems: 'Min items',
  maxItems: 'Max items',
  uniqueItems: 'Unique items',
  enum: 'Allowed values',
};

function formatConstraintValue(key: string, value: unknown): string {
  if (key === 'enum' && Array.isArray(value)) {
    return value.map((v) => String(v)).join(', ');
  }
  if (key === 'uniqueItems') {
    return value ? 'yes' : 'no';
  }
  return String(value);
}

function TooltipContent({ field }: { field: FieldInfo }) {
  const { description, constraints, examples } = field;
  return (
    <>
      {description && <div style={{ marginBottom: constraints || examples ? 6 : 0 }}>{description}</div>}
      {constraints && (
        <div style={{ marginBottom: examples ? 6 : 0 }}>
          {Object.entries(constraints).map(([k, v]) => (
            <div key={k} style={{ color: '#94a3b8' }}>
              <span style={{ color: '#cbd5e1' }}>{CONSTRAINT_LABELS[k] || k}:</span>{' '}
              {formatConstraintValue(k, v)}
            </div>
          ))}
        </div>
      )}
      {examples && (
        <div style={{ color: '#94a3b8' }}>
          <span style={{ color: '#cbd5e1' }}>Examples:</span>{' '}
          {examples.map((e) => JSON.stringify(e)).join(', ')}
        </div>
      )}
    </>
  );
}

export function FieldTooltip({ field, children }: { field: FieldInfo; children: ReactNode }) {
  const { description, constraints, examples } = field;
  const hasContent = !!(description || constraints || examples);

  if (!hasContent) {
    return <>{children}</>;
  }

  const [visible, setVisible] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const ref = useRef<HTMLDivElement>(null);

  const show = () => {
    if (ref.current) {
      const rect = ref.current.getBoundingClientRect();
      setPos({ top: rect.top - 6, left: rect.left });
    }
    setVisible(true);
  };

  return (
    <div
      ref={ref}
      onMouseEnter={show}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible &&
        createPortal(
          <div
            style={{
              position: 'fixed',
              top: pos.top,
              left: pos.left,
              transform: 'translateY(-100%)',
              padding: '8px 10px',
              background: '#1e293b',
              color: '#f1f5f9',
              borderRadius: 6,
              fontSize: 11,
              lineHeight: 1.5,
              whiteSpace: 'pre-wrap',
              zIndex: 10000,
              minWidth: 180,
              maxWidth: 280,
              boxShadow: '0 4px 12px rgba(0,0,0,0.25)',
              pointerEvents: 'none',
            }}
          >
            <TooltipContent field={field} />
          </div>,
          document.body,
        )}
    </div>
  );
}
