import { content } from "@/content";
import { CommandButtons } from "./command-buttons";
import { HeaderBar } from "./header-bar";
import { HomeSectionNav } from "./home-section-nav";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  const { profile, site } = content;
  // Tools hidden for now: put "tools" back after "ask" to show it again.
  const nav = (["ask", /* "tools", */ "resume", "contact"] as const).map((id) => ({
    id,
    label: site.sections[id].nav,
    href: site.sections[id].href,
  }));
  return (
    <header className="header-shell sticky top-0 z-40 border-b border-transparent bg-bg/75 backdrop-blur-md">
      <HeaderBar
        initials={profile.initials}
        name={profile.name}
        nav={nav}
        actions={
          <>
            <CommandButtons />
            <ThemeToggle />
          </>
        }
      />
      <HomeSectionNav />
    </header>
  );
}
