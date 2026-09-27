import type { Theme } from "@/lib/theme";

export type Tone = "default" | "muted" | "accent" | "ok" | "err" | "warn";
/** A run of styled text; `href` makes it a link. */
export type Token = { text: string; tone?: Tone; href?: string };
export type Line = Token[];

export type ParsedArgs = {
  /** Positional arguments after the command name. */
  _: string[];
  /** --flag value / --flag=value / bare --flag (→ true). */
  flags: Record<string, string | true>;
};

export interface TerminalContext {
  print: (...lines: (string | Line)[]) => void;
  clear: () => void;
  open: (url: string) => void;
  navigate: (path: string) => void;
  setTheme: (theme: Theme) => void;
  close: () => void;
  copy: (text: string) => Promise<void>;
  history: () => readonly string[];
  commands: readonly Command[];
}

export interface ArgSpec {
  name: string;
  description?: string;
  required?: boolean;
  /** Completion + validation candidates, usually derived from content. */
  options?: () => readonly string[];
}

export interface FlagSpec {
  name: string; // without dashes
  description?: string;
  options?: () => readonly string[];
}

export interface Command {
  name: string;
  aliases?: readonly string[];
  description: string;
  args?: readonly ArgSpec[];
  flags?: readonly FlagSpec[];
  /** Hide from `help` (e.g. easter eggs). */
  hidden?: boolean;
  run: (ctx: TerminalContext, args: ParsedArgs) => void | Promise<void>;
}

/** Identity helper so a command object gets full type-checking at its definition. */
export const defineCommand = (c: Command) => c;
