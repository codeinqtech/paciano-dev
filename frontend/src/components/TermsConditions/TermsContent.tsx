import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import TermsClosingEmblem from "@/images/termsconditions/terms-closing-emblem.png";

import {
  BedDouble,
  Clock3,
  LogOut,
  UsersRound,
  IdCard,
  CarFront,
  Cigarette,
  WalletCards,
  UtensilsCrossed,
  UserRoundCheck,
  PawPrint,
  Waves,
  ShieldCheck,
  Trees,
  Scale,
  CalendarDays,
  FileText,
  Lock,
  CreditCard,
  Calendar,
  AlertCircle,
  Info,
  HelpCircle,
} from "lucide-react";

const GOLD = "#D9AD55";
const FOREST = "#183522";
const PARCHMENT = "#F8F3E9";

type TermsSection = {
  id: number;
  icon: string | null;
  label: string;
  content: string | null;
  is_active: boolean | number | string;
  sort_order?: number;
};

type TermsItem = {
  number: string;
  title: string;
  description: string;
  Icon: React.ElementType;
};

<<<<<<< HEAD
const policies: TermsItem[] = [
  {
    number: "01",
    title: "Check-in/Check-Out timing",
    description: "Check-in Time: 1:00 PM\nCheck-out Time: 11:00 AM",
    Icon: BedDouble,
  },
  {
    number: "02",
    title: "Early Check-in Policy",
    description:
      "Early check-in is subject to room availability and will incur a charge of Rs. 750.00/- per hour, applicable for a maximum of 4 hours. In the event that you arrive earlier than the permissible early check-in period, a full day's room tariff will be applicable.",
    Icon: Clock3,
  },
  {
    number: "03",
    title: "Late Checkout Policy",
    description:
      "Late checkouts between 12 noon and before 4 pm will be charged Rs. 750.00/- per hour. After 4pm, guests will be charged one night’s room rate.",
    Icon: LogOut,
  },
  {
    number: "04",
    title: "Family Plan Policy",
    description:
      "One Children age 6 and under, sleep free in existing room bedding. Rollaway is charged INR 1000+ taxes per person per night. The maximum number of extra beds/children's cots permitted in a room is One . Children age 6 and under enjoy complimentary buffet breakfast at PIQUANT outlet. .",
    Icon: UsersRound,
  },
  {
    number: "05",
    title: "ID Requirement",
    description:
      "For security purposes, valid Indian Government approved photo identification with address is required at check-in for all guests occupying the room. Acceptable forms include a driver’s license, passport, Aadhar card, and/or Voter ID. A copy for record will be made of the document at check-in. Foreigners are mandated to provide valid VISA upon arrival before Check-in.",
    Icon: IdCard,
  },
  {
    number: "06",
    title: "Parking Policy",
    description:
      "Parking is at the owners' risk. Overnight parking is available only for in-house guests free of cost after stipulated security checks. The hotel is not liable in the case of theft of or damage to any parked vehicle(s).",
    Icon: CarFront,
  },
  {
    number: "07",
    title: "Smoking Policy",
    description:
      "Smoking in Guest room, Public area will attract a penalty of 5,000.00/- INR per occurrence + applicable GST. ",
    Icon: Cigarette,
  },
  {
    number: "08",
    title: "Payment Policy",
    description:
      "At the time of Check in, Hotel will collect Room and taxes with approved credit card provided at check in or alternative mode of payment provided for the entire stay reserved. Physical presence of the credit card holder is mandatory to utilize the credit card at any point of sale at the hotel. Hotel does not accept cheque payments. By providing the credit card details at the time of reservation, you authorize the hotel to charge the card in case of no show or late cancellation. PAN card is mandatory for any individual making a cash payment of more than Rs. 50,000.00/-.All reservations are to be guaranteed with credit card or advance payment or through deposit. The hotel is authorized to charge no show retentions or charges per reservation in case of non-arrival of guest. Reservation can be cancelled without any charge 72 Hours in advance of check-in date unless specified differently in standard reservation confirmation voucher issued by the hotel. Certain reservations are non-refundable and non-cancellable .In all such case, entire amount including taxes will be charged.",
    Icon: WalletCards,
  },
  {
    number: "09",
    title: "Outside Food and Beverage Policy",
    description:
      "Hotel does not allow outside food and beverages to be brought in the hotel, Outside food and beverage, consumption by resident guests is considered on their risk and hotel will not be liable for any damage / inconvenience.",
    Icon: UtensilsCrossed,
  },
  {
    number: "10",
    title: "Visitor Policy",
    description:
      "Hotel does not allow outside visitors, who are not registered with the hotel as occupants inside the guest room corridor or guest rooms. Guests meetings and entertainments are permitted in public area or restaurants only. Photo ID proof and extra occupancy charges are mandatory for registering additional guests.",
    Icon: UserRoundCheck,
  },
  {
    number: "11",
    title: "Pet Policy",
    description:
      "We are happy to welcome your traveling pet companions only with prior intimation. Pets are allowed to stay with pet owners only in room but pets are not allowed in the bed, sofa or chairs. If any fur is found on the bed, Sofa or chairs, washing charges of INR 2000.00+ applicable taxes will levied on the room rent.",
    Icon: PawPrint,
  },
  {
    number: "12",
    title: "Swimming Pool and Hotel Facility Use Policy",
    description:
      "Use of recreational facilities, such as the pool, is governed by minimum age requirements. As a general guideline, these services can only be used or requested by guests 15 years of age and above. Guests 15 years of age and under must be accompanied by an adult guardian. Hotel is not liable to provide safety and security of any individual and it is considered that user is medically/physically fit and is trained before utilizing any hotel facility. For hygiene of fellow users, all the guests have to wear proper swimming costumes when using the pool. If you do not have a suitable swimming costume, please feel free to contact our designated pool attendant, who will be happy to assist you in purchasing approved swimwear from the hotel.",
    Icon: Waves,
  },
  {
    number: "13",
    title: "Security Policy",
    description:
      "The hotel reserves the right of admission. For security reasons, all rooms will be checked once every 24 hours for occupation and usage. Duplicate keys to the guest room will not be issued without the presence of the registered guest(s), and only after the presentation of valid photo identification. Hotel does strict CCTV camera monitoring and CCTV access is prohibited for guest viewing for any reasons. In the unfortunate event that the client’s guests or their guest’s behaviour become unacceptable and causes embarrassment or discomfort to others (guests or hotel staff) management of the hotel reserves the right to have the individual or individuals removed from the hotels premises.",
    Icon: ShieldCheck,
  },
  {
    number: "14",
    title: "Natural Landscaping Disclaimer",
    description:
      "Hotel is located in dense green landscaped land. The hotel has vast open area. Due to its natural landscape the hotel residents / guests / employees may face concerns with flora and fauna from time to time. Guest are requested to be aware of such aspects and take necessary precautions.",
    Icon: Trees,
  },
  {
    number: "15",
    title: "Dispute Resolution and Jurisdiction",
    description:
      "If any dispute or differences of opinion arise between the client / guests in relation to or in connection with Paciano, they will undertake negotiation in good faith with a view to resolve the matter. The parties here too shall endeavour to settle all disputes and differences relating to and/ or arising amicably. In the event that the parties failing to resolve any dispute amicably, the same shall be referred to arbitration in accordance with the arbitration and re-conciliation act with all modification and re-enactment thereto as is prevalent in India. and if no amicable resolution or settlement is reached within a period of Ninty (90) days, such disputes and/or differences shall be subject to the exclusive jurisdiction of the courts of High Court at Jalpaiguri only. ",
    Icon: Scale,
  },
];
=======
const iconMap: Record<string, React.ElementType> = {
  "bed-double": BedDouble,
  "clock-3": Clock3,
  "log-out": LogOut,
  "users-round": UsersRound,
  "id-card": IdCard,
  "car-front": CarFront,
  cigarette: Cigarette,
  "wallet-cards": WalletCards,
  "utensils-crossed": UtensilsCrossed,
  "user-round-check": UserRoundCheck,
  "paw-print": PawPrint,
  waves: Waves,
  "shield-check": ShieldCheck,
  trees: Trees,
  scale: Scale,
  "calendar-days": CalendarDays,
  "file-text": FileText,
  lock: Lock,
  "credit-card": CreditCard,
  calendar: Calendar,
  "alert-circle": AlertCircle,
  info: Info,
  "help-circle": HelpCircle,
};
>>>>>>> mou-dev

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.16,
      delayChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 28,
    filter: "blur(5px)",
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: {
      duration: 0.85,
      ease: [0.16, 1, 0.3, 1] as const,
    },
  },
};

