import { ICONS } from "@/lib/icons";

type Props = { name: string; w?: number; className?: string };

/** Antelope line icon (24px grid, stroke = currentColor). */
export function Icon({ name, w = 1.8, className }: Props) {
  const body = ICONS[name];
  if (!body) throw new Error(`Unknown icon: ${name}`);
  return (
    <i className={className ? `ic ${className}` : "ic"} aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={w}
        strokeLinecap="round"
        strokeLinejoin="round"
        dangerouslySetInnerHTML={{ __html: body }}
      />
    </i>
  );
}
