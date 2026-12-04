import { createContext, useContext } from "react";

export type ContactPageRecord = Record<string, unknown>;

export type ContactDetailRecord = {
  id: number;
  type: string;
  label: string;
  value: string;
  icon: string | null;
  sort_order: number;
  is_active: boolean | number;
};

type ContactPageContextValue = {
  page: ContactPageRecord | null;
  details: ContactDetailRecord[];
};

const ContactPageContext = createContext<ContactPageContextValue>({
  page: null,
  details: [],
});

export function ContactPageProvider({
  page,
  details,
  children,
}: ContactPageContextValue & { children: React.ReactNode }) {
  return (
    <ContactPageContext.Provider value={{ page, details }}>
      {children}
    </ContactPageContext.Provider>
  );
}

export function useContactPageContext() {
  return useContext(ContactPageContext);
}