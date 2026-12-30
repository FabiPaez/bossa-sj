"use client";

import { useState, type FormEvent } from "react";
import type { z } from "zod";

type Field<T> = {
  name: keyof T & string;
  label: string;
  type?: "text" | "tel" | "checkbox";
  autoComplete?: string;
};

export function CustomerForm<T extends Record<string, string | boolean>>({
  fields, initial, schema, onSave, submitLabel = "Guardar cambios",
}: {
  fields: Field<T>[];
  initial: T;
  schema: z.ZodType<T>;
  onSave: (values: T) => Promise<void>;
  submitLabel?: string;
}) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map((field) => [
      field.name, field.type === "checkbox" ? form.has(field.name) : String(form.get(field.name) ?? ""),
    ]));
    const parsed = schema.safeParse(values);
    setMessage("");
    if (!parsed.success) {
      setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message])));
      return;
    }
    setErrors({});
    setPending(true);
    try {
      await onSave(parsed.data);
      setMessage("Cambios guardados.");
    } catch {
      setMessage("No se pudieron guardar los cambios. Intentá nuevamente.");
    } finally {
      setPending(false);
    }
  }

  return <form className="customer-form" onSubmit={submit} noValidate>
    {fields.map((field) => <div className="customer-field" key={field.name}>
      <label htmlFor={`customer-${field.name}`}>{field.label}</label>
      <input id={`customer-${field.name}`} name={field.name} type={field.type || "text"} autoComplete={field.autoComplete}
        defaultValue={field.type === "checkbox" ? undefined : String(initial[field.name] ?? "")}
        defaultChecked={field.type === "checkbox" ? Boolean(initial[field.name]) : undefined}
        aria-invalid={Boolean(errors[field.name])} aria-describedby={errors[field.name] ? `error-${field.name}` : undefined} />
      {errors[field.name] && <span id={`error-${field.name}`} className="field-error">{errors[field.name]}</span>}
    </div>)}
    <button className="solid-button" disabled={pending} type="submit">{pending ? "Guardando…" : submitLabel}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
