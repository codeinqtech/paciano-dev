import { useEffect, useMemo, useState } from "react";
import {
  ImageIcon,
  LayoutList,
  Eye,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { AdminImageUpload } from "../../components/MediaFileUploadZone";
import { apiRequest, apiUpload } from "../../../api/client";
import {
  AdminListSearchBar,
  ListPagination,
} from "../../components/ListPagination";
import { useClientPagination } from "../../hooks/useClientPagination";
import type {
  EventsAdvantageImageCms,
  EventsExperienceItemCms,
  EventsVenueItemCms,
} from "@/hooks/useEventsContent";
import {
  Field,
  TabbedPageShell,
  formTwoColPairedRowClass,
  inputClass,
  saveCardButtonClass,
} from "../../components/AdminSectionLayout";
import {
  AdminRowActions,
  EventsAdminFormModal,
  ExperienceIconSelect,
  ExperienceIconGlyph,
  EXPERIENCE_ICON_OPTIONS,
  experienceIconLabel,
} from "./eventsAdminCrudUi";
import {
  type CategoryPageForm,
  emptyCategoryPage,
  pageFormFromCms,
  useAdminEventsCms,
} from "./eventsAdminShared";

type CategoryTabId =
  | "hero"
  | "experience"
  | "advantage-images"
  | "items"
  | "venues";

type Props = {
  slug: "corporate" | "wedding";
  pageTitle: string;
  venuesSectionLabel: string;
  landingSectionLabel: string;
  /** Icon rows on the category page (e.g. Wedding Ceremonies). */
  featureTypesTabLabel: string;
};

export function AdminEventsCategoryPage({
  slug,
  pageTitle,
  venuesSectionLabel,
  landingSectionLabel,
  featureTypesTabLabel,
}: Props) {
  const { loading, cms, load } = useAdminEventsCms();
  const [tab, setTab] = useState<CategoryTabId>("hero");

  const [page, setPage] = useState<CategoryPageForm>(emptyCategoryPage());
  const [heroFile, setHeroFile] = useState<File | null>(null);
  const [categorySaving, setCategorySaving] = useState(false);

  const [expAdd, setExpAdd] = useState({
    title: "",
    icon_key: EXPERIENCE_ICON_OPTIONS[0]?.value ?? "presentation",
  });
  const [expAddModalOpen, setExpAddModalOpen] = useState(false);
  const [expAddSaving, setExpAddSaving] = useState(false);
  const [editExp, setEditExp] = useState<EventsExperienceItemCms | null>(null);
  const [editExpForm, setEditExpForm] = useState({
    title: "",
    icon_key: "presentation",
    sort_order: "",
  });
  const [editExpSaving, setEditExpSaving] = useState(false);
  const [expDeleteBusyId, setExpDeleteBusyId] = useState<number | null>(null);

  const [venueAdd, setVenueAdd] = useState({
    title: "",
    description: "",
    capacity: "",
    setup: "",
  });
  const [venueAddFile, setVenueAddFile] = useState<File | null>(null);
  const [venueAddSaving, setVenueAddSaving] = useState(false);
  const [editVenue, setEditVenue] = useState<EventsVenueItemCms | null>(null);
  const [editVenueForm, setEditVenueForm] = useState({
    title: "",
    description: "",
    capacity: "",
    setup: "",
    sort_order: "",
  });
  const [editVenueFile, setEditVenueFile] = useState<File | null>(null);
  const [editVenueSaving, setEditVenueSaving] = useState(false);
  const [venueDeleteBusyId, setVenueDeleteBusyId] = useState<number | null>(
    null,
  );

  const [advImgAdd, setAdvImgAdd] = useState({
    title: "",
    show_on_landing: false,
  });
  const [advImgAddFile, setAdvImgAddFile] = useState<File | null>(null);
  const [advImgAddSaving, setAdvImgAddSaving] = useState(false);
  const [editAdvImg, setEditAdvImg] = useState<EventsAdvantageImageCms | null>(
    null,
  );
  const [editAdvImgForm, setEditAdvImgForm] = useState({
    title: "",
    sort_order: "",
    show_on_landing: false,
  });
  const [editAdvImgFile, setEditAdvImgFile] = useState<File | null>(null);
  const [editAdvImgSaving, setEditAdvImgSaving] = useState(false);
  const [advImgDeleteBusyId, setAdvImgDeleteBusyId] = useState<number | null>(
    null,
  );

  const cat = cms?.categories?.[slug];
  const items = cat?.experience_items ?? [];
  const advantageImages = cat?.advantage_images ?? [];
  const venues = cat?.venue_items ?? [];

  const sortedExp = useMemo(
    () => [...items].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [items],
  );

  const activeExpCount = useMemo(
    () => items.filter((i) => i.is_active !== false).length,
    [items],
  );

  const atExpTypeLimit = activeExpCount >= 4;
  const {
    paginatedItems: pagedExp,
    paginationProps: expPagination,
    listSearch: expListSearch,
  } = useClientPagination(sortedExp, { pageSize: 10 });

  const sortedVenues = useMemo(
    () =>
      [...venues].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)),
    [venues],
  );
  const {
    paginatedItems: pagedVenues,
    paginationProps: venuePagination,
    listSearch: venueListSearch,
  } = useClientPagination(sortedVenues, { pageSize: 10 });

  const sortedAdvImages = useMemo(
    () =>
      [...advantageImages].sort(
        (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      ),
    [advantageImages],
  );
  const {
    paginatedItems: pagedAdvImages,
    paginationProps: advImgPagination,
    listSearch: advImgListSearch,
  } = useClientPagination(sortedAdvImages, { pageSize: 12 });

  useEffect(() => {
    if (!cms) return;
    setPage(pageFormFromCms(cms.categories?.[slug]));

  }, [cms, slug]);

  const saveCategoryPage = async () => {
    setCategorySaving(true);
    try {
      const fd = new FormData();
      Object.entries(page).forEach(([k, v]) => fd.append(k, v));
      if (heroFile) fd.append("hero_image", heroFile);
      await apiUpload(`/admin/events/categories/${slug}/page`, fd);
      setHeroFile(null);
      toast.success("Saved");
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setCategorySaving(false);
    }
  };

  const appendBool = (fd: FormData, key: string, value: boolean) => {
    fd.append(key, value ? "1" : "0");
  };

  const addExperience = async () => {
    if (!expAdd.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!expAdd.icon_key) {
      toast.error("Choose an icon");
      return;
    }
    setExpAddSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", expAdd.title.trim());
      fd.append("description", "");
      fd.append("icon_key", expAdd.icon_key);
      await apiUpload(`/admin/events/categories/${slug}/experience-items`, fd);
      toast.success("Row added");
      setExpAdd((f) => ({
        ...f,
        title: "",
      }));
      setExpAddModalOpen(false);
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setExpAddSaving(false);
    }
  };

  const openEditExp = (row: EventsExperienceItemCms) => {
    setEditExp(row);
    setEditExpForm({
      title: row.title,
      icon_key: row.icon_key ?? "presentation",
      sort_order: String(row.sort_order ?? ""),
    });
  };

  const saveEditExp = async () => {
    if (!editExp) return;
    if (!editExpForm.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setEditExpSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", editExpForm.title.trim());
      fd.append("icon_key", editExpForm.icon_key);
      if (editExpForm.sort_order.trim() !== "") {
        fd.append("sort_order", editExpForm.sort_order.trim());
      }
      await apiUpload(
        `/admin/events/categories/${slug}/experience-items/${editExp.id}`,
        fd,
      );
      toast.success("Row updated");
      setEditExp(null);
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setEditExpSaving(false);
    }
  };

  const showExperience = async (row: EventsExperienceItemCms) => {
    if (atExpTypeLimit) {
      toast.error(
        "You already have 4 active rows. Hide another row before showing this one.",
      );
      return;
    }
    if (!window.confirm(`Show “${row.title}” on the site again?`)) return;
    setExpDeleteBusyId(row.id);
    try {
      await apiRequest(
        `/admin/events/categories/${slug}/experience-items/${row.id}`,
        {
          method: "POST",
          body: JSON.stringify({ is_active: true }),
        },
      );
      toast.success("Row shown");
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Could not activate row");
    } finally {
      setExpDeleteBusyId(null);
    }
  };

  const hideExperience = async (row: EventsExperienceItemCms) => {
    if (
      !window.confirm(
        `Hide “${row.title}”? It stays in this list as Hidden; it is not deleted.`,
      )
    ) {
      return;
    }
    setExpDeleteBusyId(row.id);
    try {
      await apiRequest(
        `/admin/events/categories/${slug}/experience-items/${row.id}`,
        { method: "DELETE" },
      );
      toast.success("Row hidden");
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Could not hide row");
    } finally {
      setExpDeleteBusyId(null);
    }
  };

  const addVenue = async () => {
    if (!venueAdd.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setVenueAddSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", venueAdd.title.trim());
      fd.append("description", venueAdd.description.trim());
      fd.append("capacity", venueAdd.capacity.trim());
      fd.append("setup", venueAdd.setup.trim());
      if (venueAddFile) fd.append("image", venueAddFile);
      await apiUpload(`/admin/events/categories/${slug}/venue-items`, fd);
      toast.success("Venue added");
      setVenueAdd({
        title: "",
        description: "",
        capacity: "",
        setup: "",
      });
      setVenueAddFile(null);
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setVenueAddSaving(false);
    }
  };

  const openEditVenue = (row: EventsVenueItemCms) => {
    setEditVenue(row);
    setEditVenueForm({
      title: row.title,
      description: row.description ?? "",
      capacity: row.capacity ?? "",
      setup: row.setup ?? "",
      sort_order: String(row.sort_order ?? ""),
    });
    setEditVenueFile(null);
  };

  const saveEditVenue = async () => {
    if (!editVenue) return;
    if (!editVenueForm.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setEditVenueSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", editVenueForm.title.trim());
      fd.append("description", editVenueForm.description.trim());
      fd.append("capacity", editVenueForm.capacity.trim());
      fd.append("setup", editVenueForm.setup.trim());
      if (editVenueForm.sort_order.trim() !== "") {
        fd.append("sort_order", editVenueForm.sort_order.trim());
      }
      if (editVenueFile) fd.append("image", editVenueFile);
      await apiUpload(
        `/admin/events/categories/${slug}/venue-items/${editVenue.id}`,
        fd,
      );
      toast.success("Venue updated");
      setEditVenue(null);
      setEditVenueFile(null);
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setEditVenueSaving(false);
    }
  };

  const removeVenue = async (row: EventsVenueItemCms) => {
    if (!window.confirm(`Remove venue “${row.title}”?`)) return;
    setVenueDeleteBusyId(row.id);
    try {
      await apiRequest(
        `/admin/events/categories/${slug}/venue-items/${row.id}`,
        { method: "DELETE" },
      );
      toast.success("Venue removed");
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Delete failed");
    } finally {
      setVenueDeleteBusyId(null);
    }
  };

  const addAdvantageImage = async () => {
    if (!advImgAddFile) {
      toast.error("Choose a photo");
      return;
    }
    setAdvImgAddSaving(true);
    try {
      const fd = new FormData();
      if (advImgAdd.title.trim()) fd.append("title", advImgAdd.title.trim());
      appendBool(fd, "show_on_landing", advImgAdd.show_on_landing);
      fd.append("image", advImgAddFile);
      await apiUpload(`/admin/events/categories/${slug}/advantage-images`, fd);
      toast.success("Photo added");
      setAdvImgAdd({ title: "", show_on_landing: false });
      setAdvImgAddFile(null);
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Upload failed");
    } finally {
      setAdvImgAddSaving(false);
    }
  };

  const openEditAdvImg = (row: EventsAdvantageImageCms) => {
    setEditAdvImg(row);
    setEditAdvImgForm({
      title: row.title ?? "",
      sort_order: String(row.sort_order ?? ""),
      show_on_landing: row.show_on_landing === true,
    });
    setEditAdvImgFile(null);
  };

  const saveEditAdvImg = async () => {
    if (!editAdvImg) return;
    setEditAdvImgSaving(true);
    try {
      const fd = new FormData();
      fd.append("title", editAdvImgForm.title.trim());
      appendBool(fd, "show_on_landing", editAdvImgForm.show_on_landing);
      if (editAdvImgForm.sort_order.trim() !== "") {
        fd.append("sort_order", editAdvImgForm.sort_order.trim());
      }
      if (editAdvImgFile) fd.append("image", editAdvImgFile);
      await apiUpload(
        `/admin/events/categories/${slug}/advantage-images/${editAdvImg.id}`,
        fd,
      );
      toast.success("Photo updated");
      setEditAdvImg(null);
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setEditAdvImgSaving(false);
    }
  };

  const removeAdvantageImage = async (row: EventsAdvantageImageCms) => {
    if (!window.confirm("Remove this photo from the gallery?")) return;
    setAdvImgDeleteBusyId(row.id);
    try {
      await apiRequest(
        `/admin/events/categories/${slug}/advantage-images/${row.id}`,
        { method: "DELETE" },
      );
      toast.success("Photo removed");
      await load();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Delete failed");
    } finally {
      setAdvImgDeleteBusyId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex w-full max-w-[1400px] items-center gap-2 py-6 text-sm text-[#657067]">
        <Loader2 className="h-4 w-4 animate-spin" /> Loading…
      </div>
    );
  }

  return (
    <TabbedPageShell
      pageTitle={pageTitle}
      subtitle={`Content for /events/${slug === "corporate" ? "corporate-events" : "weddings"}.`}
      wide={
        tab === "items" ||
        tab === "venues" ||
        tab === "advantage-images"
      }
      tabs={[
        { id: "hero", label: "Hero banner", icon: ImageIcon },
        {
          id: "experience",
          label: "PACIANO experience copy",
          icon: Sparkles,
        },
        {
          id: "advantage-images",
          label: "PACIANO experience photos",
          icon: ImageIcon,
        },
        { id: "items", label: featureTypesTabLabel, icon: LayoutList },
        { id: "venues", label: "Venue cards", icon: MapPin },
      ]}
      activeTab={tab}
      onTabChange={(id) => setTab(id as CategoryTabId)}
    >
      {tab === "hero" ? (
        <div>
          <AdminImageUpload
            title="Hero image"
            file={heroFile}
            existingUrl={cat?.page.hero.image_url}
            optional
            onFileChange={setHeroFile}
          />
          <p className="mb-4 text-sm text-[#657067]">
            The banner button is fixed: <strong>Enquire Now</strong> →{" "}
            <code className="text-xs">/contact</code>.
          </p>
          <div className={formTwoColPairedRowClass}>
            <Field label="Title line 1">
              <input
                className={inputClass}
                value={page.hero_title_line1}
                onChange={(e) =>
                  setPage((p) => ({ ...p, hero_title_line1: e.target.value }))
                }
              />
            </Field>
            <Field label="Title line 2">
              <input
                className={inputClass}
                value={page.hero_title_line2}
                onChange={(e) =>
                  setPage((p) => ({ ...p, hero_title_line2: e.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-[100px]`}
              value={page.hero_description}
              onChange={(e) =>
                setPage((p) => ({ ...p, hero_description: e.target.value }))
              }
            />
          </Field>
          <button
            type="button"
            disabled={categorySaving}
            onClick={saveCategoryPage}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white"
          >
            {categorySaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save hero
          </button>
        </div>
      ) : null}

      {tab === "experience" ? (
        <div className="admin-card max-w-3xl rounded-2xl p-6">
          <p className="mb-4 text-sm text-[#657067]">
            Headings for the <strong>THE PACIANO EXPERIENCE</strong> block on
            the category page (text only). Photos are managed under{" "}
            <em>PACIANO experience photos</em>.
          </p>
          <Field label="Eyebrow">
            <input
              className={inputClass}
              value={page.advantage_eyebrow}
              onChange={(e) =>
                setPage((p) => ({
                  ...p,
                  advantage_eyebrow: e.target.value,
                }))
              }
            />
          </Field>
          <div className={formTwoColPairedRowClass}>
            <Field label="Title line 1">
              <input
                className={inputClass}
                value={page.advantage_title_line1}
                onChange={(e) =>
                  setPage((p) => ({
                    ...p,
                    advantage_title_line1: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Title line 2">
              <input
                className={inputClass}
                value={page.advantage_title_line2}
                onChange={(e) =>
                  setPage((p) => ({
                    ...p,
                    advantage_title_line2: e.target.value,
                  }))
                }
              />
            </Field>
          </div>
          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-[88px]`}
              value={page.advantage_description}
              onChange={(e) =>
                setPage((p) => ({
                  ...p,
                  advantage_description: e.target.value,
                }))
              }
            />
          </Field>
          <button
            type="button"
            disabled={categorySaving}
            onClick={saveCategoryPage}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white"
          >
            {categorySaving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save experience copy
          </button>
        </div>
      ) : null}

      {tab === "advantage-images" ? (
        <div className="space-y-8">
          <p className="text-sm text-[#657067]">
            Image carousel in THE PACIANO EXPERIENCE. Tick “Show on /events” on
            one photo to use it on the main Events page ({landingSectionLabel}).
          </p>
          <div className="admin-card max-w-2xl rounded-2xl p-6">
            <h3 className="mb-4 text-sm font-semibold admin-page-title">
              Add photo
            </h3>
            <Field label="Caption (optional)">
              <input
                className={inputClass}
                value={advImgAdd.title}
                onChange={(e) =>
                  setAdvImgAdd((f) => ({ ...f, title: e.target.value }))
                }
              />
            </Field>
            <AdminImageUpload
              title="Gallery image"
              file={advImgAddFile}
              onFileChange={setAdvImgAddFile}
            />
            <label className="mb-4 flex items-center gap-2 text-sm text-[#42483A]">
              <input
                type="checkbox"
                checked={advImgAdd.show_on_landing}
                onChange={(e) =>
                  setAdvImgAdd((f) => ({
                    ...f,
                    show_on_landing: e.target.checked,
                  }))
                }
              />
              Show image on main /events ({landingSectionLabel})
            </label>
            <button
              type="button"
              disabled={advImgAddSaving}
              onClick={addAdvantageImage}
              className={saveCardButtonClass}
            >
              {advImgAddSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Upload photo
            </button>
          </div>
          <div className="admin-card overflow-hidden rounded-2xl">
            {sortedAdvImages.length === 0 ? (
              <p className="p-6 text-sm admin-card-muted">No photos yet.</p>
            ) : (
              <>
                <AdminListSearchBar
                  {...advImgListSearch}
                  placeholder="Search captions…"
                />
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b border-[#EDE4D8] bg-[#FAF7F2]/80 text-left text-xs uppercase tracking-wide text-[#6E655C]">
                      <tr>
                        <th className="px-4 py-3">Photo</th>
                        <th className="px-4 py-3">Caption</th>
                        <th className="px-4 py-3">On /events</th>
                        <th className="px-4 py-3">Order</th>
                        <th className="px-4 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedAdvImages.map((row) => (
                        <tr
                          key={row.id}
                          className="border-b border-[#EDE4D8]/60 last:border-0"
                        >
                          <td className="px-4 py-3">
                            {row.image_url ? (
                              <img
                                src={row.image_url}
                                alt=""
                                className="h-16 w-24 rounded-lg object-cover"
                              />
                            ) : (
                              "—"
                            )}
                          </td>
                          <td className="px-4 py-3 text-[#332C26]">
                            {row.title || "—"}
                          </td>
                          <td className="px-4 py-3 text-[#565b59]">
                            {row.show_on_landing ? "Yes" : "—"}
                          </td>
                          <td className="px-4 py-3 text-[#565b59]">
                            {row.sort_order}
                          </td>
                          <td className="space-x-2 px-4 py-3 text-right">
                            <AdminRowActions
                              onEdit={() => openEditAdvImg(row)}
                              onDelete={() => removeAdvantageImage(row)}
                              deleteBusy={advImgDeleteBusyId === row.id}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            {sortedAdvImages.length > 0 ? (
              <ListPagination {...advImgPagination} itemLabel="photos" />
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === "items" ? (
        <div className="space-y-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-[#657067]">
              Up to <strong>4 active</strong> icon rows on the category page.
              Hide a row to add another ({activeExpCount}/4 active).
            </p>
            <button
              type="button"
              disabled={atExpTypeLimit}
              title={
                atExpTypeLimit
                  ? "Maximum 4 active — hide a row first"
                  : undefined
              }
              onClick={() => {
                setExpAdd({ title: "", icon_key: expAdd.icon_key });
                setExpAddModalOpen(true);
              }}
              className="inline-flex items-center gap-2 rounded-xl admin-btn-gold px-4 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Plus className="h-4 w-4" />
              Add row
            </button>
          </div>

          <div className="admin-card overflow-hidden rounded-2xl">
            {sortedExp.length === 0 ? (
              <p className="p-6 text-sm admin-card-muted">No rows yet.</p>
            ) : (
              <>
                <AdminListSearchBar
                  {...expListSearch}
                  placeholder={`Search ${featureTypesTabLabel.toLowerCase()}…`}
                />
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#EDE4D8] bg-[#FAF7F2]/80 text-left text-xs uppercase tracking-wide text-[#6E655C]">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Icon</th>
                      <th className="px-4 py-3">Active</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedExp.map((row) => (
                      <tr
                        key={row.id}
                        className={`border-b border-[#EDE4D8]/60 last:border-0 ${
                          row.is_active === false ? "bg-[#FAF7F2]/60" : ""
                        }`}
                      >
                        <td className="px-4 py-3 text-[#332C26]">{row.title}</td>
                        <td className="px-4 py-3 text-[#565b59]">
                          <span className="inline-flex items-center gap-2">
                            {row.icon_key ? (
                              <span
                                className="flex h-8 w-8 items-center justify-center rounded-md border border-[#71803F]/20 bg-[#F5EEE1]/50 text-[#5F7138]"
                                aria-hidden
                              >
                                <ExperienceIconGlyph
                                  iconKey={row.icon_key}
                                  className="h-4 w-4"
                                />
                              </span>
                            ) : null}
                            {experienceIconLabel(row.icon_key)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#565b59]">
                          {row.is_active === false ? "Hidden" : "Shown"}
                        </td>
                        <td className="space-x-2 px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => openEditExp(row)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[#3d4a22] hover:bg-[#FAF7F2]"
                          >
                            <Pencil className="h-4 w-4" />
                            Edit
                          </button>
                          {row.is_active === false ? (
                            <button
                              type="button"
                              disabled={
                                expDeleteBusyId === row.id || atExpTypeLimit
                              }
                              title={
                                atExpTypeLimit
                                  ? "Maximum 4 active — hide a row first"
                                  : undefined
                              }
                              onClick={() => showExperience(row)}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[#3d4a22] hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-45"
                            >
                              {expDeleteBusyId === row.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                              Show
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={expDeleteBusyId === row.id}
                              onClick={() => hideExperience(row)}
                              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-red-700 hover:bg-red-50 disabled:opacity-50"
                            >
                              {expDeleteBusyId === row.id ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <Trash2 className="h-4 w-4" />
                              )}
                              Hide
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
            {sortedExp.length > 0 ? (
              <ListPagination {...expPagination} itemLabel="items" />
            ) : null}
          </div>
        </div>
      ) : null}

      {tab === "venues" ? (
        <div className="space-y-8">
          <div className="admin-card max-w-3xl rounded-2xl p-6">
            <h3 className="mb-4 text-base font-semibold text-[#332C26]">
              {venuesSectionLabel} — section headings
            </h3>
            <Field label="Eyebrow">
              <input
                className={inputClass}
                value={page.venues_eyebrow}
                onChange={(e) =>
                  setPage((p) => ({ ...p, venues_eyebrow: e.target.value }))
                }
              />
            </Field>
            <div className={formTwoColPairedRowClass}>
              <Field label="Title line 1">
                <input
                  className={inputClass}
                  value={page.venues_title1}
                  onChange={(e) =>
                    setPage((p) => ({ ...p, venues_title1: e.target.value }))
                  }
                />
              </Field>
              <Field label="Title line 2">
                <input
                  className={inputClass}
                  value={page.venues_title2}
                  onChange={(e) =>
                    setPage((p) => ({ ...p, venues_title2: e.target.value }))
                  }
                />
              </Field>
            </div>
            <Field label="Description">
              <textarea
                className={`${inputClass} min-h-[88px]`}
                value={page.venues_description}
                onChange={(e) =>
                  setPage((p) => ({
                    ...p,
                    venues_description: e.target.value,
                  }))
                }
              />
            </Field>
            <button
              type="button"
              disabled={categorySaving}
              onClick={saveCategoryPage}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#5F7138] px-5 py-2.5 text-sm font-semibold text-white"
            >
              {categorySaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save venue headings
            </button>
          </div>
          <p className="text-sm text-[#657067]">
            Venue cards for {venuesSectionLabel}.
          </p>
          <div className="admin-card max-w-2xl rounded-2xl p-6">
            <h3 className="mb-4 text-sm font-semibold admin-page-title">
              Add venue card
            </h3>
            <Field label="Title">
              <input
                className={inputClass}
                value={venueAdd.title}
                onChange={(e) =>
                  setVenueAdd((f) => ({ ...f, title: e.target.value }))
                }
              />
            </Field>
            <Field label="Description">
              <textarea
                className={`${inputClass} min-h-[72px]`}
                value={venueAdd.description}
                onChange={(e) =>
                  setVenueAdd((f) => ({ ...f, description: e.target.value }))
                }
              />
            </Field>
            <div className={formTwoColPairedRowClass}>
              <Field label="Capacity label">
                <input
                  className={inputClass}
                  value={venueAdd.capacity}
                  onChange={(e) =>
                    setVenueAdd((f) => ({ ...f, capacity: e.target.value }))
                  }
                />
              </Field>
              <Field label="Setup label">
                <input
                  className={inputClass}
                  value={venueAdd.setup}
                  onChange={(e) =>
                    setVenueAdd((f) => ({ ...f, setup: e.target.value }))
                  }
                />
              </Field>
            </div>
            <AdminImageUpload
              title="Venue image"
              file={venueAddFile}
              optional
              onFileChange={setVenueAddFile}
            />
            <button
              type="button"
              disabled={venueAddSaving}
              onClick={addVenue}
              className={saveCardButtonClass}
            >
              {venueAddSaving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Add venue
            </button>
          </div>

          <div className="admin-card overflow-hidden rounded-2xl">
            {sortedVenues.length === 0 ? (
              <p className="p-6 text-sm admin-card-muted">No venues yet.</p>
            ) : (
              <>
                <AdminListSearchBar
                  {...venueListSearch}
                  placeholder="Search venue cards…"
                />
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#EDE4D8] bg-[#FAF7F2]/80 text-left text-xs uppercase tracking-wide text-[#6E655C]">
                    <tr>
                      <th className="px-4 py-3">Thumb</th>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Capacity</th>
                      <th className="px-4 py-3">Setup</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedVenues.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-[#EDE4D8]/60 last:border-0"
                      >
                        <td className="px-4 py-3">
                          {row.image_url ? (
                            <img
                              src={row.image_url}
                              alt=""
                              className="h-14 w-20 rounded-lg object-cover"
                            />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#332C26]">{row.title}</td>
                        <td className="px-4 py-3 text-[#565b59]">
                          {row.capacity?.trim() || "—"}
                        </td>
                        <td className="px-4 py-3 text-[#565b59]">
                          {row.setup?.trim() || "—"}
                        </td>
                        <td className="space-x-2 px-4 py-3 text-right">
                          <AdminRowActions
                            onEdit={() => openEditVenue(row)}
                            onDelete={() => removeVenue(row)}
                            deleteBusy={venueDeleteBusyId === row.id}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
            {sortedVenues.length > 0 ? (
              <ListPagination {...venuePagination} itemLabel="venues" />
            ) : null}
          </div>
        </div>
      ) : null}

      {editAdvImg ? (
        <EventsAdminFormModal
          title="Edit gallery photo"
          saving={editAdvImgSaving}
          onClose={() => {
            setEditAdvImg(null);
            setEditAdvImgFile(null);
          }}
          onSave={saveEditAdvImg}
        >
          <Field label="Caption (optional)">
            <input
              className={inputClass}
              value={editAdvImgForm.title}
              onChange={(e) =>
                setEditAdvImgForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </Field>
          <Field label="Sort order (optional)">
            <input
              className={inputClass}
              type="number"
              min={0}
              value={editAdvImgForm.sort_order}
              onChange={(e) =>
                setEditAdvImgForm((f) => ({
                  ...f,
                  sort_order: e.target.value,
                }))
              }
            />
          </Field>
          <label className="flex items-center gap-2 text-sm text-[#42483A]">
            <input
              type="checkbox"
              checked={editAdvImgForm.show_on_landing}
              onChange={(e) =>
                setEditAdvImgForm((f) => ({
                  ...f,
                  show_on_landing: e.target.checked,
                }))
              }
            />
            Show image on main /events ({landingSectionLabel})
          </label>
          <AdminImageUpload
            title="Replace image (optional)"
            file={editAdvImgFile}
            existingUrl={editAdvImg.image_url}
            optional
            onFileChange={setEditAdvImgFile}
          />
        </EventsAdminFormModal>
      ) : null}

      {expAddModalOpen ? (
        <EventsAdminFormModal
          title={`Add ${featureTypesTabLabel.toLowerCase()} row`}
          saving={expAddSaving}
          saveLabel="Add row"
          onClose={() => setExpAddModalOpen(false)}
          onSave={addExperience}
        >
          <Field label="Title">
            <input
              className={inputClass}
              value={expAdd.title}
              onChange={(e) =>
                setExpAdd((f) => ({ ...f, title: e.target.value }))
              }
            />
          </Field>
          <ExperienceIconSelect
            value={expAdd.icon_key}
            onChange={(icon_key) => setExpAdd((f) => ({ ...f, icon_key }))}
          />
        </EventsAdminFormModal>
      ) : null}

      {editExp ? (
        <EventsAdminFormModal
          title={`Edit ${featureTypesTabLabel.toLowerCase()} row`}
          saving={editExpSaving}
          onClose={() => setEditExp(null)}
          onSave={saveEditExp}
        >
          <Field label="Title">
            <input
              className={inputClass}
              value={editExpForm.title}
              onChange={(e) =>
                setEditExpForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </Field>
          <ExperienceIconSelect
            value={editExpForm.icon_key}
            onChange={(icon_key) =>
              setEditExpForm((f) => ({ ...f, icon_key }))
            }
          />
          <Field label="Sort order (optional)">
            <input
              className={inputClass}
              type="number"
              min={0}
              value={editExpForm.sort_order}
              onChange={(e) =>
                setEditExpForm((f) => ({ ...f, sort_order: e.target.value }))
              }
            />
          </Field>
        </EventsAdminFormModal>
      ) : null}

      {editVenue ? (
        <EventsAdminFormModal
          title="Edit venue card"
          saving={editVenueSaving}
          onClose={() => {
            setEditVenue(null);
            setEditVenueFile(null);
          }}
          onSave={saveEditVenue}
        >
          <Field label="Title">
            <input
              className={inputClass}
              value={editVenueForm.title}
              onChange={(e) =>
                setEditVenueForm((f) => ({ ...f, title: e.target.value }))
              }
            />
          </Field>
          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-[72px]`}
              value={editVenueForm.description}
              onChange={(e) =>
                setEditVenueForm((f) => ({
                  ...f,
                  description: e.target.value,
                }))
              }
            />
          </Field>
          <div className={formTwoColPairedRowClass}>
            <Field label="Capacity label">
              <input
                className={inputClass}
                value={editVenueForm.capacity}
                onChange={(e) =>
                  setEditVenueForm((f) => ({
                    ...f,
                    capacity: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Setup label">
              <input
                className={inputClass}
                value={editVenueForm.setup}
                onChange={(e) =>
                  setEditVenueForm((f) => ({ ...f, setup: e.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Sort order (optional)">
            <input
              className={inputClass}
              type="number"
              min={0}
              value={editVenueForm.sort_order}
              onChange={(e) =>
                setEditVenueForm((f) => ({
                  ...f,
                  sort_order: e.target.value,
                }))
              }
            />
          </Field>
          <AdminImageUpload
            title="Replace venue image (optional)"
            file={editVenueFile}
            existingUrl={editVenue.image_url}
            optional
            onFileChange={setEditVenueFile}
          />
        </EventsAdminFormModal>
      ) : null}
    </TabbedPageShell>
  );
}