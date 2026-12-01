import React, { useState } from "react";
import { Save } from "lucide-react";

import AdminTandCGeneralTab, {
  type TandCGeneralData,
} from "./AdminTandCGeneralTab";

import AdminTandCSectionTab, {
  type TandCSection,
} from "./AdminTandCSectionTab";

const AdminTermsAndCondition: React.FC = () => {

  // General Tab State
  const [generalData, setGeneralData] =
    useState<TandCGeneralData>({
      banner: null,
      content: "",
    });

  // Sections Tab State
  const [sections, setSections] =
    useState<TandCSection[]>([]);

  const [activeTab, setActiveTab] =
    useState<"general" | "sections">("general");

  const [loading] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const handleSave = async () => {
    setSuccessMessage("");
    setErrorMessage("");

    try {
      setUploading(true);

      console.log("General Data:", generalData);
      console.log("Sections Data:", sections);

      // TODO: Backend API integration

      setSuccessMessage("Terms & Conditions saved successfully.");
    } catch (error) {
      console.error(error);
      setErrorMessage("Failed to save Terms & Conditions.");
    } finally {
      setUploading(false);
    }
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "general":
        return (
          <AdminTandCGeneralTab
            formData={generalData}
            onChange={(field, value) => {
              setGeneralData((prev) => ({
                ...prev,
                [field]: value,
              }));
            }}
          />
        );

      case "sections":
        return (
          <AdminTandCSectionTab
            sections={sections}
            onChange={setSections}
          />
        );

      default:
        return null;
    }
  };

  return (
    <div className="w-full max-w-[1400px] space-y-7">

      <div>
        <h1 className="text-2xl font-bold admin-page-title">
          Terms & Conditions
        </h1>

        <p className="mt-2 text-sm text-[#82776B]">
          Manage your terms and conditions page content.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#E8DFD0] bg-white">

        <div className="flex border-b border-[#E8DFD0]">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`px-6 py-4 text-sm font-semibold ${
              activeTab === "general"
                ? "border-b-2 border-[#8FAA42] text-[#718A38]"
                : "text-[#82776B]"
            }`}
          >
            General
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("sections")}
            className={`px-6 py-4 text-sm font-semibold ${
              activeTab === "sections"
                ? "border-b-2 border-[#8FAA42] text-[#718A38]"
                : "text-[#82776B]"
            }`}
          >
            Add More Sections
          </button>
        </div>

        <div className="bg-white p-5 md:p-8">

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              Loading Terms & Conditions...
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
                  className="inline-flex items-center gap-2 rounded-xl bg-[#8FAA42] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#718A38] disabled:opacity-60"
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