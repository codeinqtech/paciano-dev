import React from "react";
import { ImagePlus, X } from "lucide-react";

export interface TandCGeneralData {
  banner: File | null;
  content: string;
}

interface Props {
  formData: TandCGeneralData;
  onChange: (
    field: keyof TandCGeneralData,
    value: File | string | null
  ) => void;
}

const AdminTandCGeneralTab: React.FC<Props> = ({
  formData,
  onChange,
}) => {
  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (file) {
      onChange("banner", file);
    }

    event.target.value = "";
  };

  const handleRemoveImage = () => {
    onChange("banner", null);
  };

  const previewUrl = formData.banner
    ? URL.createObjectURL(formData.banner)
    : null;

  return (
    <div className="space-y-8">
      {/* Banner Image Upload */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-[#40382F]">
            Banner Image
          </h3>
          <p className="mt-1 text-sm text-[#82776B]">
            Upload the banner image displayed at the top of the Terms &
            Conditions page.
          </p>
        </div>

        {previewUrl ? (
          <div className="relative max-w-2xl overflow-hidden rounded-xl border border-[#E8DFD0]">
            <img
              src={previewUrl}
              alt="Banner preview"
              className="h-52 w-full object-cover"
            />

            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-500 shadow-md transition hover:bg-red-50"
              aria-label="Remove banner image"
            >
              <X size={17} />
            </button>
          </div>
        ) : (
          <label className="flex min-h-52 max-w-2xl cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9CEBD] bg-[#FCFAF7] px-5 py-8 text-center transition hover:border-[#8FAA42] hover:bg-[#F8FAF3]">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2E5] text-[#718A38]">
              <ImagePlus size={24} />
            </div>

            <span className="text-sm font-semibold text-[#40382F]">
              Click to upload banner image
            </span>

            <span className="mt-2 text-xs text-[#82776B]">
              PNG, JPG or WEBP (Recommended: 1920 × 500 px)
            </span>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* General Content */}
      <div className="space-y-3">
        <div>
          <h3 className="text-base font-semibold text-[#40382F]">
            General Content
          </h3>

          <p className="mt-1 text-sm text-[#82776B]">
            Add the introductory Terms & Conditions content.
          </p>
        </div>

        <textarea
          value={formData.content}
          onChange={(event) =>
            onChange("content", event.target.value)
          }
          rows={12}
          placeholder="Enter Terms & Conditions content..."
          className="w-full rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#40382F] outline-none transition placeholder:text-[#A69A8B] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
        />
      </div>
    </div>
  );
};

export default AdminTandCGeneralTab;