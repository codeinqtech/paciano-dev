import { useEffect, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
  type Transition,
} from "framer-motion";
import {
  X,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import type {
  DiningHighlightCms,
  DiningPageCms,
  DiningSpaceCms,
} from "@/hooks/useDiningPageContent";
import { resolveDiningIcon } from "@/lib/diningIcons";
import { resolveMediaUrl } from "@/utils/resolveMediaUrl";

/* ==========================================
   TYPESCRIPT INTERFACES
========================================== */

interface DiningFeature {
  icon: LucideIcon;
  label: string;
}

interface DiningSpace {
  id: string;
  title: string;
  shortDescription: string;
  description: string;
  image?: string | null;
  features: DiningFeature[];
}

interface DiningSpacesSectionProps {
  page?: DiningPageCms | null;
  highlights?: DiningHighlightCms[];
  spaces?: DiningSpaceCms[];
}

function mapCmsSpaces(rows: DiningSpaceCms[] | undefined): DiningSpace[] {
  if (!rows?.length) return [];
  return rows.map((row) => ({
    id: row.slug,
    title: row.title?.trim() ?? "",
    shortDescription: row.short_description?.trim() ?? "",
    description: row.description?.trim() ?? "",
    image:
      resolveMediaUrl(row.image_url?.trim()) ?? row.image_url?.trim() ?? null,
    features: (row.features ?? [])
      .filter((f) => f.label)
      .map((f) => ({
        icon: resolveDiningIcon(f.icon_key),
        label: f.label?.trim() ?? "",
      })),
  }));
}

/* ==========================================
   ANIMATION SETTINGS
========================================== */

const cardReveal: Variants = {
  hidden: {
    opacity: 0,
    y: 24,
  },

  visible: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      delay: index * 0.12,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

/* ==========================================
   DINE WITH A VIEW SECTION
========================================== */

interface DiningHighlight {
  icon: LucideIcon;
  title: string;
  description: string;
}

function mapHighlights(rows: DiningHighlightCms[] | undefined): DiningHighlight[] {
  if (!rows?.length) return [];
  return rows.map((row) => ({
    icon: resolveDiningIcon(row.icon_key),
    title: row.title?.trim() ?? "",
    description: row.description?.trim() ?? "",
  }));
}

function DiningHighlights({
  page,
  highlights,
}: {
  page?: DiningPageCms | null;
  highlights?: DiningHighlightCms[];
}) {
  const reduceMotion = useReducedMotion();
  const diningHighlights = mapHighlights(highlights);
  const flavoursEyebrow = page?.flavours_eyebrow?.trim() ?? "";
  const flavoursTitleMain = page?.flavours_title_main?.trim() ?? "";
  const flavoursTitleAccent = page?.flavours_title_accent?.trim() ?? "";
  const flavoursDescription = page?.flavours_description?.trim() ?? "";

  if (
    !diningHighlights.length &&
    !flavoursTitleMain &&
    !flavoursDescription
  ) {
    return null;
  }
  return (
    <motion.section
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1] as const,
      }}
      className="relative mb-10 sm:mb-12 lg:mb-14"
    >
      {/* HEADING DECORATION */}

      <div className="mb-1 flex flex-col items-center justify-center gap-1">
        {/* LEAF ICON - TOP CENTRE */}
        <svg
          viewBox="0 0 32 32"
          className="h-[20px] w-[20px] text-[#71863D] mb-[9px]"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M16 27C16 19 18 12 23 5"
            stroke="currentColor"
            strokeWidth="1"
          />
          <path
            d="M17 19C10 17 7 12 8 7C14 8 18 13 18 18"
            fill="currentColor"
            opacity=".8"
          />
          <path
            d="M19 14C20 8 25 5 29 7C27 12 24 15 19 16"
            fill="currentColor"
            opacity=".5"
          />
        </svg>

        {/* FLAVOURS THAT LINGER */}
        <div className="flex items-center justify-center gap-4">
          <span className="h-px w-10 bg-[#899475]/45" />

          <span
            className="
                font-manrope
                text-[10px]
                font-semibold
                uppercase
                tracking-[0.38em]
                text-[#71803F]
            "
          >
            {flavoursEyebrow}
          </span>

          <span className="h-px w-10 bg-[#899475]/45" />
        </div>
      </div>

      {/* SECTION TITLE */}

      <h2
        className="
        mt-8
        text-center
        font-cormorant
        text-[43px]
        leading-[.95]
        tracking-[-.025em]
        text-[#17251B]
        sm:text-[52px]
        lg:text-[60px]
        "
      >
        {flavoursTitleMain}
        {flavoursTitleAccent ? (
          <span
            className="
            mt-[3px]
            block
            italic
            font-normal
            text-[#78943F]
        "
          >
            {flavoursTitleAccent}
          </span>
        ) : null}
      </h2>

      {flavoursDescription ? (
        <p
          className="
          mx-auto
          mt-1.5
          max-w-[600px]
          px-3
          text-center
          font-manrope
          text-[13px]
          leading-[1.8]
          text-[#657067]
          sm:text-[13px]
          lg:text-[14px]        
        "
        >
          {flavoursDescription}
        </p>
      ) : null}

      {/* HIGHLIGHTS GRID */}

      {/* HIGHLIGHTS GRID */}

      <div
        className="
    mx-auto
    mt-6
    grid
    max-w-[1100px]
    grid-cols-2
    items-start
    gap-x-3
    gap-y-7
    sm:mt-8
    sm:grid-cols-4
    sm:gap-x-5
    sm:gap-y-0
  "
      >
        {diningHighlights.map((item, index) => {
          const Icon = item.icon;

          return (
            <motion.div
              key={item.title}
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              whileInView={{
                opacity: 1,
                y: 0,
              }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{
                duration: reduceMotion ? 0 : 0.75,
                delay: reduceMotion ? 0 : index * 0.12,
                ease: [0.22, 1, 0.36, 1] as const,
              }}
              className="
          flex
          min-w-0
          flex-col
          items-center
          justify-start
          px-2
          text-center
          sm:px-4
        "
            >
              {/* ANIMATED ICON */}

              <motion.div
                animate={
                  reduceMotion
                    ? undefined
                    : {
                        y: [0, -4, 0],
                        rotate: [0, -2, 0],
                      }
                }
                transition={{
                  duration: 3.5,
                  delay: index * 0.35,
                  repeat: reduceMotion ? 0 : Infinity,
                  ease: "easeInOut",
                }}
                className="
            mb-3
            flex
            h-[52px]
            w-[62px]
            shrink-0
            items-center
            justify-center
            rounded-[18px]
            bg-[#EEDFBD]/75
            sm:h-[56px]
            sm:w-[66px]
          "
              >
                <Icon
                  className="
              h-[27px]
              w-[27px]
              shrink-0
              stroke-[1.4]
              text-[#536A39]
              sm:h-[30px]
              sm:w-[30px]
            "
                />
              </motion.div>

              {/* TITLE */}

              <h3
                className="
            min-h-[26px]
            font-cormorant
            text-[17px]
            font-semibold
            leading-[1.2]
            text-[#193326]
            sm:min-h-[29px]
            sm:text-[19px]
          "
              >
                {item.title}
              </h3>

              {/* DESCRIPTION */}

              <p
                className="
            mt-1
            min-h-[36px]
            max-w-[200px]
            font-manrope
            text-[10px]
            leading-[1.55]
            text-[#41483E]
            sm:min-h-[40px]
            sm:text-[11px]
          "
              >
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </motion.section>
  );
}

/* ==========================================
   MAIN COMPONENT
========================================== */

export default function DiningSpacesSection({
  page = null,
  highlights,
  spaces: cmsSpaces,
}: DiningSpacesSectionProps) {
  const reduceMotion = useReducedMotion();
  const spaces = mapCmsSpaces(cmsSpaces);
  const spacesHeading = page?.spaces_heading?.trim() ?? "";
  const spacesSubtitle = page?.spaces_subtitle?.trim() ?? "";

  // First card expanded by default
  const [activeSpace, setActiveSpace] = useState<string | null>(
    spaces[0]?.id ?? null,
  );

  useEffect(() => {
    if (!spaces.length) {
      setActiveSpace(null);
      return;
    }
    if (!activeSpace || !spaces.some((s) => s.id === activeSpace)) {
      setActiveSpace(spaces[0].id);
    }
  }, [spaces, activeSpace]);

  const selectedSpace = spaces.find((space) => space.id === activeSpace);

  const expandedImage = selectedSpace?.image ?? undefined;

  const handleSpaceClick = (id: string) => {
    setActiveSpace((current) => (current === id ? null : id));
  };

  const transition: Transition = reduceMotion
    ? {
        duration: 0,
      }
    : {
        duration: 0.85,
        ease: [0.22, 1, 0.36, 1] as const,
      };

  return (
    <section
      id="dining-spaces"
      style={{ overflowAnchor: "none" }}
      className="
        relative
        isolate
        overflow-hidden
        bg-[#F4EBDD]
        pt-5
        pb-12
        sm:pt-7
        sm:pb-14
        lg:pt-8
        lg:pb-[72px]
        [@media(orientation:landscape)_and_(max-height:600px)]:pt-5
      "
    >
      {/* ==================================
          BACKGROUND DECORATION
      =================================== */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -left-20
          -top-20
          h-64
          w-64
          rounded-full
          bg-[#B5A477]/10
          blur-[90px]
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none
          absolute
          -bottom-20
          -right-20
          h-72
          w-72
          rounded-full
          bg-[#8FAA42]/10
          blur-[100px]
        "
      />

      {/* ==================================
          SECTION CONTAINER
      =================================== */}

      <div
        className="
        page-container
        relative
        z-10
        mx-auto
        w-full
        max-w-[1440px]
        px-5
        sm:px-8
        lg:px-12
        xl:px-16
      "
      >
        {/* ==================================
            DINE WITH A VIEW
        =================================== */}

        <DiningHighlights page={page} highlights={highlights} />
        {/* ==================================
            SECTION HEADING
        =================================== */}

        <motion.div
          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 22,
                }
          }
          whileInView={{
            opacity: 1,
            y: 0,
          }}
          viewport={{ once: true, amount: 0.4 }}
          transition={transition}
          className="mb-8 text-center sm:mb-10"
        >
          <div
            className="
            mb-2
            flex
            items-center
            justify-center
            gap-3
          "
          >
            <span className="h-px w-8 bg-[#b9b29e] sm:w-12" />

            <svg
              viewBox="0 0 32 32"
              className="h-[20px] w-[20px] text-[#71863D]"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M16 27C16 19 18 12 23 5"
                stroke="currentColor"
                strokeWidth="1"
              />
              <path
                d="M17 19C10 17 7 12 8 7C14 8 18 13 18 18"
                fill="currentColor"
                opacity=".8"
              />
              <path
                d="M19 14C20 8 25 5 29 7C27 12 24 15 19 16"
                fill="currentColor"
                opacity=".5"
              />
            </svg>

            <span className="h-px w-8 bg-[#b9b29e] sm:w-12" />
          </div>

          <h2
            className="
            font-cormorant
            text-[36px]
            font-medium
            leading-none
            tracking-[-0.035em]
            text-[#1c2c21]
            sm:text-[44px]
            lg:text-[49px]
          "
          >
            {spacesHeading}
          </h2>

          {spacesSubtitle ? (
            <p
              className="
            mx-auto
            mt-3
            max-w-[650px]
            font-manrope
            text-[12px]
            leading-relaxed
            text-[#526C4E]
            sm:text-[14px]
          "
            >
              {spacesSubtitle}
            </p>
          ) : null}
        </motion.div>

        {/* ==================================
            DINING SPACE CARDS
        =================================== */}

        <div
          className="
          grid
          grid-cols-2
          gap-3
          sm:grid-cols-4
          sm:gap-3
          lg:gap-4
        "
        >
          {spaces.map((space, index) => {
            const isActive = activeSpace === space.id;

            const cardImage = space.image ?? undefined;

            return (
              <motion.button
                key={space.id}
                type="button"
                layout={!reduceMotion}
                custom={index}
                variants={cardReveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                whileHover={reduceMotion ? {} : { y: -4 }}
                whileTap={reduceMotion ? {} : { scale: 0.985 }}
                transition={transition}
                onClick={() => handleSpaceClick(space.id)}
                aria-expanded={isActive}
                aria-controls="dining-space-expanded"
                className={`
                  group
                  relative
                  min-w-0
                  overflow-visible
                  rounded-[15px]
                  border
                  bg-[#F8F1E5]
                  p-[5px]
                  text-left
                  shadow-[0_3px_12px_rgba(69,55,29,0.05)]
                  transition-all
                  duration-500
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-[#A68A45]

                  ${
                    isActive
                      ? "border-[#B59435] shadow-[0_6px_20px_rgba(142,110,38,0.14)]"
                      : "border-[#DCCDB5]/80 hover:border-[#B5A477]"
                  }
                `}
              >
                {/* CARD IMAGE */}

                <div
                  className="
                  relative
                  aspect-[1.35/1]
                  overflow-hidden
                  rounded-[11px]
                  bg-[#D9CFBA]
                  sm:aspect-[1.42/1]
                "
                >
                  {cardImage && (
                    <img
                      src={cardImage}
                      alt={space.title}
                      loading="lazy"
                      className="
                        h-full
                        w-full
                        object-cover
                        transition-transform
                        duration-[1200ms]
                        ease-[cubic-bezier(.22,1,.36,1)]
                        group-hover:scale-[1.06]
                        "
                    />
                  )}

                  {/* ACTIVE IMAGE OVERLAY */}
                  <div
                    className={`
                    pointer-events-none
                    absolute
                    inset-0
                    bg-gradient-to-t
                    from-[#14251A]/30
                    via-transparent
                    to-transparent
                    transition-opacity
                    duration-500
                    ${isActive ? "opacity-100" : "opacity-0"}
                  `}
                  />

                  {/* ACTIVE INDICATOR */}
                  {isActive && (
                    <motion.span
                      layoutId="dining-active-indicator"
                      className="
                        absolute
                        bottom-2
                        right-2
                        h-2
                        w-2
                        rounded-full
                        bg-[#E9D69C]
                        shadow-[0_0_10px_rgba(255,255,255,0.8)]
                      "
                    />
                  )}
                </div>

                {/* CARD TITLE */}

                <div
                  className="
                  px-2
                  pb-2
                  pt-2
                  sm:px-3
                  sm:pb-3
                "
                >
                  <h3
                    className="
                    font-['Cormorant_Garamond']
                    text-[18px]
                    font-semibold
                    leading-tight
                    text-[#193326]
                    sm:text-[21px]
                    lg:text-[23px]
                  "
                  >
                    {space.title}
                  </h3>

                  <p
                    className="
                    mt-1
                    line-clamp-2
                    min-h-[30px]
                    font-manrope
                    text-[9px]
                    leading-[1.5]
                    text-[#55554B]
                    sm:text-[10px]
                    lg:text-[11px]
                  "
                  >
                    {space.shortDescription}
                  </p>

                  {/* VIEW DETAILS */}

                  <div
                    className="
                    mt-2
                    flex
                    items-center
                    gap-2
                    text-[#52643B]
                  "
                  >
                    <span
                      className="
                      font-manrope
                      text-[9px]
                      font-semibold
                      tracking-[0.04em]
                      sm:text-[10px]
                    "
                    >
                      {isActive ? "Selected" : "View Details"}
                    </span>

                    <ArrowRight
                      className={`
                      h-3.5
                      w-3.5
                      transition-transform
                      duration-500
                      ${isActive ? "translate-x-1" : "group-hover:translate-x-1"}
                    `}
                    />
                  </div>
                </div>

                {/* ACTIVE CARD POINTER */}

                {isActive && (
                  <motion.div
                    className="
                      absolute
                      -bottom-[9px]
                      left-1/2
                      z-20
                      h-[17px]
                      w-[17px]
                      -translate-x-1/2
                      rotate-45
                      border-b
                      border-r
                      border-[#B59435]
                      bg-[#F8F1E5]
                    "
                    transition={transition}
                  />
                )}
              </motion.button>
            );
          })}
        </div>

        {/* ==================================
            EXPANDABLE DETAIL PANEL
        =================================== */}

        <AnimatePresence mode="wait">
          {selectedSpace && (
            <motion.div
              key={selectedSpace.id}
              id="dining-space-expanded"
              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      y: 12,
                    }
              }
              animate={{
                opacity: 1,
                y: 0,
              }}
              exit={{
                opacity: 0,
                y: -8,
              }}
              transition={{
                duration: reduceMotion ? 0 : 0.45,
                ease: [0.22, 1, 0.36, 1] as const,
              }}
              className="
                relative
                mt-6
                overflow-hidden
                rounded-[20px]
                border
                border-[#DDCDB3]
                bg-[#F8F1E6]
                shadow-[0_8px_28px_rgba(67,54,31,0.07)]
                sm:mt-7
                lg:mt-8
            "
            >
              {/* CLOSE BUTTON */}

              <button
                type="button"
                onClick={() => setActiveSpace(null)}
                aria-label="Close dining space details"
                className="
                  absolute
                  right-3
                  top-3
                  z-30
                  flex
                  h-8
                  w-8
                  items-center
                  justify-center
                  rounded-full
                  border
                  border-[#D8C6A9]
                  bg-[#FBF5E9]/90
                  text-[#526044]
                  transition-all
                  duration-300
                  hover:rotate-90
                  hover:bg-[#EBDDCA]
                  sm:right-4
                  sm:top-4
                "
              >
                <X className="h-4 w-4" />
              </button>

              <div
                className="
                grid
                grid-cols-1
                gap-0
                md:grid-cols-[0.95fr_1.05fr]
                lg:grid-cols-[0.95fr_1.05fr]
              "
              >
                {/* EXPANDED IMAGE */}

                <motion.div
                  initial={
                    reduceMotion
                      ? false
                      : {
                          opacity: 0,
                          scale: 1.025,
                        }
                  }
                  animate={{
                    opacity: 1,
                    scale: 1,
                  }}
                  transition={{
                    duration: reduceMotion ? 0 : 0.9,
                    ease: [0.22, 1, 0.36, 1] as const,
                  }}
                  className="
                    relative
                    m-4
                    mb-0
                    aspect-[1.45/1]
                    overflow-hidden
                    rounded-[14px]
                    bg-[#D9CFBA]
                    sm:m-5
                    sm:mb-0
                    md:my-5
                    md:mr-0
                    md:aspect-auto
                    md:min-h-[260px]
                    lg:my-7
                    lg:ml-7
                    lg:min-h-[310px]
                  "
                >
                  {expandedImage && (
                    <img
                      src={expandedImage}
                      alt={selectedSpace.title}
                      className="
                        absolute
                        inset-0
                        h-full
                        w-full
                        object-cover
                        "
                    />
                  )}

                  <div
                    className="
                    pointer-events-none
                    absolute
                    inset-0
                    bg-gradient-to-t
                    from-[#14251A]/20
                    to-transparent
                  "
                  />
                </motion.div>

                {/* EXPANDED CONTENT */}

                {/* EXPANDED CONTENT */}

                <div
                  className="
                    relative
                    flex
                    flex-col
                    justify-start
                    px-5
                    pb-6
                    pt-5
                    sm:px-7
                    sm:pb-7
                    md:px-7
                    md:pt-5
                    md:pb-9
                    lg:px-9
                    lg:pt-7
                    lg:pb-10
                    xl:px-12
                "
                >
                  {/* EYEBROW */}

                  <motion.span
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 10,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: 0.6,
                    }}
                    className="
                      mb-2
                      font-manrope
                      text-[9px]
                      font-semibold
                      uppercase
                      tracking-[0.27em]
                      text-[#A08343]
                    "
                  >
                    Discover the Experience
                  </motion.span>

                  {/* TITLE */}

                  <motion.div
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 14,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: 0.75,
                      delay: 0.08,
                    }}
                    className="
                      flex
                      flex-wrap
                      items-center
                      gap-3
                    "
                  >
                    <h3
                      className="
                      font-['Cormorant_Garamond']
                      text-[34px]
                      font-semibold                     
                      leading-none
                      tracking-[-0.025em]
                      text-[#193326]
                      sm:text-[39px]
                      lg:text-[42px]
                    "
                    >
                      {selectedSpace.title}
                    </h3>
                  </motion.div>

                  {/* DESCRIPTION */}

                  <motion.p
                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: 14,
                          }
                    }
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      duration: 0.75,
                      delay: 0.16,
                    }}
                    className="
                      mt-4
                      max-w-[520px]
                      font-manrope
                      text-[12px]
                      leading-[1.85]
                      text-[#41483E]
                      sm:text-[13px]
                      lg:text-[14px]
                    "
                  >
                    {selectedSpace.description}
                  </motion.p>

                  {/* FEATURE HIGHLIGHTS */}

                  <div
                    className="
                    mt-6
                    grid
                    grid-cols-2
                    gap-y-5
                    sm:grid-cols-4
                    sm:gap-y-0
                  "
                  >
                    {selectedSpace.features.map((feature, index) => {
                      const Icon = feature.icon;

                      return (
                        <motion.div
                          key={`${selectedSpace.id}-${feature.label}`}
                          initial={
                            reduceMotion
                              ? false
                              : {
                                  opacity: 0,
                                  y: 12,
                                }
                          }
                          animate={{
                            opacity: 1,
                            y: 0,
                          }}
                          transition={{
                            duration: 0.65,
                            delay: reduceMotion ? 0 : 0.25 + index * 0.1,
                          }}
                          className={`
                              flex
                              flex-col
                              items-center
                              gap-2
                              px-2
                              text-center

                              ${
                                index !== 3
                                  ? "sm:border-r sm:border-[#DCCDB5]"
                                  : ""
                              }
                            `}
                        >
                          <Icon
                            className="
                              h-[25px]
                              w-[25px]
                              stroke-[1.35]
                              text-[#A88A32]
                              sm:h-[28px]
                              sm:w-[28px]
                            "
                          />

                          <span
                            className="
                              max-w-[100px]
                              font-manrope
                              text-[10px]
                              font-medium
                              leading-[1.5]
                              text-[#343C32]
                              sm:text-[10px]
                              lg:text-[11px]
                            "
                          >
                            {feature.label}
                          </span>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
