import Link from "next/link";
import { PaletteHint } from "@/components/features/shell/command-buttons";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70vh] flex-col items-start justify-center py-24">
      <p className="eyebrow">404</p>
      <h1 className="mt-3 text-h1 font-semibold">Nothing at this route.</h1>
      <p className="mt-4 font-mono text-sm text-fg-muted">GET {"<this path>"} → 404 Not Found</p>
      <div className="mt-8 flex flex-wrap gap-2">
        <Button asChild variant="primary">
          <Link href="/">Back home</Link>
        </Button>
        <PaletteHint label="Search instead" />
      </div>
    </div>
  );
}
