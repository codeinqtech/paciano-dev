import { useCallback, useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { AdminImageUpload } from "../../components/MediaFileUploadZone";
import { apiRequest, apiUpload } from "../../../api/client";
import {
  Field,
  formTwoColPairedRowClass,
  inputClass,
  saveCardButtonClass,
} from "../../components/AdminSectionLayout";

/** Dining highlight / space cards: wider gap between rows on 2-column layouts. */
const diningAdminCardGridClass =
  "grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-10 items-start";
import type {
  DiningContentCms,
  DiningHighlightCms,
  DiningSpaceCms,
} from "@/hooks/useDiningPageContent";
import { notifyCmsUpdated } from "@/lib/cmsAutoRefresh";

type DiningPageTab = "hero" | "flavours" | "highlights" | "spaces";

const HIGHLIGHT_ICONS = [
  { value: "concierge-bell", label: "Service" },
  { value: "leaf", label: "Leaf" },
  { value: "mountain", label: "Mountain" },
  { value: "users", label: "Guests" },
  { value: "wine", label: "Wine" },
  { value: "sparkles", label: "Sparkles" },
  { value: "waves", label: "River" },
];

export function AdminDiningPageCmsTabs({
  tab,
}: {
  tab: DiningPageTab;
}) {
  const [loading, setLoading] = useState(true);
  const [heroSaving, setHeroSaving] = useState(false);
  const [flavoursSaving, setFlavoursSaving] = useState(false);
  const [heroBanner, setHeroBanner] = useState<File | null>(null);
  const [page, setPage] = useState<DiningContentCms["page"] | null>(null);
  const [highlights, setHighlights] = useState<DiningHighlightCms[]>([]);
  const [spaces, setSpaces] = useState<DiningSpaceCms[]>([]);
  const [highlightSaving, setHighlightSaving] = useState<number | null>(null);
  const [spaceSaving, setSpaceSaving] = useState<number | null>(null);
  const [spaceImages, setSpaceImages] = useState<Record<number, File | null>>(
    {},
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiRequest<{ data: DiningContentCms }>(
        "/admin/dining/page",
      );
      setPage(res.data.page);
      setHighlights(res.data.highlights ?? []);
      setSpaces(res.data.spaces ?? []);
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Could not load dining page");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const saveHero = async () => {
    if (!page) return;
    setHeroSaving(true);
    try {
      const fd = new FormData();
      fd.append("hero_eyebrow", page.hero_eyebrow ?? "");
      fd.append("hero_title_main", page.hero_title_main ?? "");
      fd.append("hero_title_accent", page.hero_title_accent ?? "");
      fd.append("hero_description", page.hero_description ?? "");
      if (heroBanner) fd.append("hero_banner", heroBanner);
      const res = await apiUpload<{ data: DiningContentCms["page"] }>(
        "/admin/dining/page/hero",
        fd,
      );
      setPage(res.data);
      setHeroBanner(null);
      notifyCmsUpdated();
      toast.success("Hero saved");
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setHeroSaving(false);
    }
  };

  const saveFlavours = async () => {
    if (!page) return;
    setFlavoursSaving(true);
    try {
      const res = await apiRequest<{ data: DiningContentCms["page"] }>(
        "/admin/dining/page/flavours",
        {
          method: "POST",
          body: JSON.stringify({
            flavours_eyebrow: page.flavours_eyebrow,
            flavours_title_main: page.flavours_title_main,
            flavours_title_accent: page.flavours_title_accent,
            flavours_description: page.flavours_description,
            spaces_heading: page.spaces_heading,
            spaces_subtitle: page.spaces_subtitle,
          }),
        },
      );
      setPage(res.data);
      notifyCmsUpdated();
      toast.success("Flavours & spaces heading saved");
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setFlavoursSaving(false);
    }
  };

  const saveHighlight = async (row: DiningHighlightCms) => {
    setHighlightSaving(row.id);
    try {
      const res = await apiRequest<{ data: DiningHighlightCms }>(
        `/admin/dining/highlights/${row.id}`,
        {
          method: "POST",
          body: JSON.stringify({
            title: row.title,
            description: row.description,
            icon_key: row.icon_key,
          }),
        },
      );
      setHighlights((list) =>
        list.map((h) => (h.id === row.id ? res.data : h)),
      );
      notifyCmsUpdated();
      toast.success("Highlight saved");
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setHighlightSaving(null);
    }
  };

  const saveSpace = async (row: DiningSpaceCms) => {
    setSpaceSaving(row.id);
    try {
      const fd = new FormData();
      fd.append("title", row.title ?? "");
      fd.append("short_description", row.short_description ?? "");
      fd.append("description", row.description ?? "");
      fd.append("features", JSON.stringify(row.features ?? []));
      const image = spaceImages[row.id];
      if (image) fd.append("image", image);
      const res = await apiUpload<{ data: DiningSpaceCms }>(
        `/admin/dining/spaces/${row.id}`,
        fd,
      );
      setSpaces((list) => list.map((s) => (s.id === row.id ? res.data : s)));
      setSpaceImages((f) => ({ ...f, [row.id]: null }));
      notifyCmsUpdated();
      toast.success(`${row.title} saved`);
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setSpaceSaving(null);
    }
  };

  if (loading || !page) {
    return (
      <div className="flex items-center gap-2 py-6 text-sm text-[#657067]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading dining page…
      </div>
    );
  }

  if (tab === "hero") {
    return (
      <div className="admin-card max-w-3xl rounded-2xl p-6">
        <AdminImageUpload
          title="Banner image"
          file={heroBanner}
          existingUrl={page.hero_banner_url}
          optional
          onFileChange={setHeroBanner}
        />
        <Field label="Eyebrow" required>
          <input
            className={inputClass}
            value={page.hero_eyebrow ?? ""}
            onChange={(e) =>
              setPage((p) => (p ? { ...p, hero_eyebrow: e.target.value } : p))
            }
          />
        </Field>
        <div className={formTwoColPairedRowClass}>
          <Field label="Title (main line)" required>
            <input
              className={inputClass}
              value={page.hero_title_main ?? ""}
              onChange={(e) =>
                setPage((p) =>
                  p ? { ...p, hero_title_main: e.target.value } : p,
                )
              }
            />
          </Field>
          <Field label="Title (accent)" required>
            <input
              className={inputClass}
              value={page.hero_title_accent ?? ""}
              onChange={(e) =>
                setPage((p) =>
                  p ? { ...p, hero_title_accent: e.target.value } : p,
                )
              }
            />
          </Field>
        </div>
        <Field label="Description" required>
          <textarea
            className={`${inputClass} min-h-[100px]`}
            value={page.hero_description ?? ""}
            onChange={(e) =>
              setPage((p) =>
                p ? { ...p, hero_description: e.target.value } : p,
              )
            }
          />
        </Field>
        <button
          type="button"
          disabled={heroSaving}
          onClick={saveHero}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white"
        >
          {heroSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save hero
        </button>
      </div>
    );
  }

  if (tab === "flavours") {
    return (
      <div className="admin-card max-w-3xl rounded-2xl p-6">
        <Field label="Flavours eyebrow" required>
          <input
            className={inputClass}
            value={page.flavours_eyebrow ?? ""}
            onChange={(e) =>
              setPage((p) =>
                p ? { ...p, flavours_eyebrow: e.target.value } : p,
              )
            }
          />
        </Field>
        <div className={formTwoColPairedRowClass}>
          <Field label="Section title" required>
            <input
              className={inputClass}
              value={page.flavours_title_main ?? ""}
              onChange={(e) =>
                setPage((p) =>
                  p ? { ...p, flavours_title_main: e.target.value } : p,
                )
              }
            />
          </Field>
          <Field label="Accent line" required>
            <input
              className={inputClass}
              value={page.flavours_title_accent ?? ""}
              onChange={(e) =>
                setPage((p) =>
                  p ? { ...p, flavours_title_accent: e.target.value } : p,
                )
              }
            />
          </Field>
        </div>
        <Field label="Intro text" required>
          <textarea
            className={`${inputClass} min-h-[88px]`}
            value={page.flavours_description ?? ""}
            onChange={(e) =>
              setPage((p) =>
                p ? { ...p, flavours_description: e.target.value } : p,
              )
            }
          />
        </Field>
        <hr className="my-6 border-[#EDE4D8]" />
        <Field label="Our Dining Spaces — heading" required>
          <input
            className={inputClass}
            value={page.spaces_heading ?? ""}
            onChange={(e) =>
              setPage((p) =>
                p ? { ...p, spaces_heading: e.target.value } : p,
              )
            }
          />
        </Field>
        <Field label="Our Dining Spaces — subtitle" required>
          <textarea
            className={`${inputClass} min-h-[72px]`}
            value={page.spaces_subtitle ?? ""}
            onChange={(e) =>
              setPage((p) =>
                p ? { ...p, spaces_subtitle: e.target.value } : p,
              )
            }
          />
        </Field>
        <button
          type="button"
          disabled={flavoursSaving}
          onClick={saveFlavours}
          className="inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white"
        >
          {flavoursSaving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save section copy
        </button>
      </div>
    );
  }

  if (tab === "highlights") {
    if (highlights.length === 0) {
      return (
        <div className="admin-card max-w-2xl rounded-2xl p-6 text-sm text-[#657067]">
          <p className="font-semibold text-[#332C26]">No highlight cards in the database</p>
          <p className="mt-2">
            This section is filled from{" "}
            <code className="text-xs">dining_highlight_items</code>. On the server,
            run{" "}
            <code className="text-xs">
              php artisan db:seed --class=DiningPageContentSeeder
            </code>{" "}
            (or deploy the latest migrations) once, then refresh this page.
          </p>
        </div>
      );
    }

    return (
      <div className={diningAdminCardGridClass}>
        {highlights.map((row, index) => (
          <div key={row.id} className="admin-card rounded-2xl p-6">
            <p className="mb-3 text-sm font-semibold text-[#332C26]">
              Highlight Card {index + 1}
            </p>
            <Field label="Title" required>
              <input
                className={inputClass}
                value={row.title ?? ""}
                onChange={(e) =>
                  setHighlights((list) =>
                    list.map((h) =>
                      h.id === row.id ? { ...h, title: e.target.value } : h,
                    ),
                  )
                }
              />
            </Field>
            <Field label="Description" required>
              <textarea
                className={`${inputClass} min-h-[72px]`}
                value={row.description ?? ""}
                onChange={(e) =>
                  setHighlights((list) =>
                    list.map((h) =>
                      h.id === row.id
                        ? { ...h, description: e.target.value }
                        : h,
                    ),
                  )
                }
              />
            </Field>
            <Field label="Icon">
              <select
                className={inputClass}
                value={row.icon_key ?? "leaf"}
                onChange={(e) =>
                  setHighlights((list) =>
                    list.map((h) =>
                      h.id === row.id ? { ...h, icon_key: e.target.value } : h,
                    ),
                  )
                }
              >
                {HIGHLIGHT_ICONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </Field>
            <button
              type="button"
              disabled={highlightSaving === row.id}
              onClick={() => saveHighlight(row)}
              className={saveCardButtonClass}
            >
              {highlightSaving === row.id ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save
            </button>
          </div>
        ))}
      </div>
    );
  }

  if (spaces.length === 0) {
    return (
      <div className="admin-card max-w-2xl rounded-2xl p-6 text-sm text-[#657067]">
        <p className="font-semibold text-[#332C26]">No dining spaces in the database</p>
        <p className="mt-2">
          Rows come from <code className="text-xs">dining_space_items</code>. Seed once
          on staging with{" "}
          <code className="text-xs">
            php artisan db:seed --class=DiningPageContentSeeder
          </code>
          , then reload.
        </p>
      </div>
    );
  }

  return (
    <div className={diningAdminCardGridClass}>
      {spaces.map((row, index) => (
        <div key={row.id} className="admin-card rounded-2xl p-6">
          <p className="mb-1 text-xs text-[#657067]">Slug: {row.slug}</p>
          <p className="mb-4 text-sm font-semibold text-[#332C26]">
            Dining spaces card {index + 1}
          </p>
          <AdminImageUpload
            title="Space photo"
            file={spaceImages[row.id] ?? null}
            existingUrl={row.image_url}
            optional
            onFileChange={(f) =>
              setSpaceImages((prev) => ({ ...prev, [row.id]: f }))
            }
          />
          <Field label="Title" required>
            <input
              className={inputClass}
              value={row.title ?? ""}
              onChange={(e) =>
                setSpaces((list) =>
                  list.map((s) =>
                    s.id === row.id ? { ...s, title: e.target.value } : s,
                  ),
                )
              }
            />
          </Field>
          <Field label="Short description" required>
            <textarea
              className={`${inputClass} min-h-[64px]`}
              value={row.short_description ?? ""}
              onChange={(e) =>
                setSpaces((list) =>
                  list.map((s) =>
                    s.id === row.id
                      ? { ...s, short_description: e.target.value }
                      : s,
                  ),
                )
              }
            />
          </Field>
          <Field label="Full description" required>
            <textarea
              className={`${inputClass} min-h-[100px]`}
              value={row.description ?? ""}
              onChange={(e) =>
                setSpaces((list) =>
                  list.map((s) =>
                    s.id === row.id
                      ? { ...s, description: e.target.value }
                      : s,
                  ),
                )
              }
            />
          </Field>
          {(row.features ?? []).map((feat, idx) => (
            <div key={idx} className="mb-3 flex gap-2">
              <select
                className={`${inputClass} w-36 shrink-0`}
                value={feat.icon_key ?? "leaf"}
                onChange={(e) =>
                  setSpaces((list) =>
                    list.map((s) => {
                      if (s.id !== row.id) return s;
                      const features = [...(s.features ?? [])];
                      features[idx] = {
                        ...features[idx],
                        icon_key: e.target.value,
                      };
                      return { ...s, features };
                    }),
                  )
                }
              >
                {HIGHLIGHT_ICONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <input
                className={inputClass}
                placeholder="Feature label"
                value={feat.label ?? ""}
                onChange={(e) =>
                  setSpaces((list) =>
                    list.map((s) => {
                      if (s.id !== row.id) return s;
                      const features = [...(s.features ?? [])];
                      features[idx] = {
                        ...features[idx],
                        label: e.target.value,
                      };
                      return { ...s, features };
                    }),
                  )
                }
              />
            </div>
          ))}
          <button
            type="button"
            disabled={spaceSaving === row.id}
            onClick={() => saveSpace(row)}
            className={saveCardButtonClass}
          >
            {spaceSaving === row.id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save space
          </button>
        </div>
      ))}
    </div>
  );
}