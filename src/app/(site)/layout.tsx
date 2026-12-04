import type { ReactNode } from "react";
import { CaseStudyLayer } from "@/components/features/case-study/case-study-layer";
import { CommandCenter } from "@/components/features/shell/command-center";
import { SampleBanner } from "@/components/features/shell/sample-banner";
import { SiteFooter } from "@/components/features/shell/site-footer";
import { SiteHeader } from "@/components/features/shell/site-header";

/** Shared chrome for every public route. Page files only compose their own screen. */
export default function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <SampleBanner />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="outline-none">
        {children}
      </main>
      <SiteFooter />
      <CaseStudyLayer />
      <CommandCenter />
    </>
  );
}
