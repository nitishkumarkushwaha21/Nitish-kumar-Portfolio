import { content } from "@/content";

/** Shown only while `profile.isSample` is true — a reminder that can't be forgotten in production. */
export function SampleBanner() {
  if (!content.profile.isSample) return null;
  return (
    <div className="border-b border-border bg-accent-soft">
      <p className="container-page py-1.5 text-center font-mono text-[11px] text-accent-text">
        Sample content — edit <code>src/content/*</code> and set <code>profile.isSample = false</code>
      </p>
    </div>
  );
}
