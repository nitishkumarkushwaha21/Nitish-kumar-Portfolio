import "server-only";
import { unstable_cache } from "next/cache";
import type { Integration, IntegrationResult } from "./types";

const TIMEOUT_MS = 6000;

/**
 * Fetch through the Next data cache with `revalidate`, falling back to the
 * provider's static snapshot on any error (network, timeout, schema drift,
 * missing credentials). The page never breaks; the label says which you got.
 */
export async function runIntegration<C, D>(
  integration: Integration<C, D>,
  config: C | undefined,
): Promise<IntegrationResult<D>> {
  const fallback = (reason: string): IntegrationResult<D> => ({
    id: integration.id,
    label: integration.label,
    status: "fallback",
    updatedAt: integration.fallbackAsOf,
    reason,
    data: integration.fallback,
  });

  if (!config) return fallback("not configured in profile.ts");

  const cached = unstable_cache(
    async (): Promise<IntegrationResult<D>> => {
      try {
        const data = await integration.fetch(config, AbortSignal.timeout(TIMEOUT_MS));
        return { id: integration.id, label: integration.label, status: "live", updatedAt: new Date().toISOString(), data };
      } catch (error) {
        const reason = error instanceof Error ? error.message : String(error);
        console.warn(`[integrations:${integration.id}] using fallback — ${reason}`);
        return fallback(reason);
      }
    },
    ["integration", integration.id, `v${integration.version ?? 1}`, JSON.stringify(config)],
    { revalidate: integration.revalidate, tags: [`integration:${integration.id}`] },
  );
  return cached();
}
