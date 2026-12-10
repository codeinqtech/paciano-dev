import { Link } from "react-router-dom";

type AdminHeaderProps = {
  menuOpen: boolean;
  onMenuToggle: () => void;
};

export default function AdminHeader({
  menuOpen,
  onMenuToggle,
}: AdminHeaderProps) {
  return (
    <header className="mb-8">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 lg:hidden">
          <button
            type="button"
            onClick={onMenuToggle}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            className="relative z-[70] flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#E0D5C8] bg-[#fffdf8] text-[#16301f] shadow-md transition-transform hover:scale-[1.03]"
          >
            <span className="relative h-4 w-[19px]">
              <span
                className={`absolute left-0 top-0.5 h-[1.5px] w-[19px] bg-current transition-all duration-300 ${
                  menuOpen ? "top-[7px] rotate-45" : ""
                }`}
              />
              <span
                className={`absolute left-0 top-[11px] h-[1.5px] w-[19px] bg-current transition-all duration-300 ${
                  menuOpen ? "top-[7px] -rotate-45" : ""
                }`}
              />
            </span>
          </button>
          <p className="text-sm text-[#6E655C] font-manrope">Paciano CMS</p>
        </div>

        <Link
          to="/"
          className="text-sm text-[#8FAA42] hover:underline font-manrope ml-auto"
        >
          View website
        </Link>
      </div>
    </header>
  );
}