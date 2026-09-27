import type { Command, ParsedArgs } from "./types";

/** Split on whitespace, honouring "double" and 'single' quotes. */
export function tokenize(input: string): string[] {
  const out: string[] = [];
  const re = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(input))) out.push(m[1] ?? m[2] ?? m[3] ?? "");
  return out;
}

export function parseArgs(tokens: readonly string[]): ParsedArgs {
  const args: ParsedArgs = { _: [], flags: {} };
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    if (t.startsWith("--")) {
      const [k, v] = t.slice(2).split("=", 2) as [string, string | undefined];
      if (v !== undefined) args.flags[k] = v;
      else if (tokens[i + 1] && !tokens[i + 1]!.startsWith("--")) args.flags[k] = tokens[++i]!;
      else args.flags[k] = true;
    } else args._.push(t);
  }
  return args;
}

export function findCommand(commands: readonly Command[], name: string) {
  const n = name.toLowerCase();
  return commands.find((c) => c.name === n || c.aliases?.includes(n));
}

/** Classic two-row Levenshtein distance. */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j]! + 1, cur[j - 1]! + 1, prev[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[b.length]!;
}

/** Best "did you mean" candidate within a length-scaled threshold, or null. */
export function suggest(input: string, candidates: readonly string[]): string | null {
  const needle = input.toLowerCase();
  let best: { c: string; d: number } | null = null;
  for (const c of candidates) {
    const d = c.startsWith(needle) && needle.length >= 2 ? 0.5 : levenshtein(needle, c.toLowerCase());
    if (!best || d < best.d) best = { c, d };
  }
  const limit = Math.max(1, Math.floor(needle.length / 3) + 1);
  return best && best.d <= limit ? best.c : null;
}

const commonPrefix = (xs: readonly string[]) =>
  xs.reduce((p, x) => {
    let i = 0;
    while (i < p.length && i < x.length && p[i] === x[i]) i++;
    return p.slice(0, i);
  }, xs[0] ?? "");

export type Completion = { value: string; candidates: string[] };

/**
 * Tab completion. Completes the command name, then positional args and
 * `--flag` values from each spec's `options()`. A unique match completes
 * (with a trailing space); several extend to their common prefix and are
 * returned so the terminal can list them.
 */
export function complete(input: string, commands: readonly Command[]): Completion {
  const endsWithSpace = /\s$/.test(input);
  const tokens = tokenize(input);
  const current = endsWithSpace ? "" : (tokens.pop() ?? "");
  const head = tokens.join(" ");
  const join = (v: string, unique: boolean) => `${head ? `${head} ` : ""}${v}${unique ? " " : ""}`;

  let pool: readonly string[];
  if (tokens.length === 0) {
    pool = commands.filter((c) => !c.hidden).map((c) => c.name);
  } else {
    const cmd = findCommand(commands, tokens[0]!);
    if (!cmd) return { value: input, candidates: [] };
    const prev = tokens[tokens.length - 1]!;
    const flag = prev.startsWith("--") ? cmd.flags?.find((f) => f.name === prev.slice(2)) : undefined;
    if (flag) pool = flag.options?.() ?? [];
    else if (current.startsWith("-")) pool = (cmd.flags ?? []).map((f) => `--${f.name}`);
    else {
      const positional = parseArgs(tokens.slice(1))._.length;
      pool = cmd.args?.[positional]?.options?.() ?? [];
    }
  }

  const matches = pool.filter((p) => p.toLowerCase().startsWith(current.toLowerCase()));
  if (matches.length === 0) return { value: input, candidates: [] };
  if (matches.length === 1) return { value: join(matches[0]!, true), candidates: [] };
  const prefix = commonPrefix(matches);
  return { value: join(prefix.length > current.length ? prefix : current, false), candidates: matches };
}
