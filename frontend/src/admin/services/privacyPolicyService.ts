import api from "@/services/api";

export interface PrivacyPolicySection {
  id: number | string;
  icon: string;
  title: string;
  description: string;
  is_active: boolean;
  sort_order?: number;
}

export interface PrivacyPolicyData {
  id?: number;
  banner: string | null;
  banner_url: string | null;
  banner_slogan: string | null;
  hero_eyebrow: string | null;
  hero_title: string | null;
  banner_description: string | null;
  introduction: string | null;
  last_updated: string | null;
  contact_email: string | null;
  sections: PrivacyPolicySection[];
}

interface PrivacyPolicyApiResponse {
  success?: boolean;
  message?: string;
  data: PrivacyPolicyData | null;
}

// GET Privacy Policy
export const getPrivacyPolicy =
  async (): Promise<PrivacyPolicyData | null> => {
    const response = await api.get<PrivacyPolicyApiResponse>(
      "privacy-policy"
    );

    return response.data.data;
  };

// UPDATE Privacy Policy
export const updatePrivacyPolicy = async (
  formData: FormData
): Promise<PrivacyPolicyData> => {
  const response = await api.post<PrivacyPolicyApiResponse>(
    "/admin/privacy-policy",
    formData
  );

  if (!response.data.data) {
    throw new Error(
      response.data.message || "Failed to update Privacy Policy."
    );
  }

  return response.data.data;
};
