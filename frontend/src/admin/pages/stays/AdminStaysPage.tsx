import { useCallback, useEffect, useState } from "react";
import {
  BedDouble,
  Home,
  Loader2,
  Save,
  Images,
  Leaf,
  Image as ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { notifyCmsUpdated } from "@/lib/cmsAutoRefresh";
import { AdminImageUpload } from "../../components/MediaFileUploadZone";
import { apiRequest, apiUpload } from "../../../api/client";
import {
  Field,
  TabbedPageShell,
  formTwoColPairedRowClass,
  inputClass,
  saveCardButtonClass,
} from "../../components/AdminSectionLayout";

import { AdminStayDaySection } from "./AdminStayDaySection";
import { AdminStayEscapeSection } from "./AdminStayEscapeSection";

type StayItem = {
  id: number;
  slug: string;
  menu_label: string | null;
  button_descriptor: string | null;
  photo_label: string | null;
  title: string;
  description: string | null;
  detail_paragraph_1: string | null;
  detail_paragraph_2: string | null;

  photo_1_url: string | null;
  photo_2_url: string | null;
  photo_3_url: string | null;
  photo_4_url: string | null;
  photo_5_url: string | null;

  show_photo_1: boolean;
  show_photo_2: boolean;
  show_photo_3: boolean;
  show_photo_4: boolean;
  show_photo_5: boolean;
};

type HeroSectionData = {
  hero_img: string | null;
  hero_img_url?: string | null;
  hero_title_1: string | null;
  hero_title_2: string | null;
  hero_description: string | null;
};

type StaysTabId = "home" | "hero" | "items" | "day" | "escape";

/** Short caption on the home page image — longer text breaks the layout. */
const HOME_STAY_CAPTION_MAX = 180;

type DayGalleryItem = {
  file: File | null;
  time: string;
  description: string;
  sort_order: number;
};

type DaySectionSaveData = {
  title: string;
  title_two: string;
  description: string;
  img_gallery: DayGalleryItem[];
};

// Ensure only one feature image is selected when data loads.
const normalizeFeatureImage = (item: StayItem): StayItem => {
  const selectedField = (
    [
      "show_photo_1",
      "show_photo_2",
      "show_photo_3",
      "show_photo_4",
      "show_photo_5",
    ] as const
  ).find((field) => item[field] === true);

  return {
    ...item,
    show_photo_1: selectedField === "show_photo_1",
    show_photo_2: selectedField === "show_photo_2",
    show_photo_3: selectedField === "show_photo_3",
    show_photo_4: selectedField === "show_photo_4",
    show_photo_5: selectedField === "show_photo_5",
  };
};

export function AdminStaysPage() {
  const [tab, setTab] = useState<StaysTabId>("home");
  const [loading, setLoading] = useState(true);

  const [sectionSaving, setSectionSaving] = useState(false);
  const [heroSaving, setHeroSaving] = useState(false);
  const [itemSaving, setItemSaving] = useState<number | null>(null);

  // HOME SECTION STATES
  const [headingMain, setHeadingMain] = useState("");
  const [headingAccent, setHeadingAccent] = useState("");
  const [introText, setIntroText] = useState("");

  // HERO SECTION STATES
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(null);
  const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
  const [heroTitle1, setHeroTitle1] = useState("");
  const [heroTitle2, setHeroTitle2] = useState("");
  const [heroDescription, setHeroDescription] = useState("");

  const [items, setItems] = useState<StayItem[]>([]);

  const [photoFiles, setPhotoFiles] = useState<
    Record<
      number,
      {
        p1?: File | null;
        p2?: File | null;
        p3?: File | null;
        p4?: File | null;
        p5?: File | null;
      }
    >
  >({});

  // LOAD HOME STAYS CONTENT
  const load = useCallback(async () => {
    setLoading(true);

    try {
      const res = await apiRequest<{
        data: {
          section: {
            heading_main: string | null;
            heading_accent: string | null;
            intro_text: string | null;

            hero_img: string | null;
            hero_img_url?: string | null;
            hero_title_1: string | null;
            hero_title_2: string | null;
            hero_description: string | null;
          } | null;
          items: StayItem[];
        };
      }>("/admin/home/sections/stays");

      const section = res.data?.section;

      // HOME SECTION
      setHeadingMain(section?.heading_main ?? "");
      setHeadingAccent(section?.heading_accent ?? "");
      setIntroText(section?.intro_text ?? "");

      // HERO SECTION
      setHeroImageUrl(
        section?.hero_img_url ?? section?.hero_img ?? null
      );

      setHeroTitle1(section?.hero_title_1 ?? "");
      setHeroTitle2(section?.hero_title_2 ?? "");
      setHeroDescription(section?.hero_description ?? "");

      setHeroImageFile(null);

      // EACH STAY
      setItems(
        (res.data?.items ?? []).map(normalizeFeatureImage)
      );

    } catch (e) {
      const err = e as { message?: string };
      console.error("Stay content loading error:", e);
      toast.error(err.message || "Could not load content");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // ==========================================
  // SAVE HOME SECTION
  // ==========================================

  const saveIntro = async () => {
    setSectionSaving(true);

    try {
      await apiRequest("/admin/home/sections/stays/intro", {
        method: "POST",
        body: JSON.stringify({
          heading_main: headingMain,
          heading_accent: headingAccent,
          intro_text: introText,
        }),
      });

      toast.success("Intro saved");
      notifyCmsUpdated();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setSectionSaving(false);
    }
  };

  // ==========================================
  // SAVE HERO SECTION
  // ==========================================

  const saveHero = async () => {
    setHeroSaving(true);

    try {
      const fd = new FormData();

      fd.append("hero_title_1", heroTitle1);
      fd.append("hero_title_2", heroTitle2);
      fd.append("hero_description", heroDescription);

      if (heroImageFile) {
        fd.append("hero_img", heroImageFile);
      }

      await apiUpload("/admin/home/sections/stays/intro", fd);

      toast.success("Hero section saved successfully!");
      notifyCmsUpdated();
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Failed to save Hero Section");
    } finally {
      setHeroSaving(false);
    }
  };

  // ==========================================
  // SAVE INDIVIDUAL STAY ITEM
  // ==========================================

  const saveItem = async (item: StayItem) => {
    setItemSaving(item.id);

    try {
      const formData = new FormData();

      formData.append("menu_label", item.menu_label ?? "");
      formData.append("button_descriptor", item.button_descriptor ?? "");
      formData.append("photo_label", item.photo_label ?? "");
      formData.append("title", item.title);
      formData.append("description", item.description ?? "");
      formData.append("detail_paragraph_1", item.detail_paragraph_1 ?? "");
      formData.append("detail_paragraph_2", item.detail_paragraph_2 ?? "");

      formData.append("show_photo_1", String(!!item.show_photo_1));
      formData.append("show_photo_2", String(!!item.show_photo_2));
      formData.append("show_photo_3", String(!!item.show_photo_3));
      formData.append("show_photo_4", String(!!item.show_photo_4));
      formData.append("show_photo_5", String(!!item.show_photo_5));

      const files = photoFiles[item.id];

      if (files?.p1) formData.append("photo_1", files.p1);
      if (files?.p2) formData.append("photo_2", files.p2);
      if (files?.p3) formData.append("photo_3", files.p3);
      if (files?.p4) formData.append("photo_4", files.p4);
      if (files?.p5) formData.append("photo_5", files.p5);

      await apiUpload(
        `/admin/home/sections/stays/items/${item.id}`,
        formData
      );

      toast.success("Stay updated successfully!");
      notifyCmsUpdated();

      setPhotoFiles((previous) => {
        const updated = { ...previous };
        delete updated[item.id];
        return updated;
      });

      await load();
    } catch (error) {
      console.error("Stay update error:", error);
      toast.error("Failed to update stay.");
    } finally {
      setItemSaving(null);
    }
  };

  // ==========================================
  // A DAY AT PACIANO
  // ==========================================

  const [daySaving, setDaySaving] = useState(false);

  const saveDaySection = async (data: DaySectionSaveData) => {
    setDaySaving(true);

    try {
      const fd = new FormData();

      fd.append("title", data.title);
      fd.append("title_two", data.title_two);
      fd.append("description", data.description);

      fd.append(
        "gallery_meta",
        JSON.stringify(
          data.img_gallery.map((item) => ({
            sort_order: item.sort_order,
            time: item.time,
            description: item.description,
          }))
        )
      );

      data.img_gallery.forEach((item) => {
        if (item.file) {
          fd.append(
            `img_gallery[${item.sort_order}]`,
            item.file
          );
        }
      });

      await apiUpload("/admin/stay-page/day", fd);
      notifyCmsUpdated();
    } catch (error) {
      throw error;
    } finally {
      setDaySaving(false);
    }
  };

  // ==========================================
  // YOUR ESCAPE AWAITS
  // ==========================================

  const [escapeSaving, setEscapeSaving] = useState(false);

  const saveEscapeSection = async (data: {
    title1: string;
    title2: string;
    description: string;
    backgroundImage: File | null;
  }) => {
    setEscapeSaving(true);

    try {
      const fd = new FormData();

      fd.append("title1", data.title1);
      fd.append("title2", data.title2);
      fd.append("description", data.description);

      if (data.backgroundImage) {
        fd.append("backgroundImage", data.backgroundImage);
      }

      await apiUpload("/admin/stay-page/escape", fd);
      notifyCmsUpdated();

      toast.success("Your Escape Awaits saved successfully");
    } catch (error) {
      const err = error as { message?: string };
      toast.error(err.message || "Failed to save Your Escape Awaits");
      throw error;
    } finally {
      setEscapeSaving(false);
    }
  };

  // Keep Riverside Stay and Family Stay at the top.
  const orderedItems = [...items].sort((a, b) => {
    const getPriority = (item: StayItem) => {
      const text =
        `${item.slug} ${item.menu_label ?? ""} ${item.title}`.toLowerCase();

      if (text.includes("riverside")) return 0;
      if (text.includes("family")) return 1;
      return 2;
    };

    return getPriority(a) - getPriority(b);
  });

  // LOADING
  if (loading) {
    return (
      <div className="flex w-full max-w-[1400px] items-center gap-2 py-6 text-sm text-[#657067]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading…
      </div>
    );
  }

  return (
    <TabbedPageShell
      pageTitle="Our Stays"
      subtitle="Manage the home section, hero section and stay page content."
      wide={tab === "items" || tab === "day"}
      tabs={[
        { id: "home", label: "Home Section", icon: Home },
        { id: "hero", label: "Hero Section", icon: ImageIcon },
        { id: "items", label: "Each Stay", icon: BedDouble },
        { id: "day", label: "A Day At PACIANO", icon: Images },
        { id: "escape", label: "Your Escape Awaits", icon: Leaf },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as StaysTabId)}
    >
      {/* ==========================================
          TAB 1: HOME SECTION
      ========================================== */}

      {tab === "home" ? (
        <div>
          <div className={formTwoColPairedRowClass}>
            <Field label="Main heading (first line)">
              <input
                className={inputClass}
                value={headingMain}
                onChange={(e) => setHeadingMain(e.target.value)}
              />
            </Field>

            <Field label="Main heading (green line)">
              <input
                className={inputClass}
                value={headingAccent}
                onChange={(e) => setHeadingAccent(e.target.value)}
              />
            </Field>
          </div>

          <Field label="Intro paragraph">
            <textarea
              className={`${inputClass} min-h-[100px]`}
              value={introText}
              onChange={(e) => setIntroText(e.target.value)}
            />
          </Field>

          <button
            type="button"
            disabled={sectionSaving}
            onClick={saveIntro}
            className="inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {sectionSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save intro
          </button>
        </div>
      ) : null}

      {/* ==========================================
          TAB 2: HERO SECTION
      ========================================== */}

      {tab === "hero" ? (
        <div>
          <div className="mb-6">
            <Field label="Hero Image">
              <AdminImageUpload
                title="Upload Hero Image"
                file={heroImageFile}
                existingUrl={heroImageUrl}
                optional
                onFileChange={setHeroImageFile}
              />
            </Field>
          </div>

          <div className={formTwoColPairedRowClass}>
            <Field label="Title 1">
              <input
                className={inputClass}
                value={heroTitle1}
                onChange={(e) => setHeroTitle1(e.target.value)}
                placeholder="Enter first title"
              />
            </Field>

            <Field label="Title 2">
              <input
                className={inputClass}
                value={heroTitle2}
                onChange={(e) => setHeroTitle2(e.target.value)}
                placeholder="Enter second title"
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-[120px]`}
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              placeholder="Enter hero section description..."
            />
          </Field>

          <button
            type="button"
            disabled={heroSaving}
            onClick={saveHero}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60"
          >
            {heroSaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save Hero Section
          </button>
        </div>
      ) : null}

      {/* ==========================================
          TAB 3: EACH STAY
      ========================================== */}

      {tab === "items" ? (
        <>
          <div className="grid grid-cols-1 gap-6">
            {orderedItems.map((item) => (
              <div
                key={item.id}
                className="admin-card rounded-2xl p-6"
              >
                <p className="mb-3 text-sm font-medium capitalize text-[#332C26]">
                  {item.slug.replace(/-/g, " ")} stay
                </p>

                <div className={formTwoColPairedRowClass}>
                  <Field label="Button name (large text on the home page tabs)">
                    <input
                      className={inputClass}
                      value={item.menu_label ?? ""}
                      placeholder="e.g. Deluxe Rooms"
                      onChange={(e) =>
                        setItems((list) =>
                          list.map((i) =>
                            i.id === item.id
                              ? { ...i, menu_label: e.target.value }
                              : i
                          )
                        )
                      }
                    />
                  </Field>

                  <Field label="Short line under the button name">
                    <input
                      className={inputClass}
                      value={item.button_descriptor ?? ""}
                      placeholder="e.g. RIVER & MOUNTAINS"
                      onChange={(e) =>
                        setItems((list) =>
                          list.map((i) =>
                            i.id === item.id
                              ? { ...i, button_descriptor: e.target.value }
                              : i
                          )
                        )
                      }
                    />
                  </Field>
                </div>

                <div className={formTwoColPairedRowClass}>
                  <Field label="Small line above the photo title">
                    <input
                      className={inputClass}
                      value={item.photo_label ?? ""}
                      placeholder="e.g. RIVERSIDE SUITE"
                      onChange={(e) =>
                        setItems((list) =>
                          list.map((i) =>
                            i.id === item.id
                              ? { ...i, photo_label: e.target.value }
                              : i
                          )
                        )
                      }
                    />
                  </Field>

                  <Field label="Main title on the photo">
                    <input
                      className={inputClass}
                      value={item.title}
                      onChange={(e) =>
                        setItems((list) =>
                          list.map((i) =>
                            i.id === item.id
                              ? { ...i, title: e.target.value }
                              : i
                          )
                        )
                      }
                    />
                  </Field>
                </div>

                <Field
                  label={`Home page caption (short line on the photo, max ${HOME_STAY_CAPTION_MAX} characters)`}
                >
                  <textarea
                    className={`${inputClass} min-h-[72px]`}
                    maxLength={HOME_STAY_CAPTION_MAX}
                    value={item.description ?? ""}
                    onChange={(e) =>
                      setItems((list) =>
                        list.map((i) =>
                          i.id === item.id
                            ? { ...i, description: e.target.value }
                            : i
                        )
                      )
                    }
                  />
                  <p className="mt-1 text-right text-xs text-[#8A8177]">
                    {(item.description ?? "").length}/{HOME_STAY_CAPTION_MAX}
                  </p>
                </Field>

                <Field label="Stay page — first paragraph (Deluxe / Family section)">
                  <textarea
                    className={`${inputClass} min-h-[88px]`}
                    value={item.detail_paragraph_1 ?? ""}
                    onChange={(e) =>
                      setItems((list) =>
                        list.map((i) =>
                          i.id === item.id
                            ? { ...i, detail_paragraph_1: e.target.value }
                            : i
                        )
                      )
                    }
                  />
                </Field>

                <Field label="Stay page — second paragraph">
                  <textarea
                    className={`${inputClass} min-h-[88px]`}
                    value={item.detail_paragraph_2 ?? ""}
                    onChange={(e) =>
                      setItems((list) =>
                        list.map((i) =>
                          i.id === item.id
                            ? { ...i, detail_paragraph_2: e.target.value }
                            : i
                        )
                      )
                    }
                  />
                </Field>

                <div className="mt-5">
                  <div className="mb-3">
                    <p className="text-sm font-semibold text-[#332C26]">
                      Stay Gallery
                    </p>
                    <p className="mt-1 text-xs text-[#6E655C]">
                      Upload up to 5 images. Select only one image as the
                      Feature Image to display it on the homepage.
                    </p>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {(
                      [
                        {
                          key: "p1",
                          url: item.photo_1_url,
                          field: "show_photo_1",
                          title: "Photo 1",
                        },
                        {
                          key: "p2",
                          url: item.photo_2_url,
                          field: "show_photo_2",
                          title: "Photo 2",
                        },
                        {
                          key: "p3",
                          url: item.photo_3_url,
                          field: "show_photo_3",
                          title: "Photo 3",
                        },
                        {
                          key: "p4",
                          url: item.photo_4_url,
                          field: "show_photo_4",
                          title: "Photo 4",
                        },
                        {
                          key: "p5",
                          url: item.photo_5_url,
                          field: "show_photo_5",
                          title: "Photo 5",
                        },
                      ] as const
                    ).map((photo) => (
                      <div
                        key={photo.key}
                        className="rounded-xl border border-[#E8DFD3] bg-white/70 p-3"
                      >
                        <AdminImageUpload
                          title={photo.title}
                          file={photoFiles[item.id]?.[photo.key] ?? null}
                          existingUrl={photo.url}
                          optional
                          onFileChange={(file) =>
                            setPhotoFiles((previous) => ({
                              ...previous,
                              [item.id]: {
                                ...previous[item.id],
                                [photo.key]: file,
                              },
                            }))
                          }
                        />

                        <label className="mt-3 flex cursor-pointer items-center gap-2 rounded-lg bg-[#68704D]/[0.07] px-3 py-2.5 text-sm font-medium text-[#332C26]">
                          <input
                            type="checkbox"
                            checked={Boolean(item[photo.field])}
                            onChange={(event) => {
                              const checked = event.target.checked;

                              setItems((list) =>
                                list.map((current) =>
                                  current.id === item.id
                                    ? {
                                        ...current,
                                        show_photo_1:
                                          checked &&
                                          photo.field === "show_photo_1",
                                        show_photo_2:
                                          checked &&
                                          photo.field === "show_photo_2",
                                        show_photo_3:
                                          checked &&
                                          photo.field === "show_photo_3",
                                        show_photo_4:
                                          checked &&
                                          photo.field === "show_photo_4",
                                        show_photo_5:
                                          checked &&
                                          photo.field === "show_photo_5",
                                      }
                                    : current
                                )
                              );
                            }}
                            className="h-4 w-4 shrink-0 accent-[#68704D]"
                          />
                          <span>Set as Feature Image</span>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={itemSaving === item.id}
                  onClick={() => saveItem(item)}
                  className={saveCardButtonClass}
                >
                  {itemSaving === item.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save this stay
                </button>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {/* ==========================================
          TAB 4: A DAY AT PACIANO
      ========================================== */}

      <div className={tab === "day" ? "" : "hidden"}>
        <AdminStayDaySection
          onSave={saveDaySection}
          saving={daySaving}
        />
      </div>

      {/* ==========================================
          TAB 5: YOUR ESCAPE AWAITS
      ========================================== */}

      <div className={tab === "escape" ? "" : "hidden"}>
        <AdminStayEscapeSection
          onSave={saveEscapeSection}
          saving={escapeSaving}
        />
      </div>
    </TabbedPageShell>
  );
}