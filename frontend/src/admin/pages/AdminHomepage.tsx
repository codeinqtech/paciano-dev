import { useCallback, useEffect, useState, type ReactNode } from "react";
import {
  Film,
  ImageIcon,
  MapPin,
  Plus,
  Trash2,
  Pencil,
  Video,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { notifyCmsUpdated } from "@/lib/cmsAutoRefresh";
import {
  MediaFileUploadZone,
  VideoCompressionPanel,
  type VideoCompressionInfo,
} from "../components/MediaFileUploadZone";
import { apiRequest, apiUpload } from "../../api/client";
import { useAuth } from "@/context/AuthContext";
import { resolveMediaUrl } from "../../utils/resolveMediaUrl";
import {
  AdminListSearchBar,
  ListPagination,
} from "../components/ListPagination";
import { useClientPagination } from "../hooks/useClientPagination";
import {
  IMAGE_UPLOAD_MAX_BYTES,
  IMAGE_UPLOAD_MAX_MB,
  VIDEO_UPLOAD_MAX_BYTES,
  VIDEO_UPLOAD_MAX_MB,
} from "../constants/mediaUploadLimits";
import { captureVideoThumbnail } from "../utils/captureVideoThumbnail";

import {
  AdminCmsPageHeader,
  AdminCmsPageRoot,
  AdminCmsTabbedCard,
} from "../components/AdminCmsPageLayout";

/** Homepage hero allows one active banner slide at a time in admin. */
const BANNER_MAX_SLIDES = 1;

import type { HomeFeatureLabel } from "@/hooks/useHomeContent";

type TabId = "banner" | "location" | "testimonials" | "memories";

const TABS: { id: TabId; label: string; icon: typeof ImageIcon }[] = [
  { id: "banner", label: "Banner", icon: ImageIcon },
  { id: "location", label: "Our location", icon: MapPin },
  // { id: "testimonials", label: "Real people. Real moments" },
  { id: "memories", label: "POSTCARDS FROM PACIANO", icon: Video },
];

type PostcardsForm = {
  section_label: string;
  heading_primary: string;
  heading_accent: string;
  description: string;
};

type BannerRow = {
  id: number;
  media_type: "image" | "video";
  url: string;
  sort_order: number;
  file_name?: string;
};

type LocationForm = {
  eyebrow: string;
  heading_primary: string;
  heading_accent: string;
  description: string;
  feature_labels: HomeFeatureLabel[];
  landscape_image_url: string | null;
};

type ReviewRow = {
  id: number;
  reviewer_name: string;
  location: string;
  display_title: string | null;
  thumbnail_url: string | null;
  video_url: string | null;
  sort_order: number;
};

const defaultFeatures = (): HomeFeatureLabel[] => [
  { line1: "Scenic", line2: "Surroundings" },
  { line1: "Easy", line2: "Access" },
  { line1: "By The", line2: "River" },
  { line1: "Wild", line2: "Retreat" },
];

export default function AdminHomepage() {
  const { isSuperAdmin } = useAuth();
  const [tab, setTab] = useState<TabId>("banner");
  const [loading, setLoading] = useState(true);

  const [banners, setBanners] = useState<BannerRow[]>([]);
  const [bannerModal, setBannerModal] = useState(false);
  const [bannerType, setBannerType] = useState<"image" | "video">("image");
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerSort, setBannerSort] = useState(0);
  const [bannerSaving, setBannerSaving] = useState(false);
  const [bannerVideoCompression, setBannerVideoCompression] =
    useState<VideoCompressionInfo | null>(null);
  const [bannerUploadError, setBannerUploadError] = useState<string | null>(
    null,
  );
  const [reviewVideoCompression, setReviewVideoCompression] =
    useState<VideoCompressionInfo | null>(null);

  const [locationForm, setLocationForm] = useState<LocationForm>({
    eyebrow: "",
    heading_primary: "",
    heading_accent: "",
    description: "",
    feature_labels: defaultFeatures(),
    landscape_image_url: null,
  });
  const [landscapeFile, setLandscapeFile] = useState<File | null>(null);
  const [locationSaving, setLocationSaving] = useState(false);

  const [postcardsForm, setPostcardsForm] = useState<PostcardsForm>({
    section_label: "",
    heading_primary: "",
    heading_accent: "",
    description: "",
  });
  const [postcardsSaving, setPostcardsSaving] = useState(false);

  const [reviews, setReviews] = useState<ReviewRow[]>([]);
  const [reviewModal, setReviewModal] = useState(false);
  const [reviewForm, setReviewForm] = useState<{
    id?: number;
    reviewer_name: string;
    location: string;
    display_title: string;
    sort_order: number;
  }>({
    reviewer_name: "",
    location: "",
    display_title: "",
    sort_order: 0,
  });
  const [thumbFile, setThumbFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [reviewSaving, setReviewSaving] = useState(false);
  const [thumbCapturePending, setThumbCapturePending] = useState(false);

  const handleReviewVideoFile = async (file: File | null) => {
    setVideoFile(file);
    setReviewVideoCompression(null);

    if (!file) {
      return;
    }

    setThumbCapturePending(true);
    try {
      const poster = await captureVideoThumbnail(file);
      setThumbFile(poster);
    } catch {
      toast.message(
        "Could not grab a frame from this video. Upload a thumbnail image manually.",
      );
    } finally {
      setThumbCapturePending(false);
    }
  };

  const {
    paginatedItems: pagedBanners,
    paginationProps: bannerPagination,
    listSearch: bannerListSearch,
  } = useClientPagination(banners, { pageSize: 5 });
  const {
    paginatedItems: pagedReviews,
    paginationProps: reviewPagination,
    listSearch: reviewListSearch,
  } = useClientPagination(reviews, { pageSize: 10 });

  const loadBanners = useCallback(async () => {
    const res = await apiRequest<{ data: BannerRow[] }>(
      "/admin/home/banner-slides",
    );
    setBanners(res.data ?? []);
  }, []);

  const loadLocation = useCallback(async () => {
    const res = await apiRequest<{ data: LocationForm }>("/admin/home/location");
    const d = res.data;
    if (d) {
      setLocationForm({
        eyebrow: d.eyebrow ?? "",
        heading_primary: d.heading_primary ?? "",
        heading_accent: d.heading_accent ?? "",
        description: d.description ?? "",
        feature_labels:
          d.feature_labels?.length === 4
            ? d.feature_labels
            : defaultFeatures(),
        landscape_image_url: d.landscape_image_url ?? null,
      });
    }
  }, []);

  const loadReviews = useCallback(async () => {
    const res = await apiRequest<{ data: ReviewRow[] }>(
      "/admin/home/review-videos",
    );
    setReviews(res.data ?? []);
  }, []);

  const loadPostcards = useCallback(async () => {
    const res = await apiRequest<{ data: PostcardsForm }>(
      "/admin/home/postcards-section",
    );
    const d = res.data;
    if (d) {
      setPostcardsForm({
        section_label: d.section_label ?? "",
        heading_primary: d.heading_primary ?? "",
        heading_accent: d.heading_accent ?? "",
        description: d.description ?? "",
      });
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      await Promise.all([
        loadBanners(),
        loadLocation(),
        loadPostcards(),
        loadReviews(),
      ]);
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Could not load homepage content");
    } finally {
      setLoading(false);
    }
  }, [loadBanners, loadLocation, loadPostcards, loadReviews]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const saveBanner = async () => {
    if (!bannerFile) {
      toast.error("Choose an image or video file");
      return;
    }
    const maxBytes =
      bannerType === "video" ? VIDEO_UPLOAD_MAX_BYTES : IMAGE_UPLOAD_MAX_BYTES;
    if (bannerFile.size > maxBytes) {
      toast.error(
        bannerType === "video"
          ? `Video must be ${VIDEO_UPLOAD_MAX_MB} MB or less before upload.`
          : `Image must be ${IMAGE_UPLOAD_MAX_MB} MB or less before upload.`,
      );
      return;
    }
    setBannerSaving(true);
    setBannerUploadError(null);
    try {
      const fd = new FormData();
      fd.append("media_type", bannerType);
      fd.append("file", bannerFile);
      fd.append("sort_order", String(bannerSort));
      const res = await apiUpload<{
        video_compression?: VideoCompressionInfo;
      }>("/admin/home/banner-slides", fd, "POST", {
        timeoutMs: bannerType === "video" ? 600_000 : 120_000,
      });
      await loadBanners();
      if (bannerType === "video") {
        toast.success("Banner video uploaded");
        notifyCmsUpdated();
        if (isSuperAdmin && res.video_compression) {
          setBannerVideoCompression(res.video_compression);
        } else {
          setBannerModal(false);
          setBannerFile(null);
          setBannerVideoCompression(null);
        }
      } else {
        toast.success("Banner slide added");
        notifyCmsUpdated();
        setBannerModal(false);
        setBannerFile(null);
        setBannerVideoCompression(null);
      }
    } catch (e) {
      const err = e as { message?: string };
      const msg = err.message || "Upload failed";
      setBannerUploadError(msg);
      toast.error(msg);
    } finally {
      setBannerSaving(false);
    }
  };

  const removeBanner = async (row: BannerRow) => {
    if (!window.confirm("Remove this banner slide from the homepage?")) return;
    try {
      await apiRequest(`/admin/home/banner-slides/${row.id}`, {
        method: "DELETE",
      });
      toast.success("Slide removed");
      notifyCmsUpdated();
      await loadBanners();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Delete failed");
    }
  };

  const savePostcards = async () => {
    setPostcardsSaving(true);
    try {
      await apiRequest("/admin/home/postcards-section", {
        method: "PUT",
        body: JSON.stringify({
          section_label: postcardsForm.section_label.trim(),
          heading_primary: postcardsForm.heading_primary.trim(),
          heading_accent: postcardsForm.heading_accent.trim(),
          description: postcardsForm.description.trim(),
        }),
      });
      toast.success("Postcards section saved");
      notifyCmsUpdated();
      await loadPostcards();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setPostcardsSaving(false);
    }
  };

  const saveLocation = async () => {
    setLocationSaving(true);
    try {
      const fd = new FormData();
      fd.append("eyebrow", locationForm.eyebrow.trim());
      fd.append("heading_primary", locationForm.heading_primary.trim());
      fd.append("heading_accent", locationForm.heading_accent.trim());
      fd.append("description", locationForm.description.trim());
      fd.append("feature_labels", JSON.stringify(locationForm.feature_labels));
      if (landscapeFile) {
        fd.append("landscape_image", landscapeFile);
      }
      await apiUpload("/admin/home/location", fd);
      toast.success("Location section saved");
      notifyCmsUpdated();
      setLandscapeFile(null);
      await loadLocation();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setLocationSaving(false);
    }
  };

  const openReviewCreate = () => {
    setReviewForm({
      reviewer_name: "",
      location: "",
      display_title: "",
      sort_order: 0,
    });
    setThumbFile(null);
    setVideoFile(null);
    setThumbCapturePending(false);
    setReviewVideoCompression(null);
    setReviewModal(true);
  };

  const openReviewEdit = (row: ReviewRow) => {
    setReviewForm({
      id: row.id,
      reviewer_name: row.reviewer_name,
      location: row.location,
      display_title: row.display_title ?? "",
      sort_order: row.sort_order,
    });
    setThumbFile(null);
    setVideoFile(null);
    setThumbCapturePending(false);
    setReviewVideoCompression(null);
    setReviewModal(true);
  };

  const saveReview = async () => {
    if (!reviewForm.reviewer_name.trim()) {
      toast.error("Reviewer name is required");
      return;
    }
    if (!reviewForm.id && !videoFile) {
      toast.error("Video file is required");
      return;
    }
    if (thumbCapturePending) {
      toast.message("Generating thumbnail from video…");
      return;
    }
    if (videoFile && videoFile.size > VIDEO_UPLOAD_MAX_BYTES) {
      toast.error(`Video must be ${VIDEO_UPLOAD_MAX_MB} MB or less before upload.`);
      return;
    }
    setReviewSaving(true);
    try {
      const fd = new FormData();
      fd.append("reviewer_name", reviewForm.reviewer_name.trim());
      fd.append("location", (reviewForm.location ?? "").trim());
      if (reviewForm.display_title.trim()) {
        fd.append("display_title", reviewForm.display_title.trim());
      }
      fd.append("sort_order", String(reviewForm.sort_order));
      if (thumbFile) fd.append("thumbnail", thumbFile);
      if (videoFile) fd.append("video", videoFile);

      const uploadOpts = videoFile
        ? { timeoutMs: 600_000 as const }
        : undefined;

      let compression: VideoCompressionInfo | undefined;
      if (reviewForm.id) {
        const res = await apiUpload<{ video_compression?: VideoCompressionInfo }>(
          `/admin/home/review-videos/${reviewForm.id}`,
          fd,
          "POST",
          uploadOpts,
        );
        compression = res.video_compression;
        toast.success("Review video updated");
        notifyCmsUpdated();
      } else {
        const res = await apiUpload<{ video_compression?: VideoCompressionInfo }>(
          "/admin/home/review-videos",
          fd,
          "POST",
          uploadOpts,
        );
        compression = res.video_compression;
        toast.success("Review video added");
        notifyCmsUpdated();
      }
      await loadReviews();
      if (videoFile && compression && isSuperAdmin) {
        setReviewVideoCompression(compression);
      } else {
        setReviewModal(false);
        setReviewVideoCompression(null);
      }
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Save failed");
    } finally {
      setReviewSaving(false);
    }
  };

  const removeReview = async (row: ReviewRow) => {
    if (!window.confirm(`Remove video from ${row.reviewer_name}?`)) return;
    try {
      await apiRequest(`/admin/home/review-videos/${row.id}`, {
        method: "DELETE",
      });
      toast.success("Removed");
      notifyCmsUpdated();
      await loadReviews();
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Delete failed");
    }
  };

  if (loading) {
    return (
      <AdminCmsPageRoot>
        <p className="text-sm admin-card-muted py-6">
          Loading homepage content…
        </p>
      </AdminCmsPageRoot>
    );
  }

  return (
    <AdminCmsPageRoot>
      <AdminCmsPageHeader
        title="Homepage"
        subtitle="Manage banner slides, the location section, and guest review videos. Images: max 5 MB upload, saved as WebP. Videos: max 50 MB upload, then compressed with ffmpeg when available on the server."
        // badge="Page Settings"
      />
      <AdminCmsTabbedCard
        tabs={TABS}
        activeTab={tab}
        onTabChange={(id) => setTab(id as TabId)}
      >
      {tab === "banner" ? (
        <section className="space-y-4">
          <div
            className="rounded-2xl border border-[#E8DFD0] bg-[#FAF7F2] px-4 py-3 text-sm leading-relaxed text-[#5C534A]"
            role="note"
          >
            <p className="font-semibold text-[#332C26]">Hero banner — one slide at a time</p>
            <p className="mt-1 admin-card-muted">
              The homepage hero can show only one banner slide (image or video)
              from the CMS. To replace it, remove the current slide first, then
              use <span className="font-medium text-[#332C26]">Add slide</span>.
              {/* Until the existing slide is removed, Add slide stays hidden. */}
            </p>
          </div>

          {banners.length < BANNER_MAX_SLIDES ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setBannerType("image");
                  setBannerSort(banners.length * 10);
                  setBannerFile(null);
                  setBannerVideoCompression(null);
                  setBannerUploadError(null);
                  setBannerModal(true);
                }}
                className="inline-flex items-center gap-2 rounded-xl admin-btn-gold px-4 py-2 text-sm font-semibold"
              >
                <Plus className="h-4 w-4" />
                Add slide
              </button>
            </div>
          ) : null}

          <div className="admin-card overflow-hidden rounded-2xl">
            {banners.length === 0 ? (
              <p className="p-6 text-sm admin-card-muted">
                No banner slide yet. Use Add slide to upload a hero image or
                video.
              </p>
            ) : (
              <>
                <AdminListSearchBar
                  {...bannerListSearch}
                  placeholder="Search banner slides…"
                />
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#EDE4D8] bg-[#FAF7F2]/80 text-left text-xs uppercase tracking-wide text-[#6E655C]">
                    <tr>
                      <th className="px-4 py-3">Preview</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedBanners.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-[#EDE4D8]/60 last:border-0"
                      >
                        <td className="px-4 py-3">
                          {row.media_type === "image" ? (
                            <img
                              src={resolveMediaUrl(row.url) ?? row.url}
                              alt=""
                              className="h-14 w-28 rounded-lg object-cover"
                            />
                          ) : (
                            <video
                              src={resolveMediaUrl(row.url) ?? row.url}
                              className="h-14 w-28 rounded-lg object-cover"
                              muted
                              playsInline
                            />
                          )}
                        </td>
                        <td className="px-4 py-3 capitalize">{row.media_type}</td>
                        <td className="px-4 py-3">{row.sort_order}</td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => removeBanner(row)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
            {banners.length > 0 ? (
              <ListPagination {...bannerPagination} itemLabel="slides" />
            ) : null}
          </div>
        </section>
      ) : null}

      {tab === "location" ? (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#332C26]">
            Our location section
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {/*
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-[#6E655C]">
                Small line above the main heading
              </span>
              <input
                className="admin-input mt-1 w-full rounded-xl px-4 py-2.5"
                value={locationForm.eyebrow}
                onChange={(e) =>
                  setLocationForm((f) => ({ ...f, eyebrow: e.target.value }))
                }
              />
            </label>
            */}
            <label className="block">
              <span className="text-xs font-medium text-[#6E655C]">
                Heading line 1
              </span>
              <input
                className="admin-input mt-1 w-full rounded-xl px-4 py-2.5"
                value={locationForm.heading_primary}
                onChange={(e) =>
                  setLocationForm((f) => ({
                    ...f,
                    heading_primary: e.target.value,
                  }))
                }
              />
            </label>
            <label className="block">
              <span className="text-xs font-medium text-[#6E655C]">
                Heading accent (italic)
              </span>
              <input
                className="admin-input mt-1 w-full rounded-xl px-4 py-2.5"
                value={locationForm.heading_accent}
                onChange={(e) =>
                  setLocationForm((f) => ({
                    ...f,
                    heading_accent: e.target.value,
                  }))
                }
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="text-xs font-medium text-[#6E655C]">
                Description
              </span>
              <textarea
                className="admin-input mt-1 w-full min-h-[100px] rounded-xl px-4 py-3 text-sm"
                value={locationForm.description}
                onChange={(e) =>
                  setLocationForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
            </label>
          </div>
          <div>
            {/* <p className="text-xs font-medium text-[#6E655C] mb-2">
              Feature labels (4 icons)
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              {locationForm.feature_labels.map((feat, idx) => (
                <div
                  key={idx}
                  className="flex gap-2 rounded-xl border border-[#EDE4D8] p-3"
                >
                  <input
                    className="admin-input flex-1 rounded-lg px-3 py-2 text-sm"
                    placeholder="Line 1"
                    value={feat.line1}
                    onChange={(e) => {
                      const next = [...locationForm.feature_labels];
                      next[idx] = { ...next[idx], line1: e.target.value };
                      setLocationForm((f) => ({
                        ...f,
                        feature_labels: next,
                      }));
                    }}
                  />
                  <input
                    className="admin-input flex-1 rounded-lg px-3 py-2 text-sm"
                    placeholder="Line 2"
                    value={feat.line2}
                    onChange={(e) => {
                      const next = [...locationForm.feature_labels];
                      next[idx] = { ...next[idx], line2: e.target.value };
                      setLocationForm((f) => ({
                        ...f,
                        feature_labels: next,
                      }));
                    }}
                  />
                </div>
              ))}
            </div> */}
          </div>
          {/*
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#6E655C]">
              Landscape photo
            </p>
            <MediaFileUploadZone
              variant="image"
              title="Location section image"
              hint="Wide landscape — converted to WebP on upload"
              optional
              file={landscapeFile}
              existingPreviewUrl={locationForm.landscape_image_url}
              onFileChange={setLandscapeFile}
            />
          </div>
          */}
          <button
            type="button"
            disabled={locationSaving}
            onClick={saveLocation}
            className="rounded-xl admin-btn-gold px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {locationSaving ? "Saving…" : "Save location section"}
          </button>
        </section>
      ) : null}

      {tab === "testimonials" ? (
        <section>
          <p className="text-sm text-[#332C26]">
            The <strong>Real people. Real moments</strong> carousel uses the
            built-in testimonials on the site. No admin changes are needed for
            this section right now.
          </p>
        </section>
      ) : null}

      {tab === "memories" ? (
        <section className="space-y-4">
          <div className="admin-card rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-[#332C26]">
              Homepage heading and text
            </h2>
            <p className="text-sm text-[#6E655C] -mt-2">
              These fields control the title and description above the video
              cards on the home page.
            </p>
            {/*
            <label className="block">
              <span className="text-xs font-medium text-[#6E655C]">
                Eyebrow (small line above heading)
              </span>
              <input
                className="admin-input mt-1 w-full rounded-xl px-4 py-2.5"
                placeholder="e.g. POSTCARDS FROM PACIANO"
                value={postcardsForm.section_label}
                onChange={(e) =>
                  setPostcardsForm((f) => ({
                    ...f,
                    section_label: e.target.value,
                  }))
                }
              />
            </label>
            */}
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-medium text-[#6E655C]">
                  Main heading — first line
                </span>
                <input
                  className="admin-input mt-1 w-full rounded-xl px-4 py-2.5"
                  value={postcardsForm.heading_primary}
                  onChange={(e) =>
                    setPostcardsForm((f) => ({
                      ...f,
                      heading_primary: e.target.value,
                    }))
                  }
                />
              </label>
              <label className="block">
                <span className="text-xs font-medium text-[#6E655C]">
                  Main heading — green italic line
                </span>
                <input
                  className="admin-input mt-1 w-full rounded-xl px-4 py-2.5"
                  value={postcardsForm.heading_accent}
                  onChange={(e) =>
                    setPostcardsForm((f) => ({
                      ...f,
                      heading_accent: e.target.value,
                    }))
                  }
                />
              </label>
            </div>
            <label className="block">
              <span className="text-xs font-medium text-[#6E655C]">
                Description under the heading
              </span>
              <textarea
                className="admin-input mt-1 w-full min-h-[100px] rounded-xl px-4 py-3 text-sm"
                value={postcardsForm.description}
                onChange={(e) =>
                  setPostcardsForm((f) => ({
                    ...f,
                    description: e.target.value,
                  }))
                }
              />
            </label>
            <button
              type="button"
              disabled={postcardsSaving}
              onClick={savePostcards}
              className="rounded-xl admin-btn-gold px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {postcardsSaving ? "Saving…" : "Save heading and text"}
            </button>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={openReviewCreate}
              className="inline-flex items-center gap-2 rounded-xl admin-btn-gold px-4 py-2 text-sm font-semibold"
            >
              <Plus className="h-4 w-4" />
              Add review video
            </button>
          </div>
          <div className="admin-card overflow-hidden rounded-2xl">
            {reviews.length === 0 ? (
              <p className="p-6 text-sm admin-card-muted">
                No review videos yet. Add a cover image and video for each
                story.
              </p>
            ) : (
              <>
                <AdminListSearchBar
                  {...reviewListSearch}
                  placeholder="Search review videos…"
                />
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="border-b border-[#EDE4D8] bg-[#FAF7F2]/80 text-left text-xs uppercase tracking-wide text-[#6E655C]">
                    <tr>
                      <th className="px-4 py-3">Thumb</th>
                      <th className="px-4 py-3">Reviewer</th>
                      <th className="px-4 py-3">Order</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pagedReviews.map((row) => (
                      <tr
                        key={row.id}
                        className="border-b border-[#EDE4D8]/60 last:border-0"
                      >
                        <td className="px-4 py-3">
                          {row.thumbnail_url ? (
                            <img
                              src={
                                resolveMediaUrl(row.thumbnail_url) ??
                                row.thumbnail_url
                              }
                              alt=""
                              className="h-14 w-20 rounded-lg object-cover"
                            />
                          ) : (
                            "—"
                          )}
                        </td>
                        <td className="px-4 py-3">{row.reviewer_name}</td>
                        <td className="px-4 py-3">{row.sort_order}</td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <button
                            type="button"
                            onClick={() => openReviewEdit(row)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[#3d4a22] hover:bg-[#FAF7F2]"
                          >
                            <Pencil className="h-4 w-4" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => removeReview(row)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                            Remove
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </>
            )}
            {reviews.length > 0 ? (
              <ListPagination {...reviewPagination} itemLabel="videos" />
            ) : null}
          </div>
        </section>
      ) : null}
      </AdminCmsTabbedCard>

      {bannerModal ? (
        <FormModal
          title="Add banner slide"
          onClose={() => {
            setBannerModal(false);
            setBannerFile(null);
            setBannerVideoCompression(null);
            setBannerUploadError(null);
          }}
          onSave={
            bannerVideoCompression
              ? () => {
                  setBannerModal(false);
                  setBannerFile(null);
                  setBannerVideoCompression(null);
                }
              : saveBanner
          }
          saving={bannerSaving}
          saveLabel={bannerVideoCompression ? "Done" : "Upload slide"}
        >
          <Field label="Slide type">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setBannerType("image");
                  setBannerFile(null);
                  setBannerVideoCompression(null);
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  bannerType === "image"
                    ? "border-[#68704D] bg-[#68704D]/10 text-[#3d4a22]"
                    : "border-[#EDE4D8] bg-white text-[#6E655C] hover:border-[#cfc5b8]"
                }`}
              >
                <ImageIcon className="h-4 w-4" />
                Image
              </button>
              <button
                type="button"
                onClick={() => {
                  setBannerType("video");
                  setBannerFile(null);
                  setBannerVideoCompression(null);
                }}
                className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
                  bannerType === "video"
                    ? "border-[#4a5568] bg-[#4a5568]/10 text-[#2d3748]"
                    : "border-[#EDE4D8] bg-white text-[#6E655C] hover:border-[#cfc5b8]"
                }`}
              >
                <Film className="h-4 w-4" />
                Video
              </button>
            </div>
          </Field>
          <MediaFileUploadZone
            variant={bannerType === "image" ? "image" : "video"}
            title={
              bannerType === "image" ? "Hero banner image" : "Hero banner video"
            }
            hint={
              bannerType === "image"
                ? "PNG/JPG — saved as WebP"
                : `MP4/MOV up to ${VIDEO_UPLOAD_MAX_MB} MB. Compressed on the server when ffmpeg is available.`
            }
            file={bannerFile}
            onFileChange={(f) => {
              setBannerFile(f);
              setBannerVideoCompression(null);
            }}
          />
          {bannerType === "video" && bannerVideoCompression ? (
            <VideoCompressionPanel info={bannerVideoCompression} />
          ) : null}
          {bannerUploadError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900">
              {bannerUploadError}
            </div>
          ) : null}
          <Field label="Sort order (lower shows first)">
            <input
              type="number"
              min={0}
              className="admin-input w-full rounded-xl px-4 py-2.5"
              value={bannerSort}
              onChange={(e) =>
                setBannerSort(parseInt(e.target.value, 10) || 0)
              }
            />
          </Field>
        </FormModal>
      ) : null}

      {reviewModal ? (
        <FormModal
          title={reviewForm.id ? "Edit review video" : "Add review video"}
          onClose={() => {
            setReviewModal(false);
            setReviewVideoCompression(null);
          }}
          onSave={
            reviewVideoCompression
              ? () => {
                  setReviewModal(false);
                  setReviewVideoCompression(null);
                }
              : saveReview
          }
          saving={reviewSaving}
          saveLabel={reviewVideoCompression ? "Done" : "Save"}
          wide
        >
          <p className="text-xs text-[#6E655C] -mt-2 mb-1">
            Add a cover image and video clip for the home page carousel. Only
            the reviewer name appears under each card on the site.
          </p>

          <FormSection title="Video details">
            <Field label="Reviewer name *">
              <input
                className="admin-input w-full rounded-xl px-4 py-2.5"
                placeholder="e.g. Amar Banerjee"
                value={reviewForm.reviewer_name}
                onChange={(e) =>
                  setReviewForm((f) => ({
                    ...f,
                    reviewer_name: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Optional card title (defaults to reviewer name)">
              <input
                className="admin-input w-full rounded-xl px-4 py-2.5"
                placeholder="Leave blank to use reviewer name"
                value={reviewForm.display_title}
                onChange={(e) =>
                  setReviewForm((f) => ({
                    ...f,
                    display_title: e.target.value,
                  }))
                }
              />
            </Field>
            <Field label="Sort order">
              <input
                type="number"
                min={0}
                className="admin-input w-full max-w-[140px] rounded-xl px-4 py-2.5"
                value={reviewForm.sort_order}
                onChange={(e) =>
                  setReviewForm((f) => ({
                    ...f,
                    sort_order: parseInt(e.target.value, 10) || 0,
                  }))
                }
              />
            </Field>
          </FormSection>

          <FormSection title="Upload files">
            <div className="grid gap-4 sm:grid-cols-2">
              <MediaFileUploadZone
                variant="image"
                title="Thumbnail"
                hint={
                  thumbCapturePending
                    ? "Generating preview from video…"
                    : "Optional — a frame is captured in your browser when you pick a video"
                }
                optional
                file={thumbFile}
                existingPreviewUrl={
                  videoFile
                    ? null
                    : reviewForm.id
                      ? reviews.find((r) => r.id === reviewForm.id)
                          ?.thumbnail_url ?? null
                      : null
                }
                onFileChange={setThumbFile}
              />
              <MediaFileUploadZone
                variant="video"
                title="Video file"
                hint={`Up to ${VIDEO_UPLOAD_MAX_MB} MB. Compressed on upload when ffmpeg is available.`}
                required={!reviewForm.id}
                optional={!!reviewForm.id}
                file={videoFile}
                onFileChange={handleReviewVideoFile}
              />
            </div>
            {reviewVideoCompression ? (
              <VideoCompressionPanel info={reviewVideoCompression} />
            ) : null}
          </FormSection>
        </FormModal>
      ) : null}
    </AdminCmsPageRoot>
  );
}

function Field({
  label,
  children,
  className = "",
  required = false,
}: {
  label: string;
  children: ReactNode;
  className?: string;
  required?: boolean;
}) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-xs font-medium text-[#6E655C]">
        {label}
        {required ? (
          <span className="ml-0.5 text-[#8B0000]" aria-hidden="true">
            *
          </span>
        ) : null}
      </label>
      {children}
    </div>
  );
}

function FormSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4 rounded-xl border border-[#EDE4D8] bg-[#FAF7F2]/50 p-4">
      <h4 className="text-xs font-semibold uppercase tracking-wide text-[#68704D]">
        {title}
      </h4>
      <div className="space-y-4">{children}</div>
    </div>
  );
}

function FormModal({
  title,
  children,
  onClose,
  onSave,
  saving,
  saveLabel = "Save",
  wide = false,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  onSave: () => void;
  saving: boolean;
  saveLabel?: string;
  wide?: boolean;
}) {
  return (
    <div
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center bg-black/45 p-4"
      onClick={onClose}
    >
      <div
        className={`admin-card max-h-[92vh] w-full overflow-y-auto rounded-2xl p-6 shadow-xl ${
          wide ? "max-w-2xl" : "max-w-lg"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <h2 className="text-lg font-semibold admin-page-title">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#6E655C] hover:bg-[#EDE4D8]/60 hover:text-[#332C26]"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="space-y-5">{children}</div>
        <div className="mt-8 flex justify-end gap-3 border-t border-[#EDE4D8] pt-6">
          <button
            type="button"
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#6E655C] hover:bg-[#FAF7F2]"
            onClick={onClose}
            disabled={saving}
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-xl admin-btn-gold px-6 py-2.5 text-sm font-semibold disabled:opacity-60"
          >
            {saving ? "Saving…" : saveLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
