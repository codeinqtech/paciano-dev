import { useEffect, useState } from "react";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { apiRequest } from "../../../api/client";
import { AdminImageUpload } from "../../components/MediaFileUploadZone";

import {
  Field,
  inputClass,
  saveCardButtonClass,
} from "../../components/AdminSectionLayout";

type Props = {
  onSave: (data: {
    title1: string;
    title2: string;
    description: string;
    backgroundImage: File | null;
  }) => Promise<void> | void;
  saving?: boolean;
};

type EscapeData = {
  title1: string | null;
  title2: string | null;
  description: string | null;
  background_image: string | null;
};

export function AdminStayEscapeSection({
  onSave,
  saving = false,
}: Props) {
  const [title1, setTitle1] = useState("YOUR ESCAPE");
  const [title2, setTitle2] = useState("AWAITS");
  const [description, setDescription] = useState("");

  const [backgroundImage, setBackgroundImage] =
    useState<File | null>(null);

  const [existingImageUrl, setExistingImageUrl] =
    useState<string | null>(null);

  const [loading, setLoading] = useState(true);

  const loadContent = async () => {
    try {
      const res = await apiRequest<{
        data: EscapeData | null;
      }>("/admin/stay-page/escape");

      if (res.data) {
        setTitle1(res.data.title1 ?? "");
        setTitle2(res.data.title2 ?? "");
        setDescription(res.data.description ?? "");
        setExistingImageUrl(
          res.data.background_image ?? null
        );
      }
    } catch (error) {
      console.error("Failed to load escape section:", error);
      toast.error("Failed to load Your Escape Awaits content");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();
  }, []);

  const handleSave = async () => {
    try {
      await onSave({
        title1,
        title2,
        description,
        backgroundImage,
      });

      // Reload saved data after successful save
      await loadContent();

      setBackgroundImage(null);
    } catch (error) {
      console.error("Failed to save escape section:", error);
    }
  };

  if (loading) {
    return (
      <div className="admin-card flex items-center justify-center rounded-2xl p-12">
        <Loader2 className="h-6 w-6 animate-spin text-[#3D4A22]" />
        <span className="ml-3 text-sm text-[#82776B]">
          Loading Your Escape Awaits...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="admin-card rounded-2xl p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#3D4A22]">
            YOUR ESCAPE AWAITS
          </h2>
          <p className="mt-1 text-sm text-[#82776B]">
            Manage the closing banner content of the Stay page.
          </p>
        </div>

        <div className="space-y-5">
          <Field label="Title 1">
            <input
              className={inputClass}
              value={title1}
              onChange={(e) => setTitle1(e.target.value)}
              placeholder="Enter first title"
            />
          </Field>

          <Field label="Title 2">
            <input
              className={inputClass}
              value={title2}
              onChange={(e) => setTitle2(e.target.value)}
              placeholder="Enter second title"
            />
          </Field>

          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-[140px]`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter description"
            />
          </Field>
        </div>
      </div>

      <div className="admin-card rounded-2xl p-6">
        <div className="mb-5">
          <h3 className="text-base font-bold text-[#3D4A22]">
            Background Image
          </h3>
          <p className="mt-1 text-sm text-[#82776B]">
            Upload one background image for the closing banner.
          </p>
        </div>

        <AdminImageUpload
          title="Background Image"
          file={backgroundImage}
          existingUrl={existingImageUrl}
          optional
          onFileChange={setBackgroundImage}
        />
      </div>

      <div className="flex justify-end">
        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className={saveCardButtonClass}
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          Save Changes
        </button>
      </div>
    </div>
  );
}
