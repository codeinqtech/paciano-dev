import { useEffect, useState } from "react";
import {
  Plus,
  Minus,
  Trash2,
  FileText,
  ShieldCheck,
  Lock,
  CreditCard,
  Calendar,
  AlertCircle,
  Info,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Cookie,
  FilePenLine,
  FileSignature,
  RefreshCw,
  Share2,
  Clock3,
  BedDouble,
  LogOut,
  UsersRound,
  IdCard,
  CarFront,
  Cigarette,
  WalletCards,
  UtensilsCrossed,
  ForkKnifeCrossed,
  UserRoundCheck,
  UserCheck,
  PawPrint,
  Waves,
  Trees,
  Scale,
} from "lucide-react";
import { ListPagination } from "../../components/ListPagination";
import { useClientPagination } from "../../hooks/useClientPagination";

export interface TandCSection {
  id: number | string;
  icon: string;
  label: string;
  content: string;
  is_active: boolean;
  sort_order?: number;
}

interface Props {
  sections: TandCSection[];
  onChange: (sections: TandCSection[]) => void;
}

const iconOptions = [
  { value: "file-text", label: "Document", Icon: FileText },
  { value: "shield-check", label: "Security", Icon: ShieldCheck },
  { value: "lock", label: "Privacy", Icon: Lock },
  { value: "credit-card", label: "Payment", Icon: CreditCard },
  { value: "calendar", label: "Calendar", Icon: Calendar },
  { value: "alert-circle", label: "Alert", Icon: AlertCircle },
  { value: "info", label: "Information", Icon: Info },
  { value: "help-circle", label: "Help", Icon: HelpCircle },
  { value: "chevron-down", label: "Chevron Down", Icon: ChevronDown },
  { value: "chevron-up", label: "Chevron Up", Icon: ChevronUp },
  { value: "cookie", label: "Cookie", Icon: Cookie },
  { value: "file-pen-line", label: "Edit Document", Icon: FilePenLine },
  { value: "file-signature", label: "Sign Document", Icon: FileSignature },
  { value: "refresh-cw", label: "Refresh", Icon: RefreshCw },
  { value: "share-2", label: "Share", Icon: Share2 },
  { value: "clock-3", label: "Clock", Icon: Clock3 },
  { value: "bed-double", label: "Bed", Icon: BedDouble },
  { value: "log-out", label: "Logout", Icon: LogOut },
  { value: "users-round", label: "Users", Icon: UsersRound },
  { value: "id-card", label: "ID Card", Icon: IdCard },
  { value: "car-front", label: "Car", Icon: CarFront },
  { value: "cigarette", label: "Cigarette", Icon: Cigarette },
  { value: "wallet-cards", label: "Wallet", Icon: WalletCards },
  { value: "utensils-crossed", label: "Utensils", Icon: UtensilsCrossed },
  { value: "fork-knife-crossed", label: "Fork & Knife", Icon: ForkKnifeCrossed },
  { value: "user-round-check", label: "User Check", Icon: UserRoundCheck },
  { value: "user-check", label: "User Check (Alt)", Icon: UserCheck },
  { value: "paw-print", label: "Pets", Icon: PawPrint },
  { value: "waves", label: "Waves", Icon: Waves },
  { value: "trees", label: "Nature / Trees", Icon: Trees },
  { value: "scale", label: "Scale / Legal", Icon: Scale },
];

const iconMap: Record<string, React.ElementType> = {
  "file-text": FileText,
  "shield-check": ShieldCheck,
  lock: Lock,
  "credit-card": CreditCard,
  calendar: Calendar,
  "alert-circle": AlertCircle,
  info: Info,
  "help-circle": HelpCircle,
  "chevron-down": ChevronDown,
  "chevron-up": ChevronUp,
  "cookie": Cookie,
  "file-pen-line": FilePenLine,
  "file-signature": FileSignature,
  "refresh-cw": RefreshCw,
  "share-2": Share2,
  "clock-3": Clock3,
  "bed-double": BedDouble,
  "log-out": LogOut,
  "users-round": UsersRound,
  "id-card": IdCard,
  "car-front": CarFront,
  "cigarette": Cigarette,
  "wallet-cards": WalletCards,
  "utensils-crossed": UtensilsCrossed,
  "fork-knife-crossed": ForkKnifeCrossed,
  "user-round-check": UserRoundCheck,
  "user-check": UserCheck,
  "paw-print": PawPrint,
  "waves": Waves,
  "trees": Trees,
  "scale": Scale,
};

