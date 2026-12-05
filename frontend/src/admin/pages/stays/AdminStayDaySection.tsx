import { useEffect, useRef, useState } from "react";
import {
  Images,
  Loader2,
  Save,
  Trash2,
  Upload,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "../../../api/client";
import {
  Field,
  inputClass,
  saveCardButtonClass,
  formTwoColPairedRowClass,
} from "../../components/AdminSectionLayout";

type GalleryImage = {
  id: string;
  file: File;
  preview: string;
};

type SavedImage = {
  id: number;
  url: string;
  sort_order: number;
};

type DaySectionData = {
  title: string;
  title_two: string;
  description: string;
  img_gallery: SavedImage[];
};

type Props = {
  onSave: (data: {
    title: string;
    title_two: string;
    description: string;
    img_gallery: File[];
  }) => Promise<void> | void;
  saving?: boolean;
};

export function AdminStayDaySection({
  onSave,
  saving = false,
}: Props) {
  const [title, setTitle] = useState("Slow Days");
  const [titleTwo, setTitleTwo] = useState("Meaningful Moments.");
  const [description, setDescription] = useState("");

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [savedImages, setSavedImages] = useState<SavedImage[]>([]);
  const [loading, setLoading] = useState(true);

  const imagesRef = useRef(images);
  imagesRef.current = images;

  // GET API
  const loadContent = async () => {
    try {
      const res = await apiRequest<{
        data: DaySectionData | null;
      }>("/admin/stay-page/day");

      if (res.data) {
        setTitle(res.data.title ?? "");
        setTitleTwo(res.data.title_two ?? "");
        setDescription(res.data.description ?? "");
        setSavedImages(res.data.img_gallery ?? []);
      }
    } catch (e) {
      const err = e as { message?: string };
      toast.error(err.message || "Could not load Stay content");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadContent();

    return () => {
      imagesRef.current.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, []);

  // MULTIPLE IMAGE UPLOAD
  const handleImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const selected = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .map((file) => ({
        id: `${Date.now()}-${Math.random()
          .toString(36)
          .slice(2, 9)}`,
        file,
        preview: URL.createObjectURL(file),
      }));

    setImages((previous) => [...previous, ...selected]);
  };

  // REMOVE NEW IMAGE
  const removeImage = (id: string) => {
    setImages((previous) => {
      const image = previous.find((item) => item.id === id);

      if (image) {
        URL.revokeObjectURL(image.preview);
      }

      return previous.filter((item) => item.id !== id);
    });
  };

  // SAVE + REFRESH
  const handleSave = async () => {
    try {
      await onSave({
        title,
        title_two: titleTwo,
        description,
        img_gallery: images.map((image) => image.file),
      });

      // Refresh saved content after successful save
      await loadContent();

      // Clear uploaded local previews
      images.forEach((image) => {
        URL.revokeObjectURL(image.preview);
      });

      setImages([]);
    } catch (error) {
      console.error(error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 py-8 text-sm text-[#657067]">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading A Day at Paciano...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* CONTENT */}
      <div className="admin-card rounded-2xl p-6">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-[#3D4A22]">
            A DAY AT PACIANO
          </h2>
          <p className="mt-1 text-sm text-[#82776B]">
            Manage the title, description and gallery images.
          </p>
        </div>

        <div className="space-y-5">

          <div className={formTwoColPairedRowClass}>
            <Field label="Section Title">
              <input
                className={inputClass}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter section title"
              />
            </Field>

            <Field label="Section Title Two">
              <input
                className={inputClass}
                value={titleTwo}
                onChange={(e) => setTitleTwo(e.target.value)}
                placeholder="Second section title"
              />
            </Field>
          </div>

          <Field label="Description">
            <textarea
              className={`${inputClass} min-h-[140px]`}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter section description"
            />
          </Field>

        </div>
      </div>

      {/* GALLERY */}
      <div className="admin-card rounded-2xl p-6">
        <div className="mb-5">
          <h3 className="text-base font-bold text-[#3D4A22]">
            Gallery Images
          </h3>
          <p className="mt-1 text-sm text-[#82776B]">
            Upload multiple images for A Day at Paciano.
          </p>
        </div>

        <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#DCD2C3] bg-[#FAF7F2] px-5 py-9 text-center transition hover:border-[#8FAA42]">
          <Upload size={27} className="mb-3 text-[#8FAA42]" />

          <span className="text-sm font-semibold text-[#51473D]">
            Click to upload images
          </span>

          <span className="mt-1 text-xs text-[#9A8F82]">
            PNG, JPG, JPEG, WEBP · Multiple images allowed
          </span>

          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              handleImageUpload(e.target.files);
              e.target.value = "";
            }}
          />
        </label>

        {/* EXISTING SAVED IMAGES */}
        {savedImages.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-3 text-sm font-semibold text-[#51473D]">
              Previously Uploaded Images
            </h4>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {savedImages.map((image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-[#E8DFD0] bg-white"
                >
                  <div className="aspect-[4/3]">
                    <img
                      src={image.url}
                      alt="Saved gallery"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="px-3 py-2 text-xs text-[#82776B]">
                    Saved Image #{image.id}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* NEW IMAGE PREVIEWS */}
        {images.length > 0 && (
          <div className="mt-6">
            <h4 className="mb-3 text-sm font-semibold text-[#51473D]">
              New Images
            </h4>

            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {images.map((image) => (
                <div
                  key={image.id}
                  className="overflow-hidden rounded-xl border border-[#E8DFD0] bg-white"
                >
                  <div className="relative aspect-[4/3]">
                    <img
                      src={image.preview}
                      alt="New gallery preview"
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      className="absolute right-2 top-2 rounded-full bg-white p-2 text-red-500 shadow hover:bg-red-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <p className="truncate px-3 py-2 text-xs text-[#82776B]">
                    {image.file.name}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {savedImages.length === 0 && images.length === 0 && (
          <div className="mt-5 rounded-xl bg-[#FAF7F2] py-9 text-center">
            <Images
              size={28}
              className="mx-auto mb-2 text-[#B6AA99]"
            />
            <p className="text-sm text-[#82776B]">
              No gallery images uploaded yet.
            </p>
          </div>
        )}
      </div>

      {/* SAVE */}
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
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

    </div>
  );
}
