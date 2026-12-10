import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { apiRequest } from "@/api/client";

import slowDaysMoments from "@/images/stay/slow-days-moments.png";
import resortDeck from "@/images/stay/resort-deck.png";
import natureWalks from "@/images/stay/nature-walks.png";
import bonfire from "@/images/stay/bonfire.png";
import leafWhisper from "@/images/button-leaf.png";

type DayGalleryImage = {
  id: number;
  url: string;
  sort_order: number;
};

type DaySectionData = {
  id?: number;
  title: string | null;
  title_two: string | null;
  description: string | null;
  img_gallery: DayGalleryImage[];
};

type Moment = {
  id: number;
  time: string;
  title: string;
  image: string;
};

const fallbackMoments: Moment[] = [
  {
    id: 1,
    time: "06:00 AM",
    title: "Sunrise over lush tea gardens",
    image: slowDaysMoments,
  },
  {
    id: 2,
    time: "08:00 AM",
    title: "Breakfast by the river",
    image: resortDeck,
  },
  {
    id: 3,
    time: "04:00 PM",
    title: "Nature walk & local experiences",
    image: natureWalks,
  },
  {
    id: 4,
    time: "07:00 PM",
    title: "Bonfire & dining under the stars",
    image: bonfire,
  },
];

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

export default function StayAtPaciano() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const timelineRef = useRef<HTMLOListElement | null>(null);

  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);
  const [sectionContent, setSectionContent] = useState<DaySectionData | null>(null);
  const [gallery, setGallery] = useState<DayGalleryImage[]>([]);

  // Always exactly 4 moments. No map or loop.
  const moments: Moment[] = [
    {
      id: 1,
      time: fallbackMoments[0].time,
      title: fallbackMoments[0].title,
      image: gallery[0]?.url || fallbackMoments[0].image,
    },
    {
      id: 2,
      time: fallbackMoments[1].time,
      title: fallbackMoments[1].title,
      image: gallery[1]?.url || fallbackMoments[1].image,
    },
    {
      id: 3,
      time: fallbackMoments[2].time,
      title: fallbackMoments[2].title,
      image: gallery[2]?.url || fallbackMoments[2].image,
    },
    {
      id: 4,
      time: fallbackMoments[3].time,
      title: fallbackMoments[3].title,
      image: gallery[3]?.url || fallbackMoments[3].image,
    },
  ];

  const move = (step: number) => {
    setActive((current) => (current + step + 4) % 4);
  };

  const activeImage = moments[active].image;

  // Load content managed from the admin panel.
  useEffect(() => {
    let isMounted = true;

    const loadDaySection = async () => {
      console.group("🌿 A DAY AT PACIANO API");

      try {
        console.log("1. Starting API request...");
        console.log("2. Endpoint:", "/stay-page/day");

        const response = await apiRequest<{
          data: DaySectionData | null;
        }>("/stay-page/day");

        console.log("3. Complete API response:", response);
        console.log("4. Response data:", response?.data);

        if (!response) {
          console.warn("API returned an empty response.");
          return;
        }

        if (!response.data) {
          console.warn("Response does not contain response.data");
          return;
        }

        console.log("5. Title:", response.data.title);
        console.log("6. Title Two:", response.data.title_two);
        console.log("7. Description:", response.data.description);
        console.log("8. Image Gallery:", response.data.img_gallery);

        if (!isMounted) {
          console.warn("Component already unmounted.");
          return;
        }

        setSectionContent(response.data);

        const images = Array.isArray(response.data.img_gallery)
          ? response.data.img_gallery
              .filter((image) => Boolean(image.url))
              .slice(0, 4)
          : [];

        console.log("9. Valid gallery images:", images);
        console.log("10. Gallery image count:", images.length);

        setGallery(images);

        console.log("✅ API data successfully assigned to state.");

      } catch (error) {
        console.error("❌ API REQUEST FAILED:", error);

        if (error instanceof Error) {
          console.error("Error message:", error.message);
          console.error("Error stack:", error.stack);
        }

        const apiError = error as {
          response?: {
            status?: number;
            data?: unknown;
          };
          config?: {
            url?: string;
            baseURL?: string;
          };
        };

        console.error("HTTP Status:", apiError.response?.status);
        console.error("Backend Error Response:", apiError.response?.data);
        console.error("Request URL:", apiError.config?.url);
        console.error("Base URL:", apiError.config?.baseURL);

      } finally {
        console.groupEnd();
      }
    };

    loadDaySection();

    return () => {
      isMounted = false;
    };
  }, []);

  // Section visibility observer
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Automatic carousel movement
  useEffect(() => {
    const interval = window.setInterval(() => {
      setActive((current) => (current + 1) % 4);
    }, 4500);

    return () => window.clearInterval(interval);
  }, []);

  // Auto-scroll active timeline card on mobile portrait
  useEffect(() => {
    const isMobile = window.matchMedia(
      "(orientation: portrait) and (max-width: 767px)"
    ).matches;

    if (!isMobile) return;

    const container = timelineRef.current;

    if (!container) return;

    const activeItem = container.querySelector<HTMLElement>(
      `[data-moment-index="${active}"]`
    );

    if (!activeItem) return;

    const containerRect = container.getBoundingClientRect();
    const itemRect = activeItem.getBoundingClientRect();

    const left =
      container.scrollLeft +
      itemRect.left -
      containerRect.left -
      (container.clientWidth - itemRect.width) / 2;

    container.scrollTo({
      left: Math.max(0, left),
      behavior: "smooth",
    });
  }, [active]);

  return (
    <section
      ref={sectionRef}
      className="relative isolate overflow-hidden bg-[#eeeee5]"
      aria-labelledby="day-title"
    >
      <div
        className="
          grid
          grid-cols-1
          md:grid-cols-2
          lg:grid-cols-[36%_34%_30%]
          xl:grid-cols-[40%_32%_28%]
          min-h-0
          lg:min-h-[580px]
          xl:min-h-[620px]
          [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!grid-cols-[minmax(0,1.2fr)_minmax(220px,0.8fr)]
        "
      >
        {/* SCENIC IMAGE */}

        <div
          className={`
            relative isolate col-span-1 mx-3 h-[280px] min-h-0
            overflow-hidden rounded-[15px] sm:mx-5 sm:h-[360px]
            sm:rounded-[19px] md:mx-6 md:h-[420px] md:rounded-[19px]
            lg:col-span-1 lg:mx-0 lg:h-full lg:min-h-full lg:rounded-none
            transition-all duration-[1400ms]
            ease-[cubic-bezier(0.16,1,0.3,1)]
            ${
              visible
                ? "translate-y-0 opacity-100"
                : "translate-y-8 opacity-0"
            }
            md:col-span-2
            [@media(orientation:portrait)_and_(min-width:768px)_and_(max-width:950px)]:!col-span-2
            [@media(orientation:portrait)_and_(min-width:768px)_and_(max-width:950px)]:!row-start-1
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!col-span-2
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!row-start-1
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!block
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!h-[180px]
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!mx-3
          `}
        >
          <AnimatePresence initial={false}>
            <motion.img
              key={active}
              src={activeImage}
              alt="Guest enjoying a quiet moment at Paciano"
              loading="lazy"
              initial={{ opacity: 0, scale: 1.025 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                opacity: {
                  duration: 1.4,
                  ease: [0.22, 1, 0.36, 1],
                },
                scale: {
                  duration: 2.2,
                  ease: [0.22, 1, 0.36, 1],
                },
              }}
              className="absolute inset-0 h-full w-full object-cover object-center"
              style={{
                WebkitMaskImage:
                  "linear-gradient(to bottom, transparent 0%, black 18%, black 78%, transparent 100%)",
                maskImage:
                  "linear-gradient(to bottom, transparent 0%, black 18%, black 78%, transparent 100%)",
              }}
            />
          </AnimatePresence>

          <div
            className="
              absolute inset-0 bg-gradient-to-t from-black/20
              via-transparent to-black/5 lg:bg-gradient-to-r
              lg:from-transparent lg:to-[#eeeee5]/10
            "
          />

          <svg
            className="
              pointer-events-none absolute right-[-1px] top-0 z-10
              hidden h-full w-[75px] lg:block xl:w-[105px] 2xl:w-[130px]
            "
            viewBox="0 0 130 600"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M130 0 C20 90 20 180 75 270 C130 360 130 450 0 600 L130 600 Z"
              fill="#eeeee5"
            />
          </svg>

          <div
            className="
              pointer-events-none absolute inset-0 z-[5]
              bg-[linear-gradient(to_bottom,#eeeee5_0%,rgba(238,238,229,0.85)_8%,rgba(238,238,229,0.45)_17%,transparent_28%,transparent_68%,rgba(238,238,229,0.45)_82%,rgba(238,238,229,0.85)_92%,#eeeee5_100%)]
            "
          />
        </div>

        {/* EDITORIAL CONTENT */}

        <div
          className="
            flex min-w-0 flex-col justify-center px-6 py-12
            sm:px-10 sm:py-14 md:px-8 md:py-14 lg:px-7 lg:py-12
            xl:px-12 2xl:px-16
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!col-start-1
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!row-start-2
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!py-4
          "
        >
          <div
            style={{ transitionDelay: visible ? "250ms" : "0ms" }}
            className={`
              transition-all duration-[1000ms]
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-5 opacity-0"
              }
            `}
          >
            <div className="mb-0 flex items-center gap-2.5">
              <svg
                viewBox="0 0 32 32"
                className="h-[20px] w-[20px] text-[#71863D]"
                fill="none"
                aria-hidden="true"
              >
                <path d="M16 27C16 19 18 12 23 5" stroke="currentColor" strokeWidth="1" />
                <path d="M17 19C10 17 7 12 8 7C14 8 18 13 18 18" fill="currentColor" opacity=".8" />
                <path d="M19 14C20 8 25 5 29 7C27 12 24 15 19 16" fill="currentColor" opacity=".5" />
              </svg>

              <span className="font-manrope text-[10px] font-semibold uppercase tracking-[0.31em] text-[#68753F] sm:text-[11px]">
                A DAY AT PACIANO
              </span>
            </div>
          </div>

          <h2
            id="day-title"
            className={`
              font-display section-title mt-2 font-cormorant
              text-[45px] leading-[0.91] tracking-[-0.035em] text-[#17251B]
              sm:text-[65px] lg:text-[72px] xl:text-[67px] sm:mt-3
              2xl:text-[68px]
              transition-all duration-[1200ms]
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-7 opacity-0"
              }
            `}
            style={{ transitionDelay: visible ? "450ms" : "0ms" }}
          >
            {sectionContent?.title || "Slow Days"}
            <br />
            <em className="text-[#607a58] font-medium italic leading-[0.98]">
              {sectionContent?.title_two || "Meaningful Moments."}
            </em>
          </h2>

          <p
            className={`
              mt-5 max-w-[390px] text-[13px] leading-[1.85] text-[#62685e]
              sm:mt-6 sm:text-sm lg:mt-5 lg:text-[12px] xl:text-sm
              font-manrope transition-all duration-[1100ms]
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-5 opacity-0"
              }
            `}
            style={{ transitionDelay: visible ? "750ms" : "0ms" }}
          >
            {sectionContent?.description ||
              "From peaceful mornings by the river to warm nights under the stars — every moment at Paciano is designed to help you slow down and feel more."}
          </p>

          {/* Carousel controls */}

          <div
            style={{ transitionDelay: visible ? "950ms" : "0ms" }}
            className={`
              mt-7 flex items-center gap-3 sm:mt-8
              transition-all duration-1000
              ease-[cubic-bezier(0.16,1,0.3,1)]
              ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-5 opacity-0"
              }
            `}
          >
            <CircleArrow
              direction="left"
              onClick={() => move(-1)}
              label="Previous moment"
              className="bg-[#f8f5ee]"
            />

            <CircleArrow
              onClick={() => move(1)}
              label="Next moment"
              className="bg-[#f8f5ee]"
            />
          </div>

          {/* Explore stays button */}

          <div
            className={`
              mt-[35px] will-change-transform
              [@media(min-width:1200px)_and_(max-width:1599px)]:mt-[24px]
              ${
                visible
                  ? "translate-y-0 opacity-100"
                  : "translate-y-5 opacity-0"
              }
            `}
            style={{ transitionDelay: visible ? "1150ms" : "0ms" }}
          >
            <a
              href="#stay"
              className="
                group relative inline-flex h-[52px] min-w-[235px]
                items-center justify-between overflow-visible rounded-full
                border border-[#B8B98B]/75
                bg-gradient-to-b from-[#5A6440] via-[#4D5736] to-[#414A2F]
                px-[10px] pl-[64px] pr-[9px] text-[#F4EFE4]
                shadow-[0_8px_24px_rgba(39,46,26,0.22),inset_0_1px_0_rgba(255,255,255,0.16)]
                transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)]
                hover:-translate-y-[3px] hover:scale-[1.015]
                hover:border-[#D0C89B]
                hover:shadow-[0_16px_36px_rgba(39,46,26,0.30),inset_0_1px_0_rgba(255,255,255,0.20)]
              "
            >
              <span className="pointer-events-none absolute inset-[1px] rounded-full bg-gradient-to-b from-[#D8D3A8]/[0.10] via-transparent to-[#1F2818]/[0.16] opacity-100" />

              <span className="pointer-events-none absolute left-[24%] top-[3px] h-[46px] w-[42%] rotate-[7deg] rounded-full bg-gradient-to-r from-transparent via-[#F8F2DD]/[0.10] to-transparent blur-[5px] opacity-80 transition-all duration-[1200ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:left-[48%] group-hover:opacity-100" />

              <span className="pointer-events-none absolute inset-x-[18%] bottom-[3px] h-px bg-gradient-to-r from-transparent via-[#D7CF9B]/70 to-transparent opacity-70 transition-opacity duration-700 group-hover:opacity-100" />

              <span className="pointer-events-none absolute left-[-8px] bottom-[-10px] z-20 h-[78px] w-[82px] origin-bottom-left transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-[3px] group-hover:translate-y-[-2px] group-hover:rotate-[-4deg] group-hover:scale-[1.05]">
                <img
                  src={leafWhisper}
                  alt=""
                  aria-hidden="true"
                  className="h-full w-auto max-w-none object-contain brightness-[0.92] contrast-[1.08] saturate-[0.92] drop-shadow-[0_5px_8px_rgba(22,28,16,0.18)] transition-all duration-[900ms] ease-[cubic-bezier(.22,1,.36,1)] group-hover:brightness-[1.03] group-hover:contrast-[1.04]"
                />
              </span>

              <span className="pointer-events-none absolute left-[11px] bottom-[7px] z-[5] h-[46px] w-[46px] rounded-full bg-[#D8CF9C]/[0.10] blur-[15px] transition-all duration-1000 group-hover:bg-[#E2D9A8]/[0.18]" />

              <span className="relative z-30 mr-auto whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.30em] text-[#F4EFE4] drop-shadow-[0_1px_2px_rgba(31,37,23,0.20)] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-[3px] group-hover:tracking-[0.36em]">
                Explore Our Stays
              </span>

              <span className="relative z-30 mx-[13px] h-[22px] w-px bg-[#F4EFE4]/35 transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:h-[27px] group-hover:bg-[#E5DDBA]/65" />

              <span className="relative z-30 flex h-[32px] w-[32px] shrink-0 items-center justify-center rounded-full border border-[#E4DEC1]/55 bg-gradient-to-b from-[#F0E9D3]/[0.12] to-[#B7AF88]/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.16)] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-[4px] group-hover:scale-[1.08] group-hover:border-[#F0E9D3]/85 group-hover:bg-[#F4EFE4]/[0.14]">
                <span className="text-[15px] leading-none text-[#F4EFE4] transition-all duration-700 ease-[cubic-bezier(.22,1,.36,1)] group-hover:translate-x-[2px]">
                  →
                </span>
              </span>
            </a>
          </div>
        </div>

        {/* EXPERIENCE TIMELINE */}

        <div
          className="
            flex min-w-0 flex-col justify-center px-5 pb-12
            md:px-7 md:pb-14 lg:px-5 lg:py-12 xl:pl-9 xl:pr-6
            2xl:pl-10
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!col-start-2
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!row-start-2
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!self-center
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!px-2
            [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!py-4
          "
        >
          <ol
            ref={timelineRef}
            className="
              relative flex gap-3 overflow-x-auto pb-3
              [scrollbar-width:none] [&::-webkit-scrollbar]:hidden
              md:flex-col md:gap-3 md:overflow-visible
              md:border-l md:border-[#b5bba7] md:pl-5
              lg:pl-4 xl:pl-7
              [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!flex-col
              [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!overflow-visible
              [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!gap-2
            "
          >
            {/* Fixed moment 1 */}
            <li
              data-moment-index={0}
              className={`
                day-moment-card relative w-full max-w-[320px] flex-none
                md:w-auto md:max-w-none md:flex-1 md:min-w-0 md:mx-0
                md:py-1 lg:py-1.5 xl:py-2
                transition-all duration-[1000ms]
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${active === 0 ? "is-active" : ""}
                ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                [@media(orientation:portrait)_and_(max-width:767px)]:!w-[min(360px,calc(100vw-40px))]
                [@media(orientation:portrait)_and_(max-width:767px)]:!max-w-[360px]
              `}
              style={{ transitionDelay: visible ? "1250ms" : "0ms" }}
            >
              <span className={`absolute left-7 top-1/2 z-10 hidden h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-[#eeeee5] transition-colors duration-500 md:block md:-left-[26px] lg:-left-[25px] xl:-left-[34px] ${active === 0 ? "bg-[#b89b5e] scale-110" : "bg-[#60775a]"}`} />
              <button type="button" onClick={() => setActive(0)} aria-current={active === 0 ? "step" : undefined} className={`group flex h-full w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-500 md:gap-3 md:p-2 lg:gap-2 xl:gap-4 [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!mx-auto [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!max-w-[320px] ${active === 0 ? "bg-white/65 shadow-[0_5px_20px_rgba(50,60,40,0.04)]" : "bg-white/25 hover:bg-white/55"}`}>
                <img src={moments[0].image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-16 sm:w-16 lg:h-12 lg:w-12 xl:h-14 xl:w-14 2xl:h-16 2xl:w-16" />
                <span className="min-w-0">
                  <span className="block font-manrope text-[10px] font-bold tracking-[0.14em] text-[#3c4f3c] sm:text-[11px]">{moments[0].time}</span>
                  <span className="mt-1 block max-w-[175px] font-manrope text-[11px] leading-[1.5] text-[#596055] sm:text-[12px] lg:text-[10px] xl:text-[12px]">{moments[0].title}</span>
                </span>
              </button>
            </li>

            {/* Fixed moment 2 */}
            <li
              data-moment-index={1}
              className={`
                day-moment-card relative w-full max-w-[320px] flex-none
                md:w-auto md:max-w-none md:flex-1 md:min-w-0 md:mx-0
                md:py-1 lg:py-1.5 xl:py-2
                transition-all duration-[1000ms]
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${active === 1 ? "is-active" : ""}
                ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                [@media(orientation:portrait)_and_(max-width:767px)]:!w-[min(360px,calc(100vw-40px))]
                [@media(orientation:portrait)_and_(max-width:767px)]:!max-w-[360px]
              `}
              style={{ transitionDelay: visible ? "1430ms" : "0ms" }}
            >
              <span className={`absolute left-7 top-1/2 z-10 hidden h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-[#eeeee5] transition-colors duration-500 md:block md:-left-[26px] lg:-left-[25px] xl:-left-[34px] ${active === 1 ? "bg-[#b89b5e] scale-110" : "bg-[#60775a]"}`} />
              <button type="button" onClick={() => setActive(1)} aria-current={active === 1 ? "step" : undefined} className={`group flex h-full w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-500 md:gap-3 md:p-2 lg:gap-2 xl:gap-4 [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!mx-auto [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!max-w-[320px] ${active === 1 ? "bg-white/65 shadow-[0_5px_20px_rgba(50,60,40,0.04)]" : "bg-white/25 hover:bg-white/55"}`}>
                <img src={moments[1].image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-16 sm:w-16 lg:h-12 lg:w-12 xl:h-14 xl:w-14 2xl:h-16 2xl:w-16" />
                <span className="min-w-0">
                  <span className="block font-manrope text-[10px] font-bold tracking-[0.14em] text-[#3c4f3c] sm:text-[11px]">{moments[1].time}</span>
                  <span className="mt-1 block max-w-[175px] font-manrope text-[11px] leading-[1.5] text-[#596055] sm:text-[12px] lg:text-[10px] xl:text-[12px]">{moments[1].title}</span>
                </span>
              </button>
            </li>

            {/* Fixed moment 3 */}
            <li
              data-moment-index={2}
              className={`
                day-moment-card relative w-full max-w-[320px] flex-none
                md:w-auto md:max-w-none md:flex-1 md:min-w-0 md:mx-0
                md:py-1 lg:py-1.5 xl:py-2
                transition-all duration-[1000ms]
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${active === 2 ? "is-active" : ""}
                ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                [@media(orientation:portrait)_and_(max-width:767px)]:!w-[min(360px,calc(100vw-40px))]
                [@media(orientation:portrait)_and_(max-width:767px)]:!max-w-[360px]
              `}
              style={{ transitionDelay: visible ? "1610ms" : "0ms" }}
            >
              <span className={`absolute left-7 top-1/2 z-10 hidden h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-[#eeeee5] transition-colors duration-500 md:block md:-left-[26px] lg:-left-[25px] xl:-left-[34px] ${active === 2 ? "bg-[#b89b5e] scale-110" : "bg-[#60775a]"}`} />
              <button type="button" onClick={() => setActive(2)} aria-current={active === 2 ? "step" : undefined} className={`group flex h-full w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-500 md:gap-3 md:p-2 lg:gap-2 xl:gap-4 [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!mx-auto [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!max-w-[320px] ${active === 2 ? "bg-white/65 shadow-[0_5px_20px_rgba(50,60,40,0.04)]" : "bg-white/25 hover:bg-white/55"}`}>
                <img src={moments[2].image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-16 sm:w-16 lg:h-12 lg:w-12 xl:h-14 xl:w-14 2xl:h-16 2xl:w-16" />
                <span className="min-w-0">
                  <span className="block font-manrope text-[10px] font-bold tracking-[0.14em] text-[#3c4f3c] sm:text-[11px]">{moments[2].time}</span>
                  <span className="mt-1 block max-w-[175px] font-manrope text-[11px] leading-[1.5] text-[#596055] sm:text-[12px] lg:text-[10px] xl:text-[12px]">{moments[2].title}</span>
                </span>
              </button>
            </li>

            {/* Fixed moment 4 */}
            <li
              data-moment-index={3}
              className={`
                day-moment-card relative w-full max-w-[320px] flex-none
                md:w-auto md:max-w-none md:flex-1 md:min-w-0 md:mx-0
                md:py-1 lg:py-1.5 xl:py-2
                transition-all duration-[1000ms]
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${active === 3 ? "is-active" : ""}
                ${visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"}
                [@media(orientation:portrait)_and_(max-width:767px)]:!w-[min(360px,calc(100vw-40px))]
                [@media(orientation:portrait)_and_(max-width:767px)]:!max-w-[360px]
              `}
              style={{ transitionDelay: visible ? "1790ms" : "0ms" }}
            >
              <span className={`absolute left-7 top-1/2 z-10 hidden h-[11px] w-[11px] -translate-y-1/2 rounded-full border-2 border-[#eeeee5] transition-colors duration-500 md:block md:-left-[26px] lg:-left-[25px] xl:-left-[34px] ${active === 3 ? "bg-[#b89b5e] scale-110" : "bg-[#60775a]"}`} />
              <button type="button" onClick={() => setActive(3)} aria-current={active === 3 ? "step" : undefined} className={`group flex h-full w-full items-center gap-3 rounded-2xl p-3 text-left transition-all duration-500 md:gap-3 md:p-2 lg:gap-2 xl:gap-4 [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!mx-auto [@media(orientation:landscape)_and_(max-height:500px)_and_(max-width:950px)]:!max-w-[320px] ${active === 3 ? "bg-white/65 shadow-[0_5px_20px_rgba(50,60,40,0.04)]" : "bg-white/25 hover:bg-white/55"}`}>
                <img src={moments[3].image} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-16 sm:w-16 lg:h-12 lg:w-12 xl:h-14 xl:w-14 2xl:h-16 2xl:w-16" />
                <span className="min-w-0">
                  <span className="block font-manrope text-[10px] font-bold tracking-[0.14em] text-[#3c4f3c] sm:text-[11px]">{moments[3].time}</span>
                  <span className="mt-1 block max-w-[175px] font-manrope text-[11px] leading-[1.5] text-[#596055] sm:text-[12px] lg:text-[10px] xl:text-[12px]">{moments[3].title}</span>
                </span>
              </button>
            </li>
          </ol>
        </div>
      </div>

      <style>
        {`
          @media (prefers-reduced-motion: reduce) {
            .day-at-paciano-reveal,
            .day-at-paciano-reveal * {
              transition-duration: 0.01ms !important;
              animation-duration: 0.01ms !important;
            }
          }
        `}
      </style>
    </section>
  );
}
