import { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logo from "@/images/paciano-logo.png";
import { ChevronDown, LogOut, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import {
  ABOUT_CHILD_MENUS,
  EVENTS_CHILD_MENUS,
  menusForUser,
} from "../data/permissions";

type AdminNavContentProps = {
  onNavigate?: () => void;
};

export function AdminNavContent({ onNavigate }: AdminNavContentProps) {
  const { user, logout, isSuperAdmin, hasPermission } = useAuth();
  const location = useLocation();
  const menus = menusForUser(isSuperAdmin, hasPermission);
  const onAboutSection =
    location.pathname.startsWith("/admin/about") ||
    location.pathname === "/admin/experiences";
  const onEventsSection = location.pathname.startsWith("/admin/events");

  const [aboutOpen, setAboutOpen] = useState(onAboutSection);
  const [eventsOpen, setEventsOpen] = useState(onEventsSection);

  useEffect(() => {
    if (onAboutSection) setAboutOpen(true);
  }, [onAboutSection]);

  useEffect(() => {
    if (onEventsSection) setEventsOpen(true);
  }, [onEventsSection]);

  return (
    <>
      <div className="px-6 pt-8 pb-6 border-b border-[#C8BC82]/15">
        <img src={logo} alt="Paciano" className="h-12 w-auto object-contain" />
        <p className="mt-3 text-xs uppercase tracking-[0.28em] text-[#C8BC82]/80">
          Admin
        </p>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
        {menus.map((item) => {
          const Icon = item.icon;
          if (item.id === "about" && hasPermission("about")) {
            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setAboutOpen((open) => !open)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${
                    onAboutSection
                      ? "text-[#FFFDF5]/90 bg-[#C8BC82]/08"
                      : "text-[#E8E2D4]/75 hover:bg-[#C8BC82]/10 hover:text-[#FFFDF5]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-90" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 opacity-70 transition-transform ${
                      aboutOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {aboutOpen ? (
                  <div className="ml-3 border-l border-[#C8BC82]/20 pl-2 space-y-0.5 pb-1">
                    {ABOUT_CHILD_MENUS.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `block rounded-lg px-3 py-2 text-xs transition-colors ${
                            isActive
                              ? "text-[#FFFDF5] bg-[#C8BC82]/15 font-medium"
                              : "text-[#E8E2D4]/65 hover:text-[#FFFDF5] hover:bg-[#C8BC82]/08"
                          }`
                        }
                      >
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }
          if (item.id === "events" && hasPermission("events")) {
            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => setEventsOpen((open) => !open)}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${
                    onEventsSection
                      ? "text-[#FFFDF5]/90 bg-[#C8BC82]/08"
                      : "text-[#E8E2D4]/75 hover:bg-[#C8BC82]/10 hover:text-[#FFFDF5]"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0 opacity-90" />
                  <span className="flex-1 text-left">{item.label}</span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 opacity-70 transition-transform ${
                      eventsOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {eventsOpen ? (
                  <div className="ml-3 border-l border-[#C8BC82]/20 pl-2 space-y-0.5 pb-1">
                    {EVENTS_CHILD_MENUS.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        onClick={onNavigate}
                        className={({ isActive }) =>
                          `block rounded-lg px-3 py-2 text-xs transition-colors ${
                            isActive
                              ? "text-[#FFFDF5] bg-[#C8BC82]/15 font-medium"
                              : "text-[#E8E2D4]/65 hover:text-[#FFFDF5] hover:bg-[#C8BC82]/08"
                          }`
                        }
                      >
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                ) : null}
              </div>
            );
          }
          return (
            <NavLink
              key={item.id}
              to={item.path}
              end={item.path === "/admin"}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm transition-colors ${
                  isActive
                    ? "admin-nav-active"
                    : "text-[#E8E2D4]/75 hover:bg-[#C8BC82]/10 hover:text-[#FFFDF5]"
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0 opacity-90" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-[#C8BC82]/15 p-4">
        <p className="truncate px-2 text-xs text-[#E8E2D4]/60 mb-3">{user?.email}</p>
        <button
          type="button"
          onClick={() => {
            onNavigate?.();
            logout();
          }}
          className="flex w-full items-center gap-2 rounded-xl px-4 py-2.5 text-sm text-[#E8E2D4]/80 hover:bg-[#C8BC82]/10 hover:text-[#FFFDF5] transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </div>
    </>
  );
}

type AdminSidebarProps = {
  mobileOpen: boolean;
  onMobileClose: () => void;
};

export default function AdminSidebar({
  mobileOpen,
  onMobileClose,
}: AdminSidebarProps) {
  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prev;
    };
  }, [mobileOpen]);

  return (
    <>
      <aside className="admin-sidebar fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-[#1e3328]/40 lg:flex">
        <AdminNavContent />
      </aside>

      <div
        className={`fixed inset-0 z-[60] lg:hidden transition-opacity duration-300 ${
          mobileOpen
            ? "pointer-events-auto visible opacity-100"
            : "pointer-events-none invisible opacity-0"
        }`}
        aria-hidden={!mobileOpen}
      >
        <button
          type="button"
          aria-label="Close menu"
          className="absolute inset-0 bg-[#07150e]/65 backdrop-blur-sm"
          onClick={onMobileClose}
        />

        <aside
          className={`admin-sidebar absolute inset-y-0 left-0 flex w-[min(100%,20rem)] flex-col border-r border-[#1e3328]/40 shadow-2xl transition-transform duration-500 ease-[cubic-bezier(.22,1,.36,1)] ${
            mobileOpen ? "translate-x-0" : "-translate-x-full"
          }`}
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
        >
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation menu"
            className="absolute right-3 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-[#C8BC82]/15 text-[#FFFDF5] hover:bg-[#C8BC82]/25"
          >
            <X className="h-5 w-5" />
          </button>
          <AdminNavContent onNavigate={onMobileClose} />
        </aside>
      </div>
    </>
  );
}