function TermsIcon({
  Icon,
  index,
  reduceMotion,
}: {
  Icon: React.ElementType;
  index: number;
  reduceMotion: boolean;
}) {
  return (
    <motion.div
      whileHover={
        reduceMotion
          ? {}
          : {
              y: -5,
              rotate: -3,
              scale: 1.06,
            }
      }
      transition={{
        duration: 0.45,
        ease: [0.16, 1, 0.3, 1],
      }}
      className="
        group relative
        flex h-[52px] w-[52px]
        shrink-0 items-center justify-center
        sm:h-[60px] sm:w-[60px]
        md:h-[68px] md:w-[68px]
      "
    >
      <div
        className="
          absolute inset-[5px]
          rotate-45
          rounded-[11px]
          border border-[#E9D7AE]/80
          bg-gradient-to-br
          from-[#FFF9EA]
          via-[#F8E9CD]
          to-[#EFD7AC]
          shadow-[0_5px_12px_rgba(118,83,32,0.14)]
          transition-all duration-500
          group-hover:shadow-[0_8px_20px_rgba(174,125,43,0.23)]
        "
      />

      <motion.div
        animate={
          reduceMotion
            ? {}
            : {
                y: [0, -2, 0],
              }
        }
        transition={{
          duration: 3.5 + index * 0.25,
          repeat: Infinity,
          ease: "easeInOut",
          delay: index * 0.15,
        }}
        className="relative z-10"
      >
        <Icon
          strokeWidth={1.65}
          className="
            h-[20px] w-[20px]
            text-[#435A28]
            sm:h-[23px] sm:w-[23px]
            md:h-[25px] md:w-[25px]
          "
        />
      </motion.div>
    </motion.div>
  );
}

function PolicyRow({
  item,
  index,
  reduceMotion,
}: {
  item: TermsItem;
  index: number;
  reduceMotion: boolean;
}) {
  const Icon = item.Icon;

  return (
    <motion.article
      variants={itemVariants}
      className="
        group relative
        grid grid-cols-[55px_minmax(0,1fr)]
        items-start gap-x-3
        py-3
        sm:grid-cols-[68px_minmax(0,1fr)]
        sm:gap-x-5
        sm:py-4
        md:grid-cols-[78px_minmax(0,1fr)]
        md:gap-x-6
        md:py-[17px]
      "
    >
      <div
        className="
          absolute left-[25px] top-1/2
          z-20
          h-[8px] w-[8px]
          -translate-x-1/2 -translate-y-1/2
          rotate-45
          border-[1.5px] border-[#C58B26]
          bg-[#FFF9EB]
          shadow-[0_0_5px_rgba(201,151,58,.25)]
          sm:left-[33px]
          md:left-[38px]
        "
      />

      <div className="relative z-10 flex justify-center">
        <TermsIcon Icon={Icon} index={index} reduceMotion={reduceMotion} />
      </div>

      <div
        className="
          min-w-0
          border-b border-[#C8AE7C]/25
          pb-3
          sm:pb-4
          md:pb-[17px]
        "
      >
        <div className="mb-1 flex flex-wrap items-baseline gap-x-3">
          <h3
            className="
              font-['Cormorant_Garamond']
              text-[19px] leading-tight
              font-semibold italic
              text-[#183522]
              sm:text-[22px]
              md:text-[25px]
            "
          >
            {item.title}
          </h3>
        </div>

        <p
          className="
            w-full max-w-none
            whitespace-pre-line
            font-manrope
            text-[13px]
            leading-[1.8]
            text-[#50584F]
            sm:text-[12px]
            md:text-[13px]
            md:leading-[1.8]
          "
        >
          {item.description}
        </p>
      </div>
    </motion.article>
  );
}

function TermsUpdateCard({ lastUpdated }: { lastUpdated: string }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={itemVariants}
      className="
        relative isolate overflow-hidden
        mt-8 sm:mt-10 md:mt-12
        mb-7 sm:mb-9
        rounded-[20px]
        sm:rounded-[26px]
        border border-[#DCCFAE]/70
        bg-gradient-to-br
        from-[#F3F0DF]
        via-[#F8F4E8]
        to-[#EDEBD8]
        shadow-[0_12px_35px_rgba(71,72,43,0.07)]
      "
    >
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          right-0 top-0
          h-full w-[45%]
          opacity-40
        "
        style={{
          background:
            "radial-gradient(ellipse at 100% 50%, rgba(181,164,119,.20), transparent 70%)",
        }}
      />

      <div
        className="
          relative z-10
          grid grid-cols-1
          sm:grid-cols-[34%_1fr]
          items-center
          min-h-[150px]
          sm:min-h-[155px]
          md:min-h-[170px]
        "
      >
        <div
          className="
            relative flex items-center justify-center
            min-h-[125px]
            sm:min-h-[155px]
            md:min-h-[170px]
            overflow-hidden
          "
        >
          <div
            className="
              absolute
              h-[115px] w-[115px]
              sm:h-[145px] sm:w-[145px]
              rounded-full
              bg-[#D9C58B]/25
              blur-2xl
            "
          />

          <motion.img
            src={TermsClosingEmblem}
            alt="Golden Terms and Conditions document emblem"
            className="
              relative z-10
              w-[190px]
              h-[125px]
              sm:w-[225px]
              sm:h-[145px]
              md:w-[250px]
              md:h-[160px]
              object-contain
              drop-shadow-[0_8px_12px_rgba(48,65,31,0.12)]
            "
            initial={reduceMotion ? false : { opacity: 0, x: -18, scale: 0.94 }}
            whileInView={{
              opacity: 1,
              x: 0,
              scale: 1,
            }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{
              duration: 1.4,
              ease: [0.16, 1, 0.3, 1],
            }}
          />
        </div>

        <div
          className="
            hidden sm:block
            absolute
            left-[34%]
            top-[22%]
            bottom-[22%]
            w-px
            bg-gradient-to-b
            from-transparent
            via-[#B7A16A]
            to-transparent
          "
        />

        <div
          className="
            relative
            px-5
            pt-1 pb-6
            sm:py-7
            md:px-9
            lg:px-11
          "
        >
          <div className="mb-3 flex items-center gap-3">
            <span
              className="
                font-['Cormorant_Garamond']
                text-[9px] sm:text-[10px]
                uppercase
                tracking-[.24em]
                text-[#988653]
              "
            >
              Terms & Conditions
            </span>

            <span className="h-px w-7 bg-[#B7A16A]/60" />
          </div>

          <p
            className="
              font-['Cormorant_Garamond']
              text-[19px]
              sm:text-[21px]
              md:text-[23px]
              leading-tight
              text-[#253C28]
            "
          >
            <span className="font-semibold">Last Updated</span>
            <span className="mx-2 text-[#B5A477]">|</span>
            <span className="font-medium">{lastUpdated}</span>
          </p>

          <p
            className="
              mt-3
              max-w-[560px]
              font-manrope
              text-[11px]
              sm:text-[12px]
              md:text-[13px]
              leading-[1.8]
              text-[#56564B]
            "
          >
            For any questions or clarification regarding our bookings, payments,
            cancellations, or terms of stay, our team will be happy to assist
            you.
          </p>

          <a
            href="mailto:info@paciano.in"
            className="
              group mt-2 inline-flex
              items-center gap-2
              font-['Parkinsans']
              text-[12px]
              sm:text-[13px]
              font-semibold
              tracking-[.015em]
              text-[#29472D]
              transition-colors duration-300
              hover:text-[#8C7847]
            "
          >
            info@paciano.in
            <span
              className="
                h-px w-0
                bg-[#A68D54]
                transition-all duration-300
                group-hover:w-6
              "
            />
          </a>
        </div>
      </div>

      <div
        className="
          absolute bottom-0 left-[8%] right-[8%]
          h-px
          bg-gradient-to-r
          from-transparent
          via-[#BDA36C]/45
          to-transparent
        "
      />
    </motion.div>
  );
}

type TermsContentProps = {
  landscapeSrc?: string;
  lastUpdated?: string;
  content?: string | null;
  sections?: TermsSection[];
};

export default function TermsContent({
  landscapeSrc,
  lastUpdated = "19 November 2026",
  content,
  sections = [],
}: TermsContentProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = Boolean(useReducedMotion());

  const isInView = useInView(sectionRef, {
    once: true,
    amount: 0.08,
  });

  const activeSections = sections
    .filter(
      (section) =>
        section.is_active === true ||
        section.is_active === 1 ||
        section.is_active === "1"
    )
    .sort(
      (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0)
    );

  return (
    <section
      ref={sectionRef}
      className="
        relative isolate
        w-full overflow-hidden
        bg-[#F8F3E9]
        pt-5
        sm:pt-7
        md:pt-9
        lg:pt-10
      "
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.23]"
        style={{
          backgroundImage:
            "radial-gradient(#C9B98E 0.65px, transparent 0.65px)",
          backgroundSize: "13px 13px",
        }}
      />

      <div
        className="
          pointer-events-none absolute
          left-1/2 top-[12%]
          -z-10 h-[450px] w-[90%]
          -translate-x-1/2
          rounded-full
          bg-[#FFFDF5]/70
          blur-[90px]
        "
      />

      <div
        className="
          relative mx-auto
          w-full max-w-[1320px]
          px-5
          sm:px-8
          md:px-10
          lg:px-12
          xl:px-14
        "
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{
            duration: 1,
            ease: [0.16, 1, 0.3, 1],
          }}
          className="
            mx-auto mb-6
            max-w-[760px]
            text-center
            sm:mb-8
            md:mb-10
          "
        >
          <p
            className="
              mx-auto
              mb-0 md:mb-10
              max-w-[760px]
              px-2
              text-center
              whitespace-pre-line
              font-['Cormorant_Garamond']
              text-[16px]
              sm:text-[17px]
              md:text-[19px]
              font-medium italic
              leading-[1.45]
              tracking-[0.005em]
              text-[#171B16]
            "
          >
            {content?.trim() ||
              "By using our website, services, or making a booking at Paciano, you agree to the following terms and conditions."}
          </p>

          <div className="mt-4 flex items-center justify-center gap-3 sm:mt-5">
            <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#D9AD55]" />

            <motion.span
              animate={reduceMotion ? {} : { rotate: [45, 225, 405] }}
              transition={{
                duration: 9,
                repeat: Infinity,
                ease: "linear",
              }}
              className="
                h-[8px] w-[8px]
                rotate-45
                border border-[#C58B26]
              "
            />

            <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#D9AD55]" />
          </div>
        </motion.div>

<<<<<<< HEAD
        {/* POLICY TIMELINE */}
        <div className="relative mx-auto w-full max-w-[1180px]">
          {/* VERTICAL GOLDEN LINE */}
=======
        <div className="relative mx-auto w-full max-w-[1180px]">
>>>>>>> mou-dev
          <motion.div
            initial={reduceMotion ? false : { scaleY: 0, opacity: 0 }}
            animate={isInView ? { scaleY: 1, opacity: 1 } : {}}
            transition={{
              duration: 2,
              ease: [0.16, 1, 0.3, 1],
              delay: 0.2,
            }}
            className="
              pointer-events-none absolute
              left-[25px] top-0 bottom-0
              w-px origin-top
              bg-gradient-to-b
              from-[#D9AD55]/35
              via-[#C58B26]/80
              to-[#D9AD55]/35
              sm:left-[33px]
              md:left-[38px]
            "
          />

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? "visible" : "hidden"}
          >
<<<<<<< HEAD
            {policies.map((item, index) => (
              <PolicyRow
                key={`${item.title}-${index}`}
                item={item}
                index={index}
                reduceMotion={reduceMotion}
              />
            ))}
=======
            {activeSections.map((section, index) => {
              const item: TermsItem = {
                number: String(index + 1).padStart(2, "0"),
                title: section.label,
                description: section.content ?? "",
                Icon: iconMap[section.icon ?? ""] ?? ShieldCheck,
              };

              return (
                <PolicyRow
                  key={section.id}
                  item={item}
                  index={index}
                  reduceMotion={reduceMotion}
                />
              );
            })}
>>>>>>> mou-dev
          </motion.div>
        </div>

        <TermsUpdateCard lastUpdated={lastUpdated} />
      </div>

      {landscapeSrc && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.5 }}
          className="
            relative isolate
            h-[145px] w-full
            overflow-hidden
            bg-[#102619]
            sm:h-[175px]
            md:h-[205px]
            lg:h-[230px]
          "
        >
          <motion.img
            src={landscapeSrc}
            alt=""
            aria-hidden="true"
            initial={reduceMotion ? false : { scale: 1.04 }}
            animate={{ scale: 1 }}
            transition={{ duration: 2, ease: "easeOut" }}
            className="
              absolute
              -bottom-[5%]
              left-0
              h-[175%]
              w-full
              max-w-none
              object-cover
              object-center
              sm:h-[165%]
              md:h-[150%]
            "
            style={{
              objectPosition: "50% 85%",
            }}
          />

          <div
            className="
              pointer-events-none absolute
              inset-x-0 top-0
              h-[15%]
              z-10
            "
            style={{
              background: "linear-gradient(to bottom, #F8F3E9, transparent)",
            }}
          />

          <div
            className="
              pointer-events-none absolute
              inset-0 z-10
            "
            style={{
              background:
                "linear-gradient(to bottom, transparent 55%, rgba(16,38,25,.12) 78%, #102619 100%)",
            }}
          />
        </motion.div>
      )}
    </section>
  );
}