const sectionKey = (id: number | string) => String(id);

const AdminTandCSectionTab = ({
  sections,
  onChange,
}: Props) => {
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set());

  const { paginatedItems, paginationProps } = useClientPagination(sections, {
    pageSize: 10,
    pageSizeOptions: [10],
  });

  // Drop expand state for removed sections only — do not auto-expand on list changes.
  useEffect(() => {
    const ids = new Set(sections.map((section) => sectionKey(section.id)));
    setExpandedKeys((prev) => {
      const next = new Set<string>();
      for (const key of prev) {
        if (ids.has(key)) {
          next.add(key);
        }
      }
      return next;
    });
  }, [sections]);

  const toggleExpanded = (id: number | string) => {
    const key = sectionKey(id);
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const addSection = () => {
    const newSection: TandCSection = {
      id: `new-${Date.now()}`,
      icon: "file-text",
      label: "",
      content: "",
      is_active: true,
      sort_order: 0,
    };

    onChange(
      [newSection, ...sections].map((section, position) => ({
        ...section,
        sort_order: position,
      })),
    );
    paginationProps.onPageChange(1);
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      next.add(sectionKey(newSection.id));
      return next;
    });
  };

  const updateSection = (
    id: number | string,
    field: keyof TandCSection,
    value: string | boolean | number
  ) => {
    const updatedSections = sections.map((section) =>
      section.id === id
        ? { ...section, [field]: value }
        : section
    );

    onChange(updatedSections);
  };

  const removeSection = (id: number | string) => {
    onChange(sections.filter((section) => section.id !== id));
  };

  const moveSection = (
    index: number,
    direction: "up" | "down"
  ) => {
    const newIndex =
      direction === "up" ? index - 1 : index + 1;

    if (newIndex < 0 || newIndex >= sections.length) return;

    const updatedSections = [...sections];

    [updatedSections[index], updatedSections[newIndex]] = [
      updatedSections[newIndex],
      updatedSections[index],
    ];

    onChange(
      updatedSections.map((section, position) => ({
        ...section,
        sort_order: position,
      }))
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-[#332C26]">
            Additional Sections
          </h3>
          <p className="mt-1 text-sm text-[#82776B]">
            Create and manage additional Terms & Conditions sections.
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
        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#E8DFD0] bg-[#FAF7F2] px-5 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#8FAA42] shadow-sm">
            <FileText size={23} />
          </div>

          <h4 className="mt-4 text-sm font-semibold text-[#332C26]">
            No additional sections yet
          </h4>

          <p className="mt-1 max-w-sm text-sm text-[#82776B]">
            Add sections to organize your Terms & Conditions content.
          </p>

          <button
            type="button"
            onClick={addSection}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-[#8FAA42] px-4 py-2 text-sm font-semibold text-[#718A38] transition hover:bg-[#F1F4E8]"
          >
            <Plus size={16} />
            Add Your First Section
          </button>
        </div>
      )}

      {/* Section List */}
      <div className="space-y-5">
        {paginatedItems.map((section) => {
          const index = sections.findIndex((row) => row.id === section.id);
          const SelectedIcon =
            iconMap[section.icon] || FileText;
          const isExpanded = expandedKeys.has(sectionKey(section.id));

          return (
            <div
              key={section.id}
              className="overflow-hidden rounded-xl border border-[#E8DFD0] bg-white"
            >
              {/* Section Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EDE4D8] bg-[#FAF7F2] px-4 py-3">
                <button
                  type="button"
                  onClick={() => toggleExpanded(section.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#E8DFD0] bg-white text-[#6E655C]">
                    {isExpanded ? (
                      <Minus size={16} strokeWidth={2} />
                    ) : (
                      <Plus size={16} strokeWidth={2} />
                    )}
                  </span>

                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#718A38] shadow-sm">
                    <SelectedIcon size={19} />
                  </div>

                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-semibold text-[#332C26]">
                      {section.label || `Section ${index + 1}`}
                    </h4>

                    <p className="text-xs text-[#82776B]">
                      Additional section · {isExpanded ? "Expanded" : "Collapsed"}
                    </p>
                  </div>
                </div>
                </button>

                <div
                  className="flex items-center gap-2"
                  onClick={(event) => event.stopPropagation()}
                >
                  {/* Reorder */}
                  <button
                    type="button"
                    onClick={() => moveSection(index, "up")}
                    disabled={index === 0}
                    title="Move up"
                    className="rounded-lg border border-[#E8DFD0] bg-white p-2 text-[#6E655C] transition hover:bg-[#F6F3ED] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronUp size={16} />
                  </button>

                  <button
                    type="button"
                    onClick={() => moveSection(index, "down")}
                    disabled={index === sections.length - 1}
                    title="Move down"
                    className="rounded-lg border border-[#E8DFD0] bg-white p-2 text-[#6E655C] transition hover:bg-[#F6F3ED] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ChevronDown size={16} />
                  </button>

                  {/* Status */}
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-[#E8DFD0] bg-white px-3 py-2">
                    <input
                      type="checkbox"
                      checked={section.is_active}
                      onChange={(event) =>
                        updateSection(
                          section.id,
                          "is_active",
                          event.target.checked
                        )
                      }
                      className="h-4 w-4 accent-[#8FAA42]"
                    />

                    <span className="text-xs font-medium text-[#5D554C]">
                      {section.is_active ? "Active" : "Inactive"}
                    </span>
                  </label>

                  {/* Delete */}
                  <button
                    type="button"
                    onClick={() => removeSection(section.id)}
                    title="Remove section"
                    className="rounded-lg border border-red-200 bg-white p-2 text-red-500 transition hover:bg-red-50"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              {isExpanded ? (
              <div className="space-y-5 p-5">
                {/* Icon Selection */}
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-[#5D554C]">
                    Section Icon
                  </label>

                  <div className="flex flex-wrap gap-2">
                    {iconOptions.map(({ value, label, Icon }) => {
                      const selected = section.icon === value;

                      return (
                        <button
                          key={value}
                          type="button"
                          title={label}
                          onClick={() =>
                            updateSection(
                              section.id,
                              "icon",
                              value
                            )
                          }
                          className={`flex h-11 w-11 items-center justify-center rounded-lg border transition ${
                            selected
                              ? "border-[#8FAA42] bg-[#F1F4E8] text-[#526B29] ring-2 ring-[#8FAA42]/15"
                              : "border-[#E8DFD0] bg-white text-[#82776B] hover:border-[#B7C78A] hover:bg-[#FAF7F2]"
                          }`}
                        >
                          <Icon size={19} />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Section Label */}
                <div className="space-y-2">
                  <label
                    htmlFor={`section-label-${section.id}`}
                    className="block text-sm font-medium text-[#5D554C]"
                  >
                    Section Title
                  </label>

                  <input
                    id={`section-label-${section.id}`}
                    type="text"
                    value={section.label}
                    onChange={(event) =>
                      updateSection(
                        section.id,
                        "label",
                        event.target.value
                      )
                    }
                    placeholder="Enter section title"
                    maxLength={255}
                    className="w-full rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#332C26] outline-none transition placeholder:text-[#A69B8E] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
                  />
                </div>

                {/* Section Content */}
                <div className="space-y-2">
                  <label
                    htmlFor={`section-content-${section.id}`}
                    className="block text-sm font-medium text-[#5D554C]"
                  >
                    Section Content
                  </label>

                  <textarea
                    id={`section-content-${section.id}`}
                    value={section.content}
                    onChange={(event) =>
                      updateSection(
                        section.id,
                        "content",
                        event.target.value
                      )
                    }
                    rows={6}
                    placeholder="Enter section content..."
                    className="w-full resize-y rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm leading-7 text-[#332C26] outline-none transition placeholder:text-[#A69B8E] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
                  />
                </div>
              </div>
              ) : null}
            </div>
          );
        })}
      </div>

      {sections.length > 10 ? (
        <ListPagination {...paginationProps} itemLabel="sections" />
      ) : null}

      {sections.length > 0 && (
        <p className="text-xs text-[#82776B]">
          {sections.length} additional section
          {sections.length !== 1 ? "s" : ""} added.
          Click Save Changes to apply your updates.
        </p>
      )}
    </div>
  );
};

export default AdminTandCSectionTab;
