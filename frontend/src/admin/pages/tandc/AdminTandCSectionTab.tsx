import React from "react";
import {
  Plus,
  Trash2,
  ChevronDown,
  ChevronUp,
  FileText,
} from "lucide-react";

export interface TandCSection {
  id: number;
  icon: string;
  label: string;
  content: string;
  is_active: boolean;
}

interface Props {
  sections: TandCSection[];
  onChange: (sections: TandCSection[]) => void;
}

const iconOptions = [
  { value: "file-text", label: "Document" },
  { value: "shield-check", label: "Security" },
  { value: "lock", label: "Privacy" },
  { value: "credit-card", label: "Payment" },
  { value: "calendar", label: "Booking" },
  { value: "alert-circle", label: "Notice" },
  { value: "info", label: "Information" },
  { value: "help-circle", label: "Help" },
];

const AdminTandCSectionTab: React.FC<Props> = ({
  sections,
  onChange,
}) => {
  const addSection = () => {
    const newSection: TandCSection = {
      id: Date.now(),
      icon: "file-text",
      label: "",
      content: "",
      is_active: true,
    };

    onChange([...sections, newSection]);
  };

  const updateSection = (
    id: number,
    field: keyof TandCSection,
    value: string | boolean
  ) => {
    onChange(
      sections.map((section) =>
        section.id === id
          ? { ...section, [field]: value }
          : section
      )
    );
  };

  const removeSection = (id: number) => {
    onChange(sections.filter((section) => section.id !== id));
  };

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-[#40382F]">
            Additional Sections
          </h3>

          <p className="mt-1 text-sm text-[#82776B]">
            Add and manage individual Terms & Conditions sections.
          </p>
        </div>

        <button
          type="button"
          onClick={addSection}
          className="inline-flex items-center gap-2 rounded-xl bg-[#8FAA42] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#718A38]"
        >
          <Plus size={17} />
          Add Section
        </button>
      </div>

      {/* Empty State */}
      {sections.length === 0 && (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#D9CEBD] bg-[#FCFAF7] px-5 py-8 text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF2E5] text-[#718A38]">
            <FileText size={23} />
          </div>

          <p className="text-sm font-semibold text-[#40382F]">
            No sections added yet
          </p>

          <p className="mt-1 text-xs text-[#82776B]">
            Click Add Section to create your first section.
          </p>
        </div>
      )}

      {/* Sections List */}
      <div className="space-y-5">
        {sections.map((section, index) => (
          <div
            key={section.id}
            className="overflow-hidden rounded-xl border border-[#E8DFD0] bg-white"
          >
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE4D8] bg-[#FCFAF7] px-5 py-4">
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EEF2E5] text-sm font-semibold text-[#718A38]">
                  {index + 1}
                </span>

                <div>
                  <h4 className="text-sm font-semibold text-[#40382F]">
                    {section.label || `Section ${index + 1}`}
                  </h4>

                  <p className="text-xs text-[#82776B]">
                    Manage section details
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeSection(section.id)}
                className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-red-500 transition hover:bg-red-50"
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>

            {/* Section Form */}
            <div className="space-y-5 p-5">

              {/* Icon and Label */}
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-[#40382F]">
                    Select Icon
                  </label>

                  <select
                    value={section.icon}
                    onChange={(event) =>
                      updateSection(section.id, "icon", event.target.value)
                    }
                    className="w-full rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#40382F] outline-none focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
                  >
                    {iconOptions.map((icon) => (
                      <option key={icon.value} value={icon.value}>
                        {icon.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-[#40382F]">
                    Section Label
                  </label>

                  <input
                    type="text"
                    value={section.label}
                    onChange={(event) =>
                      updateSection(section.id, "label", event.target.value)
                    }
                    placeholder="Enter section title"
                    className="w-full rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#40382F] outline-none placeholder:text-[#A69A8B] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
                  />
                </div>
              </div>

              {/* Content */}
              <div>
                <label className="mb-2 block text-sm font-medium text-[#40382F]">
                  Section Content
                </label>

                <textarea
                  rows={6}
                  value={section.content}
                  onChange={(event) =>
                    updateSection(section.id, "content", event.target.value)
                  }
                  placeholder="Enter section content..."
                  className="w-full rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#40382F] outline-none placeholder:text-[#A69A8B] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
                />
              </div>

              {/* Status */}
              <div className="flex items-center justify-between border-t border-[#EDE4D8] pt-4">
                <div>
                  <p className="text-sm font-medium text-[#40382F]">
                    Section Status
                  </p>

                  <p className="mt-1 text-xs text-[#82776B]">
                    {section.is_active
                      ? "This section is active on the website."
                      : "This section is inactive on the website."}
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={section.is_active}
                  onClick={() =>
                    updateSection(
                      section.id,
                      "is_active",
                      !section.is_active
                    )
                  }
                  className={`relative h-6 w-11 rounded-full transition ${
                    section.is_active
                      ? "bg-[#8FAA42]"
                      : "bg-[#D6CCBF]"
                  }`}
                >
                  <span
                    className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
                      section.is_active
                        ? "left-6"
                        : "left-1"
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default AdminTandCSectionTab;
