export interface TandCPageGeneralData {
  last_updated: string;
  contact_help_text: string;
  contact_email: string;
}

interface Props {
  formData: TandCPageGeneralData;
  onChange: (
    field: keyof TandCPageGeneralData,
    value: string,
  ) => void;
}

const AdminTandCGeneralTab = ({ formData, onChange }: Props) => {
  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label
            htmlFor="tandc-last-updated"
            className="block text-sm font-medium text-[#5D554C]"
          >
            Last updated
          </label>
          <input
            id="tandc-last-updated"
            type="text"
            value={formData.last_updated}
            onChange={(event) =>
              onChange("last_updated", event.target.value)
            }
            placeholder="19 November 2026"
            maxLength={120}
            className="w-full max-w-md rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#332C26] outline-none transition placeholder:text-[#A69B8E] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
          />
        </div>

        <div className="space-y-2 md:col-span-2">
          <label
            htmlFor="tandc-contact-help"
            className="block text-sm font-medium text-[#5D554C]"
          >
            Introduction
          </label>
          <textarea
            id="tandc-contact-help"
            value={formData.contact_help_text}
            onChange={(event) =>
              onChange("contact_help_text", event.target.value)
            }
            rows={4}
            placeholder="For any questions or clarification regarding our bookings..."
            className="w-full resize-y rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm leading-7 text-[#332C26] outline-none transition placeholder:text-[#A69B8E] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
          />
        </div>

        <div className="space-y-2">
          <label
            htmlFor="tandc-contact-email"
            className="block text-sm font-medium text-[#5D554C]"
          >
            Contact email
          </label>
          <input
            id="tandc-contact-email"
            type="email"
            value={formData.contact_email}
            onChange={(event) =>
              onChange("contact_email", event.target.value)
            }
            placeholder="info@paciano.in"
            maxLength={190}
            className="w-full rounded-xl border border-[#E8DFD0] bg-white px-4 py-3 text-sm text-[#332C26] outline-none transition placeholder:text-[#A69B8E] focus:border-[#8FAA42] focus:ring-2 focus:ring-[#8FAA42]/10"
          />
        </div>
      </div>
    </div>
  );
};

export default AdminTandCGeneralTab;