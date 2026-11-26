import type { ReactNode } from "react";

type Base = {
  label: string;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
};

function Wrapper({ label, error, hint, required, children }: Base & { children: ReactNode }) {
  return (
    <label className={`admin-field ${error ? "has-error" : ""}`}>
      <span className="admin-label">
        {label} {required && <span className="admin-required">*</span>}
      </span>
      {children}
      {hint && !error && <small className="admin-hint">{hint}</small>}
      {error && <small className="admin-error">{error}</small>}
    </label>
  );
}

type TextProps = Base & {
  value: string | null | undefined;
  onChange: (value: string) => void;
  type?: "text" | "email" | "password" | "url" | "number" | "datetime-local";
  placeholder?: string;
  disabled?: boolean;
  maxLength?: number;
  autoComplete?: string;
};

export function TextField({ value, onChange, type = "text", placeholder, disabled, maxLength, autoComplete, ...base }: TextProps) {
  return (
    <Wrapper {...base}>
      <input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
        maxLength={maxLength}
        autoComplete={autoComplete}
        required={base.required}
      />
    </Wrapper>
  );
}

type AreaProps = Base & {
  value: string | null | undefined;
  onChange: (value: string) => void;
  rows?: number;
  placeholder?: string;
};

export function TextArea({ value, onChange, rows = 4, placeholder, ...base }: AreaProps) {
  return (
    <Wrapper {...base}>
      <textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        rows={rows}
        placeholder={placeholder}
        required={base.required}
      />
    </Wrapper>
  );
}

type SelectProps = Base & {
  value: string | null | undefined;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
  emptyLabel?: string;
};

export function SelectField({ value, onChange, options, emptyLabel, ...base }: SelectProps) {
  return (
    <Wrapper {...base}>
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value)}>
        {emptyLabel !== undefined && <option value="">{emptyLabel}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>{o.label}</option>
        ))}
      </select>
    </Wrapper>
  );
}
