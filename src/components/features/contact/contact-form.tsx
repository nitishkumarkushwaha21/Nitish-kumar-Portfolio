"use client";

import { Check, Loader2, Send } from "lucide-react";
import { useActionState } from "react";
import { sendContact, type ContactState } from "@/app/actions/contact";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const initial: ContactState = { status: "idle" };

/** Server-action form: works without JavaScript; with JS it adds pending state and inline errors. */
export function ContactForm() {
  const [state, action, pending] = useActionState(sendContact, initial);
  const err = state.fieldErrors ?? {};

  if (state.status === "success") {
    return (
      <div role="status" className="flex h-full min-h-72 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface p-8 text-center">
        <span className="grid size-10 place-items-center rounded-full bg-ok-soft text-ok">
          <Check className="size-5" aria-hidden="true" />
        </span>
        <p className="font-medium">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="flex flex-col gap-4 rounded-xl border border-border bg-surface p-5 sm:p-6" aria-describedby={state.message ? "contact-status" : undefined}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id="name" label="Name" error={err.name}>
          <Input id="name" name="name" autoComplete="name" required defaultValue={state.values?.name} aria-invalid={!!err.name} aria-describedby={err.name ? "name-error" : undefined} />
        </Field>
        <Field id="email" label="Email" error={err.email}>
          <Input id="email" name="email" type="email" autoComplete="email" required defaultValue={state.values?.email} aria-invalid={!!err.email} aria-describedby={err.email ? "email-error" : undefined} />
        </Field>
      </div>
      <Field id="message" label="Message" error={err.message}>
        <Textarea id="message" name="message" required rows={5} defaultValue={state.values?.message} aria-invalid={!!err.message} aria-describedby={err.message ? "message-error" : undefined} />
      </Field>
      {/* Honeypot — hidden from people and assistive tech. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="website">Website</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p id="contact-status" role="status" aria-live="polite" className="text-sm text-err">
          {state.status === "error" ? state.message : ""}
        </p>
        <Button type="submit" variant="primary" disabled={pending} className="ml-auto">
          {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
          {pending ? "Sending…" : "Send message"}
        </Button>
      </div>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p id={`${id}-error`} className="text-xs text-err">
          {error}
        </p>
      )}
    </div>
  );
}
