import "server-only";
import { profile as rawProfile } from "@/content/profile";
import type { Profile } from "@/content/schema";
import { github } from "./github";
import { leetcode } from "./leetcode";
import { runIntegration } from "./run";

/**
 * The registry. Adding a provider = one file exporting `defineIntegration({...})`
 * plus one line here mapping it to its config in profile.ts.
 */
// Widened to the schema type so removing a provider from profile.ts is not a type error.
const profile: Profile = rawProfile;

export const getLeetCode = () => runIntegration(leetcode, profile.integrations.leetcode);
export const getGitHub = () => runIntegration(github, profile.integrations.github);

export type { IntegrationResult } from "./types";
export type { LeetCodeData } from "./leetcode";
export type { GitHubData } from "./github";
