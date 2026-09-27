import {
  ChartLine,
  Cloud,
  CodeXml,
  Cpu,
  Database,
  FileText,
  Globe,
  LayoutTemplate,
  Mail,
  Server,
  Shield,
  Sparkles,
  Terminal,
  Trophy,
  type LucideProps,
} from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import type { IconKey } from "@/content/schema";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

// Lucide dropped brand marks; these three are drawn from the brands' official simple glyphs.
function GitHubMark({ size = 16, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5Z" />
    </svg>
  );
}

function LinkedInMark({ size = 16, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...props}>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  );
}

function XMark({ size = 16, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true" {...props}>
      <path d="M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.4l-5.8-7.58-6.63 7.58H.49l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.48 3.24H4.3l13.31 17.41Z" />
    </svg>
  );
}

const lucide = (C: ComponentType<LucideProps>) =>
  function LucideIcon({ size = 16, ...props }: IconProps) {
    return <C size={size} strokeWidth={1.75} aria-hidden="true" {...(props as LucideProps)} />;
  };

const icons: Record<IconKey, ComponentType<IconProps>> = {
  github: GitHubMark,
  linkedin: LinkedInMark,
  x: XMark,
  mail: lucide(Mail),
  globe: lucide(Globe),
  file: lucide(FileText),
  code: lucide(CodeXml),
  terminal: lucide(Terminal),
  layout: lucide(LayoutTemplate),
  server: lucide(Server),
  database: lucide(Database),
  cloud: lucide(Cloud),
  cpu: lucide(Cpu),
  sparkles: lucide(Sparkles),
  shield: lucide(Shield),
  chart: lucide(ChartLine),
  trophy: lucide(Trophy),
};

/** Renders an icon named in content config. Decorative by default (aria-hidden). */
export function Icon({ name, ...props }: IconProps & { name: IconKey }) {
  const C = icons[name];
  return <C {...props} />;
}
