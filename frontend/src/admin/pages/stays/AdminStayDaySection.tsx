import { useEffect, useRef, useState } from "react";
import {
  Loader2,
  Save,
  Trash2,
  Upload,
  ImagePlus,
  Images,
} from "lucide-react";
import { toast } from "sonner";
import { apiRequest } from "../../../api/client";
import {
  Field,
  inputClass,
  saveCardButtonClass,
  formTwoColPairedRowClass,
} from "../../components/AdminSectionLayout";

const MAX_IMAGES = 4;

type GallerySlot = {
  id?: number;
  file: File | null;
  preview: string;
  time: string;
  description: string;
  sort_order: number;
};

type SavedImage = {
  id: number;
  url: string;
  sort_order: number;
  time: string | null;
  description: string | null;
};

type DaySectionData = {
  title: string;
  title_two: string;
  description: string;
  img_gallery: SavedImage[];
};

type SaveData = {
  title: string;
  title_two: string;
  description: string;
  img_gallery: {
    file: File | null;
    time: string;
    description: string;
    sort_order: number;
  }[];
};

type Props = {
  onSave: (data: SaveData) => Promise<void> | void;
  saving?: boolean;
};

const createEmptySlots = (): GallerySlot[] =>
  Array.from({ length: MAX_IMAGES }, (_, index) => ({
    file: null,
    preview: "",
    time: "",
    description: "",
    sort_order: index + 1,
  }));

