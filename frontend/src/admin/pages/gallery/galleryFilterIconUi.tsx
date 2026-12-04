import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { Field, inputClass } from "../../components/AdminSectionLayout";

/** Symbols used on /gallery filter pills (stored in `icon_prefix`). */
export const GALLERY_FILTER_ICON_OPTIONS: {
  value: string;
  label: string;
}[] = [
  { value: "", label: "No icon" },
  { value: "✧", label: "Spark — All moments style" },
  { value: "⌂", label: "Home — Stays" },
  { value: "♧", label: "Club — Dining / Property" },
  { value: "◇", label: "Diamond — Celebrations" },
  { value: "⌁", label: "Signal — Experiences" },
  { value: "★", label: "Star" },
  { value: "◆", label: "Gem" },
  { value: "♡", label: "Heart" },
  { value: "✿", label: "Flower" },
  { value: "⊙", label: "Ring" },
];

export function galleryFilterIconLabel(value: string | null | undefined): string {
  if (!value?.trim()) return "—";
  return (
    GALLERY_FILTER_ICON_OPTIONS.find((o) => o.value === value)?.label ?? value
  );
}

export function GalleryFilterIconGlyph({
  symbol,
  className = "text-lg leading-none",
}: {
  symbol: string;
  className?: string;
}) {
  if (!symbol.trim()) {
    return <span className="text-xs text-[#8a8278]">—</span>;
  }
  return (
    <span className={className} aria-hidden>
      {symbol}
    </span>
  );
}

export function GalleryFilterIconSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const selected = GALLERY_FILTER_ICON_OPTIONS.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <Field label="Filter icon (shown before label on site)">
      <div className="relative" ref={rootRef}>
        <button
          type="button"
          className={`${inputClass} flex w-full items-center justify-between gap-3 text-left`}
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-haspopup="listbox"
        >
          <span className="flex min-w-0 items-center gap-3">
            <span
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#71803F]/25 bg-[#F5EEE1]/55 text-[#5F7138]"
              aria-hidden
            >
              <GalleryFilterIconGlyph symbol={value} />
            </span>
            <span className="truncate text-[#332C26]">
              {selected?.label ?? "Choose icon…"}
            </span>
          </span>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-[#8a8278] transition-transform ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden
          />
        </button>

        {open ? (
          <ul
            role="listbox"
            className="absolute z-[200] mt-1 max-h-[280px] w-full overflow-auto rounded-xl border border-[#EDE4D8] bg-white py-1 shadow-lg"
          >
            {GALLERY_FILTER_ICON_OPTIONS.map((opt) => {
              const selectedRow = opt.value === value;
              return (
                <li key={opt.label} role="option" aria-selected={selectedRow}>
                  <button
                    type="button"
                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors hover:bg-[#FAF7F2] ${
                      selectedRow ? "bg-[#F5EEE1]/80 font-medium" : ""
                    }`}
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#71803F]/20 bg-[#F5EEE1]/40 text-[#5F7138]"
                      aria-hidden
                    >
                      <GalleryFilterIconGlyph symbol={opt.value} />
                    </span>
                    <span className="text-[#332C26]">{opt.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>
    </Field>
  );
}