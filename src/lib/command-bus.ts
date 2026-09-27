/**
 * Tiny window-event bus so any component (server-rendered buttons included, via
 * a small client island) can open the palette or terminal without shared React
 * context — which would force the whole tree to become client components.
 */
export type CommandEvent = "palette:open" | "terminal:open" | "terminal:toggle";

export const emit = (event: CommandEvent) => window.dispatchEvent(new Event(event));

export function on(event: CommandEvent, handler: () => void) {
  window.addEventListener(event, handler);
  return () => window.removeEventListener(event, handler);
}
