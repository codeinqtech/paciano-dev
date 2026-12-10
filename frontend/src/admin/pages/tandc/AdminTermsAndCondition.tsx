import { useEffect, useState } from "react";
import { Save } from "@/components/common/icons";
import { FileText, ImageIcon, ListPlus } from "lucide-react";

import {
  getTermsAndCondition,
  updateTermsAndCondition,
  type TermsAndConditionData,
} from "@/admin/services/termsAndConditionService";

import AdminTandCHeroBannerTab, {
  type TandCHeroBannerData,
} from "./AdminTandCHeroBannerTab";

import AdminTandCGeneralTab, {
  type TandCPageGeneralData,
} from "./AdminTandCGeneralTab";

import AdminTandCSectionTab, {
  type TandCSection,
} from "./AdminTandCSectionTab";
import { notifyCmsUpdated } from "@/lib/cmsAutoRefresh";

type TabType = "hero" | "general" | "sections";

const defaultPageGeneral: TandCPageGeneralData = {
  last_updated: "",
  contact_help_text: "",
  contact_email: "",
};

const AdminTermsAndCondition = () => {
  const [activeTab, setActiveTab] = useState<TabType>("hero");

  const [heroData, setHeroData] = useState<TandCHeroBannerData>({
    content: "",
    banner: null,
    bannerUrl: null,
    removeBanner: false,
  });

  const [pageGeneral, setPageGeneral] =
    useState<TandCPageGeneralData>(defaultPageGeneral);

  const [sections, setSections] = useState<TandCSection[]>([]);

  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const tandcTabs = [
    {
      id: "hero" as const,
      label: "Hero Banner",
      icon: ImageIcon,
    },
    {
      id: "general" as const,
      label: "General",
      icon: FileText,
    },
    {
      id: "sections" as const,
      label: "Add More Sections",
      icon: ListPlus,
    },
  ];

  useEffect(() => {
    const loadTermsAndCondition = async () => {
      try {
        setLoading(true);
        setErrorMessage("");

        const data: TermsAndConditionData | null =
          await getTermsAndCondition();

        if (!data) {
          setHeroData({
            content: "",
            banner: null,
            bannerUrl: null,
            removeBanner: false,
          });
          setPageGeneral(defaultPageGeneral);
          setSections([]);
          return;
        }

        setHeroData({
          content: data.content ?? "",
          banner: null,
          bannerUrl: data.banner_url ?? null,
          removeBanner: false,
        });

        setPageGeneral({
          last_updated: data.last_updated ?? "",
          contact_help_text: data.contact_help_text ?? "",
          contact_email: data.contact_email ?? "",
        });

        setSections(data.sections ?? []);
      } catch (error: unknown) {
        console.error("Terms & Conditions loading error:", error);
        setErrorMessage(
          getErrorMessage(
            error,
            "Failed to load Terms & Conditions content.",
          ),
        );
      } finally {
        setLoading(false);
      }
    };

    loadTermsAndCondition();
  }, []);

  const handleHeroChange = (
    field: keyof TandCHeroBannerData,
    value: File | string | boolean | null,
  ) => {
    setHeroData((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "banner" ? { removeBanner: false } : {}),
    }));

    setErrorMessage("");
    setSuccessMessage("");
  };

  const handlePageGeneralChange = (
    field: keyof TandCPageGeneralData,
    value: string,
  ) => {
    setPageGeneral((prev) => ({ ...prev, [field]: value }));
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleSave = async () => {
    try {
      setUploading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const payload = new FormData();

      payload.append("content", heroData.content);
      payload.append("last_updated", pageGeneral.last_updated);
      payload.append("contact_help_text", pageGeneral.contact_help_text);
      payload.append("contact_email", pageGeneral.contact_email);

      if (heroData.banner) {
        payload.append("banner", heroData.banner);
      }

      payload.append(
        "remove_banner",
        heroData.removeBanner ? "1" : "0",
      );

      payload.append("sections_present", "1");

      sections.forEach((section, index) => {
        if (typeof section.id === "number") {
          payload.append(
            `sections[${index}][id]`,
            String(section.id),
          );
        }

        payload.append(
          `sections[${index}][icon]`,
          section.icon ?? "",
        );

        payload.append(
          `sections[${index}][label]`,
          section.label,
        );

        payload.append(
          `sections[${index}][content]`,
          section.content ?? "",
        );

        payload.append(
          `sections[${index}][is_active]`,
          section.is_active ? "1" : "0",
        );

        payload.append(
          `sections[${index}][sort_order]`,
          String(section.sort_order ?? index),
        );
      });

      const updatedData: TermsAndConditionData =
        await updateTermsAndCondition(payload);

      setHeroData({
        content: updatedData.content ?? "",
        banner: null,
        bannerUrl: updatedData.banner_url ?? null,
        removeBanner: false,
      });

      setPageGeneral({
        last_updated: updatedData.last_updated ?? "",
        contact_help_text: updatedData.contact_help_text ?? "",
        contact_email: updatedData.contact_email ?? "",
      });

      setSections(updatedData.sections ?? []);

      setSuccessMessage(
        "Terms & Conditions updated successfully.",
      );
      notifyCmsUpdated();
    } catch (error: unknown) {
      console.error("Terms & Conditions update error:", error);

      setErrorMessage(
        getErrorMessage(
          error,
          "Failed to update Terms & Conditions.",
        ),
      );
    } finally {
      setUploading(false);
    }
  };

  function getErrorMessage(
    error: unknown,
    fallback: string,
  ): string {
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

      if (firstError?.length) {
        return firstError[0];
      }
    }

    return (
      responseData?.message ||
      axiosError.message ||
      fallback
    );
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case "hero":
        return (
          <AdminTandCHeroBannerTab
            formData={heroData}
            onChange={handleHeroChange}
          />
        );

      case "general":
        return (
          <AdminTandCGeneralTab
            formData={pageGeneral}
            onChange={handlePageGeneralChange}
          />
        );

      case "sections":
        return (
          <AdminTandCSectionTab
            sections={sections}
            onChange={(updatedSections) => {
              setSections(updatedSections);
              setErrorMessage("");
              setSuccessMessage("");
            }}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-[1400px] space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold admin-page-title">
            Terms & Conditions
          </h1>

          <p className="mt-2 text-sm text-[#82776B]">
            Manage your Terms & Conditions page content and sections.
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8DFD0] bg-white">
        <div className="flex gap-1 overflow-x-auto border-b border-[#EDE4D8] bg-[#FAF7F2] px-3 pt-3">
          {tandcTabs.map((tab) => {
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
                    : "border-transparent text-[#6E655C] hover:bg-white/70 hover:text-[#332C26]"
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
                Loading Terms & Conditions content...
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

              {renderTabContent()}

              <div className="mt-9 flex justify-end border-t border-[#EDE4D8] pt-5">
                <button
                  type="button"
                  onClick={handleSave}
                  disabled={uploading}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#8FAA42] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#718A38] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Save size={17} />
                  {uploading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminTermsAndCondition;