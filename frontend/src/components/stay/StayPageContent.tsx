import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import {
  ArrowLeft,
  ArrowRight,
  Bath,
  Coffee,
  ConciergeBell,
  Leaf,
  Mountain,
  ParkingCircle,
  Sparkles,
  UtensilsCrossed,
  Wifi,
  type LucideIcon,
} from "lucide-react";

import { motion, AnimatePresence } from "framer-motion";

import leafWhisper from "@/images/button-leaf.png";

import resortDeck from "@/images/stay/resort-deck.png";
import natureWalks from "@/images/stay/nature-walks.png";
import slowDaysMoments from "@/images/stay/slow-days-moments.png";
import bonfire from "@/images/stay/bonfire.png";

import StayBotanicalBackdrop from "@/components/stay/StayBotanicalBackdrop";
import Footer from "@/components/Footer";

import StayHero from "./StayHero";
import StayRoomCollection from "./StayRoomCollection";
import StayAtPaciano from "./StayAtPaciano";
import StayEscapeAwaits from "./StayEscapeAwaits";

// =========================================
// AMENITIES
// =========================================

const amenities: { label: string; icon: LucideIcon }[] = [
  { label: "Complimentary Breakfast", icon: ConciergeBell },
  { label: "High-Speed WiFi", icon: Wifi },
  { label: "Thoughtful Hospitality", icon: Sparkles },
  { label: "Tea & Coffee Station", icon: Coffee },
  { label: "Natural Toiletries", icon: Leaf },
  { label: "In-Room Dining", icon: UtensilsCrossed },
  { label: "Free Parking", icon: ParkingCircle },
  { label: "Nature View", icon: Mountain },
];

// =========================================
// DAY AT PACIANO - STATIC DATA
// =========================================

const moments = [
  {
    time: "06:00 AM",
    title: "Sunrise over lush tea gardens",
    image: slowDaysMoments,
  },
  {
    time: "08:00 AM",
    title: "Breakfast by the river",
    image: resortDeck,
  },
  {
    time: "04:00 PM",
    title: "Nature walk & local experiences",
    image: natureWalks,
  },
  {
    time: "07:00 PM",
    title: "Bonfire & dining under the stars",
    image: bonfire,
  },
];

// =========================================
// CIRCLE ARROW
// =========================================

function CircleArrow({
  direction = "right",
  onClick,
  label,
  className = "",
}: {
  direction?: "left" | "right";
  onClick?: () => void;
  label: string;
  className?: string;
}) {
  const Icon = direction === "left" ? ArrowLeft : ArrowRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={`circle-arrow ${className}`}
    >
      <Icon size={18} strokeWidth={1.5} />
    </button>
  );
}

// =========================================
// STAY FEATURES
// =========================================

function StayFeatures() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        threshold: 0.15,
        rootMargin: "0px 0px -5% 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Included stay amenities"
      className="bg-[#F8F5EE] py-14 lg:py-18"
    >
      <div className="page-container grid grid-cols-2 gap-y-9 sm:grid-cols-4 lg:grid-cols-8">
        {amenities.map(({ label, icon: Icon }, index) => (
          <div
            key={label}
            style={{
              transitionDelay: isVisible ? `${index * 120}ms` : "0ms",
            }}
            className={`
              group
              flex min-h-[100px]
              flex-col items-center justify-center
              gap-4 border-r border-[#e5e1d6]
              px-3 text-center last:border-0
              [&:nth-child(2n)]:max-sm:border-0
              [&:nth-child(4n)]:max-lg:border-0
              transition-all
              duration-[900ms]
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                isVisible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-7 opacity-0"
              }
            `}
          >
            <span
              className="
                flex items-center justify-center
                text-[#3f5b3f]
                animate-[stayIconFloat_3.5s_ease-in-out_infinite]
                transition-transform duration-700
                group-hover:-translate-y-2
                group-hover:scale-110
              "
              style={{
                animationDelay: `${index * 180}ms`,
              }}
            >
              <Icon
                size={27}
                strokeWidth={1.25}
                className="transition-all duration-700 group-hover:drop-shadow-[0_4px_5px_rgba(63,91,63,0.20)]"
              />
            </span>

            <span
              className="
                max-w-[105px]
                text-[11px]
                leading-[1.45]
                text-[#334136]
                transition-colors duration-500
                group-hover:text-[#71864F]
              "
            >
              {label}
            </span>
          </div>
        ))}
      </div>

      <style>
        {`
          @keyframes stayIconFloat {
            0%, 100% {
              transform: translateY(0);
            }
            50% {
              transform: translateY(-5px);
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .group,
            .group * {
              animation: none !important;
              transition-duration: 0.01ms !important;
            }
          }
        `}
      </style>
    </section>
  );
}


// =========================================
// MAIN STAY PAGE
// =========================================

export default function StayPageContent() {
  const [experienceOpen, setExperienceOpen] = useState(false);

  useEffect(() => {
    if (!experienceOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setExperienceOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [experienceOpen]);

  return (
    <div className="stay-page relative overflow-hidden bg-[#F8F5EE] text-[#203025]">
      <StayBotanicalBackdrop />

      <div className="relative z-[1]">
        <StayHero
          onExperience={() => setExperienceOpen(true)}
        />

        <StayRoomCollection
          onExperience={() => setExperienceOpen(true)}
        />

        <StayFeatures />

        <StayAtPaciano />
          </div>

      <div className="relative isolate">
        <StayEscapeAwaits
          onExperience={() => setExperienceOpen(true)}
        />

        <Footer contactOverlap />
      </div>
    </div>
  );
}
