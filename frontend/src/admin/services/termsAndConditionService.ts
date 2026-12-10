import api from "@/services/api";

export interface TandCSection {
  id: number | string;
  icon: string;
  label: string;
  content: string;
  is_active: boolean;
  sort_order?: number;
}

export interface TermsAndConditionData {
  id?: number;
  banner: string | null;
  banner_url: string | null;
  content: string | null;
  last_updated?: string | null;
  contact_help_text?: string | null;
  contact_email?: string | null;
  sections: TandCSection[];
}

interface TermsAndConditionApiResponse {
  success?: boolean;
  message?: string;
  data: TermsAndConditionData | null;
}

export const getTermsAndCondition =
  async (): Promise<TermsAndConditionData | null> => {
    const response = await api.get<TermsAndConditionApiResponse>(
      "terms-and-conditions"
    );

    return response.data.data;
  };

export const updateTermsAndCondition = async (
  formData: FormData
): Promise<TermsAndConditionData> => {
  const response = await api.post<TermsAndConditionApiResponse>(
    "/admin/terms-and-conditions",
    formData
  );

  if (!response.data.data) {
    throw new Error(
      response.data.message || "Failed to update Terms & Conditions."
    );
  }

  return response.data.data;
};