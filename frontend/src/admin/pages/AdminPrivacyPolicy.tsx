import { useEffect, useState } from "react";
import { Save } from "@/components/common/icons";
import {
  FileText,
  ListPlus,
  Image as ImageIcon,
  Upload,
  Trash2,
  UsersRound,
  Laptop,
  ShieldCheck,
  Share2,
  Cookie,
  FilePenLine,
  RefreshCw,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

import {
  getPrivacyPolicy,
  updatePrivacyPolicy,
  type PrivacyPolicyData,
  type PrivacyPolicySection,
} from "@/admin/services/privacyPolicyService";
import { notifyCmsUpdated } from "@/lib/cmsAutoRefresh";

type TabType = "banner" | "general" | "sections";

const DEFAULT_HERO_EYEBROW = "Privacy & Data Protection";
const DEFAULT_HERO_TITLE = "Privacy Policy";
const DEFAULT_BANNER_SLOGAN = "Your privacy matters to us.";

const DEFAULT_BANNER_DESCRIPTION =
  "At Paciano Hospitality, we are committed to protecting your personal information and respecting your privacy. This Privacy Policy explains how we collect, use and safeguard your data when you visit our website.";

const DEFAULT_POLICY_INTRODUCTION =
  "For any questions or concerns regarding your privacy, we are always here to assist you.";

const iconOptions = [
  { value: "UsersRound", label: "Users Round", Icon: UsersRound },
  { value: "Laptop", label: "Laptop", Icon: Laptop },
  { value: "ShieldCheck", label: "Shield Check", Icon: ShieldCheck },
  { value: "Share2", label: "Share", Icon: Share2 },
  { value: "Cookie", label: "Cookie", Icon: Cookie },
  { value: "FilePenLine", label: "File Pen Line", Icon: FilePenLine },
  { value: "RefreshCw", label: "Refresh", Icon: RefreshCw },
];

const defaultSections: PrivacyPolicySection[] = [
  {
    icon: "UsersRound",
    title: "Information We Collect",
    description:
      "We may collect personal details such as your name, email address, phone number, booking details and any other information you share with us through forms, inquiries or bookings.",
    is_active: true,
    sort_order: 0,
  },
  {
    icon: "Laptop",
    title: "How We Use Your Information",
    description:
      "Your information helps us process bookings, respond to your inquiries, provide a better experience, share important updates and improve our services.",
    is_active: true,
    sort_order: 1,
  },
  {
    icon: "ShieldCheck",
    title: "Data Protection",
    description:
      "We take appropriate security measures to protect your personal information from unauthorized access, alteration, disclosure or misuse.",
    is_active: true,
    sort_order: 2,
  },
  {
    icon: "Share2",
    title: "Sharing of Information",
    description:
      "We do not sell or rent your personal data. We may share relevant information with trusted service providers (e.g., payment gateways, booking partners) only to the extent necessary to deliver our services.",
    is_active: true,
    sort_order: 3,
  },
  {
    icon: "Cookie",
    title: "Cookies",
    description:
      "Our website uses cookies to enhance your browsing experience, understand website usage and improve performance. You can choose to disable cookies through your browser settings.",
    is_active: true,
    sort_order: 4,
  },
  {
    icon: "FilePenLine",
    title: "Your Choices",
    description:
      "You may contact us at any time to update, correct or request the deletion of your personal information stored with us.",
    is_active: true,
    sort_order: 5,
  },
  {
    icon: "RefreshCw",
    title: "Policy Updates",
    description:
      'We may update this Privacy Policy from time to time. Any changes will be posted on this page with a revised “Last Updated” date.',
    is_active: true,
    sort_order: 6,
  },
];

const defaultSectionDescriptionsByTitle = Object.fromEntries(
  defaultSections.map((section) => [section.title, section.description]),
) as Record<string, string>;

function hydratePolicySectionDescriptions(
  sections: PrivacyPolicySection[],
): PrivacyPolicySection[] {
  return sections.map((section, index) => {
    const title = section.title.trim();
    const description = section.description?.trim();

    return {
      ...section,
      sort_order: section.sort_order ?? index,
      description:
        description ||
        (title ? defaultSectionDescriptionsByTitle[title] : "") ||
        "",
    };
  });
}

const AdminPrivacyPolicy = () => {
  const [activeTab, setActiveTab] = useState<TabType>("banner");
  const [expandedSection, setExpandedSection] = useState<number | null>(0);

  const [banner, setBanner] = useState<File | null>(null);
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [removeBanner, setRemoveBanner] = useState(false);
  const [heroEyebrow, setHeroEyebrow] = useState(DEFAULT_HERO_EYEBROW);
  const [heroTitle, setHeroTitle] = useState(DEFAULT_HERO_TITLE);
  const [bannerSlogan, setBannerSlogan] = useState(DEFAULT_BANNER_SLOGAN);
  const [bannerDescription, setBannerDescription] = useState(DEFAULT_BANNER_DESCRIPTION);

  const [generalData, setGeneralData] = useState({
    introduction: DEFAULT_POLICY_INTRODUCTION,
    last_updated: "",
    contact_email: "info@paciano.in",
  });

  const [sections, setSections] = useState<PrivacyPolicySection[]>(defaultSections);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const tabs = [
    { id: "banner" as const, label: "Hero Banner", icon: ImageIcon },
    { id: "general" as const, label: "General", icon: FileText },
    { id: "sections" as const, label: "Policy Sections", icon: ListPlus },
  ];

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const data: PrivacyPolicyData | null = await getPrivacyPolicy();

        if (!data) return;

        setBannerUrl(data.banner_url ?? null);
        setHeroEyebrow(data.hero_eyebrow ?? DEFAULT_HERO_EYEBROW);
        setHeroTitle(data.hero_title ?? DEFAULT_HERO_TITLE);
        setBannerSlogan(data.banner_slogan ?? DEFAULT_BANNER_SLOGAN);
        setBannerDescription(data.banner_description ?? DEFAULT_BANNER_DESCRIPTION);

        setGeneralData({
          introduction:
            data.introduction?.trim() || DEFAULT_POLICY_INTRODUCTION,
          last_updated: data.last_updated ?? "",
          contact_email: data.contact_email ?? "info@paciano.in",
        });

        const loadedSections = data.sections?.length
          ? data.sections.map((section, index) => ({
              ...section,
              icon: section.icon ?? "ShieldCheck",
              title: section.title ?? "",
              description: section.description ?? "",
              is_active: section.is_active ?? true,
              sort_order: section.sort_order ?? index,
            }))
          : defaultSections;

        const hydratedSections =
          hydratePolicySectionDescriptions(loadedSections);

        setSections(hydratedSections);
        setExpandedSection(hydratedSections.length > 0 ? 0 : null);
      } catch (error) {
        console.error("Privacy Policy loading error:", error);
        setErrorMessage(getErrorMessage(error, "Failed to load Privacy Policy."));
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  useEffect(() => {
    if (!banner) {
      setPreviewUrl(null);
      return;
    }

    const objectUrl = URL.createObjectURL(banner);
    setPreviewUrl(objectUrl);

    return () => URL.revokeObjectURL(objectUrl);
  }, [banner]);

  const currentBannerPreview = previewUrl
    ? previewUrl
    : !removeBanner
      ? bannerUrl
      : null;

  const handleBannerChange = (file: File | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setErrorMessage("Please select a valid image file.");
      return;
    }

    setBanner(file);
    setRemoveBanner(false);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleRemoveBanner = () => {
    setBanner(null);
    setBannerUrl(null);
    setRemoveBanner(true);
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleGeneralChange = (
    field: keyof typeof generalData,
    value: string
  ) => {
    setGeneralData((prev) => ({ ...prev, [field]: value }));
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSectionChange = (
    index: number,
    field: keyof PrivacyPolicySection,
    value: string | boolean
  ) => {
    setSections((prev) =>
      prev.map((section, i) =>
        i === index ? { ...section, [field]: value } : section
      )
    );

    setErrorMessage("");
    setSuccessMessage("");
  };

  const addSection = () => {
    setSections((prev) => {
      const updated = [
        ...prev,
        {
          icon: "ShieldCheck",
          title: "",
          description: "",
          is_active: true,
          sort_order: prev.length,
        },
      ];

      setExpandedSection(updated.length - 1);
      return updated;
    });

    setErrorMessage("");
    setSuccessMessage("");
  };

  const removeSection = (index: number) => {
    setSections((prev) => {
      const updated = prev
        .filter((_, i) => i !== index)
        .map((section, i) => ({
          ...section,
          sort_order: i,
        }));

      setExpandedSection((current) => {
        if (updated.length === 0) return null;
        if (current === null) return 0;
        if (current === index) return Math.min(index, updated.length - 1);
        if (current > index) return current - 1;
        return current;
      });

      return updated;
    });

    setErrorMessage("");
    setSuccessMessage("");
  };

  const moveSection = (index: number, direction: -1 | 1) => {
    const target = index + direction;

    if (target < 0 || target >= sections.length) return;

    setSections((prev) => {
      const updated = [...prev];
      [updated[index], updated[target]] = [updated[target], updated[index]];

      return updated.map((section, i) => ({
        ...section,
        sort_order: i,
      }));
    });

    setExpandedSection((current) => {
      if (current === index) return target;
      if (current === target) return index;
      return current;
    });

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setErrorMessage("");
      setSuccessMessage("");

      const introductionForSave =
        generalData.introduction.trim() || DEFAULT_POLICY_INTRODUCTION;

      if (!generalData.contact_email.trim()) {
        setActiveTab("general");
        setErrorMessage("Please enter a contact email.");
        return;
      }

      const sectionsForSave = hydratePolicySectionDescriptions(sections);

      const incompleteSection = sectionsForSave.find(
        (section) => !section.title.trim() || !section.description.trim(),
      );

      if (incompleteSection) {
        setActiveTab("sections");
        setErrorMessage(
          "Complete every policy section with a title and description, or remove empty sections.",
        );
        return;
      }

      const payload = new FormData();

      if (banner) payload.append("banner", banner);

      payload.append("remove_banner", removeBanner ? "1" : "0");
      payload.append("hero_eyebrow", heroEyebrow);
      payload.append("hero_title", heroTitle);
      payload.append("banner_slogan", bannerSlogan);
      payload.append("banner_description", bannerDescription);

      payload.append("introduction", introductionForSave);
      payload.append("last_updated", generalData.last_updated);
      payload.append("contact_email", generalData.contact_email);

      payload.append("sections_present", "1");

      sectionsForSave.forEach((section, index) => {
        if (typeof section.id === "number") {
          payload.append(`sections[${index}][id]`, String(section.id));
        }

        payload.append(`sections[${index}][icon]`, section.icon ?? "ShieldCheck");
        payload.append(`sections[${index}][title]`, section.title);
        payload.append(`sections[${index}][description]`, section.description);
        payload.append(`sections[${index}][is_active]`, section.is_active ? "1" : "0");
        payload.append(`sections[${index}][sort_order]`, String(index));
      });

      const updatedData = await updatePrivacyPolicy(payload);

      setBanner(null);
      setBannerUrl(updatedData.banner_url ?? null);
      setRemoveBanner(false);

      setHeroEyebrow(updatedData.hero_eyebrow ?? DEFAULT_HERO_EYEBROW);
      setHeroTitle(updatedData.hero_title ?? DEFAULT_HERO_TITLE);
      setBannerSlogan(updatedData.banner_slogan ?? DEFAULT_BANNER_SLOGAN);
      setBannerDescription(
        updatedData.banner_description ?? DEFAULT_BANNER_DESCRIPTION
      );

      setGeneralData({
        introduction:
          updatedData.introduction?.trim() || DEFAULT_POLICY_INTRODUCTION,
        last_updated: updatedData.last_updated ?? "",
        contact_email: updatedData.contact_email ?? "info@paciano.in",
      });

      const savedSections = updatedData.sections ?? [];
      setSections(savedSections);
      setExpandedSection(savedSections.length > 0 ? 0 : null);

      setSuccessMessage("Privacy Policy updated successfully.");
      notifyCmsUpdated();
    } catch (error) {
      console.error("Privacy Policy update error:", error);
      setErrorMessage(getErrorMessage(error, "Failed to update Privacy Policy."));
    } finally {
      setSaving(false);
    }
  };

  function getErrorMessage(error: unknown, fallback: string) {
    const axiosError = error as {
      response?: {
        data?: {
          message?: string;
          errors?: Record<string, string[]>;
        };
      };
      message?: string;
    };

    const responseData = axiosError.response?.data;

    if (responseData?.errors) {
      const firstError = Object.values(responseData.errors)[0];
      if (firstError?.length) return firstError[0];
    }

    return responseData?.message || axiosError.message || fallback;
  }

  return (
    <div className="w-full max-w-[1400px] space-y-7">
      <div>
        <h1 className="text-2xl font-bold admin-page-title">Privacy Policy</h1>
        <p className="mt-2 text-sm text-[#82776B]">
          Manage your Privacy Policy page content and sections.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8DFD0] bg-white">
        <div className="flex gap-1 overflow-x-auto border-b border-[#EDE4D8] bg-[#FAF7F2] px-3 pt-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;

            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex shrink-0 items-center gap-2 rounded-t-lg border px-4 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "border-[#E8DFD0] border-b-white bg-white text-[#3D4A22]"
                    : "border-transparent text-[#6E655C] hover:bg-white/70"
                }`}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="bg-white p-5 md:p-8">
          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <p className="text-sm text-[#82776B]">
                Loading Privacy Policy content...
              </p>
            </div>
          ) : (
            <>
              {successMessage && (
                <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                  {successMessage}
                </div>
              )}

              {errorMessage && (
                <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  {errorMessage}
                </div>
              )}

              {activeTab === "banner" && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-semibold text-[#3D4A22]">
                      Privacy Policy hero
                    </h2>
                    <p className="mt-1 text-sm text-[#82776B]">
                      Hero headline copy (the background image on the live site
                      stays static for now).
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                      Hero small uppercase line
                    </label>
                    <input
                      type="text"
                      value={heroEyebrow}
                      onChange={(e) => {
                        setHeroEyebrow(e.target.value);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                      placeholder={DEFAULT_HERO_EYEBROW}
                      maxLength={190}
                      className="w-full max-w-xl rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none transition focus:border-[#8FAA42]"
                    />
                    <p className="mt-2 text-xs text-[#948879]">
                      Small uppercase line above the main heading (e.g. Privacy
                      &amp; Data Protection).
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                      Hero title
                    </label>
                    <input
                      type="text"
                      value={heroTitle}
                      onChange={(e) => {
                        setHeroTitle(e.target.value);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                      placeholder={DEFAULT_HERO_TITLE}
                      maxLength={190}
                      className="w-full max-w-xl rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none transition focus:border-[#8FAA42]"
                    />
                    <p className="mt-2 text-xs text-[#948879]">
                      Main heading on the hero (e.g. Privacy Policy).
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                      Banner slogan
                    </label>
                    <input
                      type="text"
                      value={bannerSlogan}
                      onChange={(e) => {
                        setBannerSlogan(e.target.value);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                      placeholder="Your privacy matters to us."
                      maxLength={255}
                      className="w-full max-w-xl rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none transition focus:border-[#8FAA42]"
                    />
                    <p className="mt-2 text-xs text-[#948879]">
                      Short line shown in the hero, directly under the Privacy Policy heading.
                    </p>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                      Banner Description
                    </label>
                    <textarea
                      rows={3}
                      value={bannerDescription}
                      onChange={(e) => {
                        setBannerDescription(e.target.value);
                        setErrorMessage("");
                        setSuccessMessage("");
                      }}
                      placeholder="Enter banner description..."
                      className="w-full rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none transition focus:border-[#8FAA42]"
                    />
                    <p className="mt-2 text-xs text-[#948879]">
                      Intro paragraph below the hero on the public page.
                    </p>
                  </div>

                  {/*
                    Privacy Policy hero banner image upload — saved in admin/DB
                    when re-enabled; the live site currently uses a static image.
                  */}
                </div>
              )}

              {activeTab === "general" && (
                <div className="space-y-6">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                      Introduction
                    </label>
                    <textarea
                      rows={5}
                      value={generalData.introduction}
                      onChange={(e) => handleGeneralChange("introduction", e.target.value)}
                      placeholder={DEFAULT_POLICY_INTRODUCTION}
                      className="w-full rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none focus:border-[#8FAA42]"
                    />
                  </div>

                  <div className="grid gap-6 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                        Last Updated
                      </label>
                      <input
                        type="date"
                        value={generalData.last_updated}
                        onChange={(e) => handleGeneralChange("last_updated", e.target.value)}
                        className="w-full rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none focus:border-[#8FAA42]"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-[#3D4A22]">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        value={generalData.contact_email}
                        onChange={(e) => handleGeneralChange("contact_email", e.target.value)}
                        className="w-full rounded-xl border border-[#E8DFD0] px-4 py-3 text-sm outline-none focus:border-[#8FAA42]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "sections" && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-semibold text-[#3D4A22]">
                        Policy Sections
                      </h2>
                      <p className="mt-1 text-sm text-[#82776B]">
                        Manage section icons, titles and descriptions.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={addSection}
                      className="inline-flex items-center gap-2 rounded-lg bg-[#3D4A22] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#536832]"
                    >
                      <ListPlus size={17} />
                      Add Section
                    </button>
                  </div>

                  {sections.map((section, index) => {
                    const SelectedIcon =
                      iconOptions.find((option) => option.value === section.icon)?.Icon ??
                      ShieldCheck;

                    const isExpanded = expandedSection === index;

                    return (
                      <div
                        key={section.id ?? `new-${index}`}
                        className="overflow-hidden rounded-xl border border-[#E8DFD0] bg-[#FFFEFC]"
                      >
                        {/* ACCORDION HEADER */}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedSection(isExpanded ? null : index)
                          }
                          className="flex w-full items-center justify-between gap-3 p-4 text-left md:p-5"
                        >
                          <div className="flex min-w-0 items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#E8DFD0] bg-[#F0EBD8] text-[#405A26]">
                              <SelectedIcon size={21} strokeWidth={1.7} />
                            </div>

                            <div className="min-w-0">
                              <h3 className="truncate font-semibold text-[#3D4A22]">
                                {section.title.trim() || `Section ${index + 1}`}
                              </h3>
                              <p className="text-xs text-[#948879]">
                                {section.is_active ? "Active" : "Inactive"}
                              </p>
                            </div>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <span className="hidden text-xs text-[#948879] sm:inline">
                              Section {index + 1}
                            </span>
                            {isExpanded ? (
                              <ChevronUp size={20} className="text-[#3D4A22]" />
                            ) : (
                              <ChevronDown size={20} className="text-[#3D4A22]" />
                            )}
                          </div>
                        </button>

                        {/* ACCORDION BODY */}
                        {isExpanded && (
                          <div className="space-y-4 border-t border-[#E8DFD0] p-4 md:p-5">
                            <div className="flex flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                disabled={index === 0}
                                onClick={() => moveSection(index, -1)}
                                className="rounded-lg border border-[#E8DFD0] p-2 disabled:opacity-40"
                                title="Move up"
                              >
                                <ChevronUp size={17} />
                              </button>

                              <button
                                type="button"
                                disabled={index === sections.length - 1}
                                onClick={() => moveSection(index, 1)}
                                className="rounded-lg border border-[#E8DFD0] p-2 disabled:opacity-40"
                                title="Move down"
                              >
                                <ChevronDown size={17} />
                              </button>

                              <button
                                type="button"
                                onClick={() => removeSection(index)}
                                className="rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50"
                              >
                                Remove
                              </button>
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-[#5E554B]">
                                Section Icon
                              </label>
                              <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#E8DFD0] bg-[#F0EBD8] text-[#405A26]">
                                  <SelectedIcon size={24} strokeWidth={1.7} />
                                </div>
                                <select
                                  value={section.icon ?? "ShieldCheck"}
                                  onChange={(e) =>
                                    handleSectionChange(index, "icon", e.target.value)
                                  }
                                  className="w-full rounded-lg border border-[#E8DFD0] bg-white px-4 py-3 text-sm outline-none focus:border-[#8FAA42]"
                                >
                                  {iconOptions.map((option) => (
                                    <option key={option.value} value={option.value}>
                                      {option.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-[#5E554B]">
                                Section Title
                              </label>
                              <input
                                type="text"
                                value={section.title}
                                onChange={(e) =>
                                  handleSectionChange(index, "title", e.target.value)
                                }
                                placeholder="Enter section title"
                                className="w-full rounded-lg border border-[#E8DFD0] px-4 py-3 text-sm outline-none focus:border-[#8FAA42]"
                              />
                            </div>

                            <div>
                              <label className="mb-2 block text-sm font-medium text-[#5E554B]">
                                Description
                              </label>
                              <textarea
                                rows={4}
                                value={section.description}
                                onChange={(e) =>
                                  handleSectionChange(index, "description", e.target.value)
                                }
                                placeholder="Enter section description"
                                className="w-full rounded-lg border border-[#E8DFD0] px-4 py-3 text-sm outline-none focus:border-[#8FAA42]"
                              />
                            </div>

                            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-[#5E554B]">
                              <input
                                type="checkbox"
                                checked={section.is_active}
                                onChange={(e) =>
                                  handleSectionChange(index, "is_active", e.target.checked)
                                }
                                className="h-4 w-4 accent-[#718A38]"
                              />
                              Active on website
                            </label>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {sections.length === 0 && (
                    <div className="rounded-xl border border-dashed border-[#DCCFB9] py-12 text-center text-sm text-[#82776B]">
                      No policy sections added yet.
                    </div>
                  )}
                </div>
              )}

              <div className="mt-9 flex justify-end border-t border-[#EDE4D8] pt-5">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={saving}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#8FAA42] px-6 py-3 text-sm font-semibold text-white hover:bg-[#718A38] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPrivacyPolicy;
