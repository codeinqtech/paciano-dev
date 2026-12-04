import { useEffect, useState } from "react";
import { ImagePlus, Trash2, Upload } from "lucide-react";

export interface TandCGeneralData {
  banner: File | null;
  bannerUrl: string | null;
  removeBanner: boolean;
  content: string;
}

interface Props {
  formData: TandCGeneralData;
  onChange: (
    field: keyof TandCGeneralData,
    value: File | string | null
  ) => void;
}

const AdminTandCGeneralTab = ({
  formData,
  onChange,
}: Props) => {
  const [previewUrl, setPreviewUrl] = useState<string | null>(
    formData.bannerUrl
  );

  useEffect(() => {
    if (!formData.banner) {
      setPreviewUrl(formData.bannerUrl);
      return;
    }

    const objectUrl = URL.createObjectURL(formData.banner);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [formData.banner, formData.bannerUrl]);

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
    ];

    if (!allowedTypes.includes(file.type)) {
      alert("Please upload a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Image size must be less than 5MB.");
      event.target.value = "";
      return;
    }

    onChange("banner", file);
    onChange("removeBanner", false);
  };

  const handleRemoveImage = () => {
    onChange("banner", null);
    onChange("bannerUrl", null);
    onChange("removeBanner", true);
  };

  return (
    <div className="space-y-8">
      {/* Banner Image */}
      <div className="space-y-4">
        <div>
          <h3 className="text-base font-semibold text-[#332C26]">
            Banner Image
          </h3>
          <p className="mt-1 text-sm text-[#82776B]">
            Upload the banner image for your Terms & Conditions page.
          </p>
        </div>

        {previewUrl ? (
          <div className="relative w-full overflow-hidden rounded-xl border border-[#E8DFD0] bg-[#FAF7F2]">
            <img
              src={previewUrl}
              alt="Terms and Conditions banner"
              className="aspect-[1920/500] w-full object-cover"
            />

            <button
              type="button"
              onClick={handleRemoveImage}
              className="absolute right-3 top-3 inline-flex items-center gap-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-sm font-medium text-red-600 shadow-sm transition hover:bg-red-50"
            >
              <Trash2 size={15} />
              Remove Image
            </button>
          </div>
        ) : (
          <label className="flex aspect-[1920/500] w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#D8CDBD] bg-[#FAF7F2] transition hover:border-[#8FAA42] hover:bg-[#F6F7EF]">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#8FAA42] shadow-sm">
              <ImagePlus size={23} />
            </div>

            <div className="text-center">
              <p className="text-sm font-semibold text-[#3D4A22]">
                Click to upload banner image
              </p>
              <p className="mt-1 text-xs text-[#82776B]">
                PNG, JPG or WEBP · Maximum 5MB
              </p>
              <p className="mt-1 text-xs text-[#82776B]">
                Recommended size: 1920 × 500 px
              </p>
            </div>

            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        )}

        {previewUrl && (
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#E8DFD0] px-4 py-2.5 text-sm font-medium text-[#5D554C] transition hover:bg-[#FAF7F2]">
            <Upload size={16} />
            Change Banner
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
          <h3 className="text-base font-semibold text-[#332C26]">
            Terms & Conditions Content
          </h3>
          <p className="mt-1 text-sm text-[#82776B]">
            Add the main Terms & Conditions content displayed on the page.
          </p>
        </div>

        <textarea
          value={formData.content}
          onChange={(event) =>
            onChange("content", event.target.value)
          }
          rows={12}
          placeholder="Enter Terms & Conditions content..."
          className="w-full resize-y rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm leading-7 text-[#332C26] outline-none transition placeholder:text-[#A69B8E] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
        />

        <p className="text-xs text-[#82776B]">
          You can add and edit the main terms and conditions content here.
        </p>
      </div>
    </div>
  );
};

export default AdminTandCGeneralTab;
