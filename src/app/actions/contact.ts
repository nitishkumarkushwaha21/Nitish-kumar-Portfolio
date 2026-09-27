"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { content } from "@/content";

const schema = z.object({
  name: z.string().trim().min(1, "Please add your name.").max(120, "That's a long name — 120 characters max."),
  email: z.email("That email address doesn't look right."),
  message: z.string().trim().min(10, "A little more detail? At least 10 characters.").max(5000, "5,000 characters max."),
  // Honeypot: invisible to people, irresistible to bots.
  website: z.string().max(0).optional(),
});

type Field = "name" | "email" | "message";
export type ContactState = {
  status: "idle" | "success" | "error";
  message?: string;
  fieldErrors?: Partial<Record<Field, string>>;
  values?: Partial<Record<Field, string>>;
};

// Best-effort throttle. Per server instance only — enough to blunt a naive loop,
// not a substitute for a real rate limiter (e.g. Upstash) if this gets abused.
const hits = new Map<string, number[]>();
const WINDOW_MS = 10 * 60_000;
const MAX_PER_WINDOW = 3;

function throttled(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(key, recent);
  return recent.length > MAX_PER_WINDOW;
}

export async function sendContact(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    message: String(formData.get("message") ?? ""),
    website: String(formData.get("website") ?? ""),
  };
  const values = { name: raw.name, email: raw.email, message: raw.message };
  const { profile } = content;

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    if (parsed.error.issues.some((i) => i.path[0] === "website")) return { status: "success", message: "Thanks — message received." };
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as Field;
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors, values };
  }

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (throttled(ip)) {
    return { status: "error", message: `Too many messages in a short time. Email ${profile.email} directly instead.`, values };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { status: "error", message: `Email delivery isn't configured on this deployment. Reach me at ${profile.email}.`, values };
  }

  const { name, email, message } = parsed.data;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Portfolio <onboarding@resend.dev>",
        to: [profile.email],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${message}\n\n— ${name} <${email}>`,
      }),
      cache: "no-store",
    });
    if (!res.ok) throw new Error(`Resend responded ${res.status}`);
  } catch (error) {
    console.error("[contact] delivery failed", error);
    return { status: "error", message: `Couldn't send right now. Please email ${profile.email} directly.`, values };
  }

  return { status: "success", message: "Thanks — your message is in my inbox. I'll reply soon." };
}
