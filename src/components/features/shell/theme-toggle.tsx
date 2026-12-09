"use client";

import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleTheme, useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "light" ? "dark" : "light";
  return (
    <Button
      // Bordered like the Search button beside it, so the pair reads as one group and the header's right edge is visible.
      variant="secondary"
      size="icon-sm"
      className="text-fg-muted hover:text-fg"
      aria-label={theme ? `Switch to ${next} theme` : "Toggle theme"}
      onClick={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        toggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }}
    >
      {/* Icon choice is pure CSS, so server HTML never disagrees with the client. */}
      <Sun className="size-4 dark:hidden" aria-hidden="true" />
      <Moon className="hidden size-4 dark:block" aria-hidden="true" />
    </Button>
  );
}