export function AdminStayDaySection({
  onSave,
  saving = false,
}: Props) {
  const [title, setTitle] = useState("Slow Days");
  const [titleTwo, setTitleTwo] = useState(
    "Meaningful Moments."
  );
  const [description, setDescription] = useState("");

  const [slots, setSlots] = useState<GallerySlot[]>(
    createEmptySlots()
  );

  const [loading, setLoading] = useState(true);

  const slotsRef = useRef(slots);
  slotsRef.current = slots;

  // LOAD CONTENT
  const loadContent = async () => {
    try {
      const res = await apiRequest<{
        data: DaySectionData | null;
      }>("/admin/stay-page/day");

      if (res.data) {
        setTitle(res.data.title ?? "");
        setTitleTwo(res.data.title_two ?? "");
        setDescription(res.data.description ?? "");

        const updatedSlots = createEmptySlots();

        (res.data.img_gallery ?? []).forEach((image) => {
          const index = image.sort_order - 1;

          if (index >= 0 && index < MAX_IMAGES) {
            updatedSlots[index] = {
              id: image.id,
              file: null,
              preview: image.url,
              time: image.time ?? "",
              description: image.description ?? "",
              sort_order: image.sort_order,
            };
          }
        });

        setSlots(updatedSlots);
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
      slotsRef.current.forEach((slot) => {
        if (slot.file && slot.preview) {
          URL.revokeObjectURL(slot.preview);
        }
      });
    };
  }, []);

  // UPDATE SLOT TEXT
  const updateSlot = (
    index: number,
    field: "time" | "description",
    value: string
  ) => {
    setSlots((previous) =>
      previous.map((slot, i) =>
        i === index
          ? { ...slot, [field]: value }
          : slot
      )
    );
  };

  // UPLOAD / REPLACE IMAGE
  const handleImageUpload = (
    index: number,
    file?: File
  ) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must not exceed 5MB.");
      return;
    }

    setSlots((previous) => {
      const updated = [...previous];
      const oldSlot = updated[index];

      if (oldSlot.file && oldSlot.preview) {
        URL.revokeObjectURL(oldSlot.preview);
      }

      updated[index] = {
        ...oldSlot,
        file,
        preview: URL.createObjectURL(file),
      };

      return updated;
    });
  };

  // REMOVE IMAGE
  const removeImage = (index: number) => {
    setSlots((previous) => {
      const updated = [...previous];
      const oldSlot = updated[index];

      if (oldSlot.file && oldSlot.preview) {
        URL.revokeObjectURL(oldSlot.preview);
      }

      // Keep existing image visible if it was not replaced.
      // A newly selected file is discarded.
      updated[index] = {
        ...oldSlot,
        file: null,
        preview: oldSlot.id ? oldSlot.preview : "",
      };

      return updated;
    });
  };

  // SAVE
  const handleSave = async () => {
    try {
      await onSave({
        title,
        title_two: titleTwo,
        description,

        img_gallery: slots.map((slot) => ({
          file: slot.file,
          time: slot.time,
          description: slot.description,
          sort_order: slot.sort_order,
        })),
      });

      // Release local previews after successful save.
      slots.forEach((slot) => {
        if (slot.file && slot.preview) {
          URL.revokeObjectURL(slot.preview);
        }
      });

      await loadContent();

      toast.success("A Day at Paciano saved successfully.");
    } catch (error) {
      console.error(error);
      toast.error("Could not save A Day at Paciano.");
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

      {/* MAIN CONTENT */}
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

      {/* FOUR IMAGE SLOTS */}
      <div className="admin-card rounded-2xl p-6">
        <div className="mb-6">
          <h3 className="text-base font-bold text-[#3D4A22]">
            Gallery Images
          </h3>

          <p className="mt-1 text-sm text-[#82776B]">
            Manage 4 images with individual time and descriptions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {slots.map((slot, index) => (
            <div
              key={slot.sort_order}
              className="overflow-hidden rounded-xl border border-[#E8DFD0] bg-white"
            >
              <div className="flex items-center justify-between border-b border-[#E8DFD0] px-4 py-3">
                <h4 className="text-sm font-bold text-[#51473D]">
                  Image {index + 1}
                </h4>

                <span className="rounded-full bg-[#EEF3E5] px-3 py-1 text-xs font-medium text-[#647C36]">
                  Slot {index + 1}
                </span>
              </div>

              {/* IMAGE PREVIEW */}
              <div className="relative aspect-[16/9] bg-[#FAF7F2]">
                {slot.preview ? (
                  <>
                    <img
                      src={slot.preview}
                      alt={`Gallery image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    {slot.file && (
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute right-3 top-3 rounded-full bg-white p-2 text-red-500 shadow hover:bg-red-50"
                        title="Cancel replacement"
                      >
                        <Trash2 size={16} />
                      </button>
                    )}
                  </>
                ) : (
                  <label className="flex h-full cursor-pointer flex-col items-center justify-center gap-3 hover:bg-[#F2EDE4]">
                    <ImagePlus
                      size={30}
                      className="text-[#8FAA42]"
                    />

                    <div className="text-center">
                      <p className="text-sm font-semibold text-[#51473D]">
                        Upload Image {index + 1}
                      </p>

                      <p className="mt-1 text-xs text-[#9A8F82]">
                        JPG, PNG, WEBP · Maximum 5MB
                      </p>
                    </div>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => {
                        handleImageUpload(
                          index,
                          e.target.files?.[0]
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              {/* REPLACE BUTTON */}
              <div className="border-b border-[#E8DFD0] px-4 py-3">
                <label className="flex w-fit cursor-pointer items-center gap-2 rounded-lg border border-[#DCD2C3] px-3 py-2 text-xs font-semibold text-[#51473D] hover:bg-[#FAF7F2]">
                  <Upload size={14} />
                  {slot.preview ? "Replace Image" : "Choose Image"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      handleImageUpload(
                        index,
                        e.target.files?.[0]
                      );
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {/* TIME AND DESCRIPTION */}
              <div className="space-y-4 p-4">
                <Field label="Time">
                  <input
                    type="text"
                    className={inputClass}
                    value={slot.time}
                    onChange={(e) =>
                      updateSlot(index, "time", e.target.value)
                    }
                    placeholder="06:00 AM"
                  />
                </Field>

                <Field label="Description">
                  <textarea
                    className={`${inputClass} min-h-[90px]`}
                    value={slot.description}
                    onChange={(e) =>
                      updateSlot(
                        index,
                        "description",
                        e.target.value
                      )
                    }
                    placeholder="Sunrise over lush tea gardens"
                  />
                </Field>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-5 flex items-start gap-2 rounded-xl bg-[#FAF7F2] p-4">
          <Images
            size={18}
            className="mt-0.5 shrink-0 text-[#8FAA42]"
          />

          <p className="text-xs leading-relaxed text-[#82776B]">
            Each image has its own editable time and description.
            Replacing an image keeps its existing text until you
            change it. Maximum 4 images, 5MB per image.
          </p>
        </div>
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
