import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import logo from "@/images/paciano-logo.png";
import ButtonLeaf from "@/images/footerbutton-leaf.png";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { socialIconMap } from "@/utils/socialIcons";



import footerLeaf from "@/images/location-left-leaves.png";
import { toAppPath } from "@/lib/appBase";
import { requestPacianoBookingPlanner } from "@/lib/pacianoBooking";

const exploreLinks = [
  "Home",
  "Stay",
  "Experiences",
  "Dining",
  "Gallery",
  "Offers",
];

const stayLinks = [
  "Plan Your Stay",
  "How to Reach",
  "Location",
  "FAQs",
  "Contact Us",
];

const experienceLinks = [
  "Jungle Safaris",
  "Nature Walks",
  "Riverside Moments",
  "Tea Garden Visits",
  "Local Culture",
  "Wellness & Relaxation",
];

function LuxurySocialButton({
  icon,
  label,
  url,
  delay = 0,
}: {
  icon: React.ReactNode;
  label: string;
  url: string;
  delay?: number;
}) {
  return (
    <motion.a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      initial={{
        opacity: 0,
        y: 14,
        scale: 0.82,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        scale: 1,
      }}
      viewport={{
        once: true,
        amount: 0.5,
      }}
      transition={{
        duration: 0.75,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={{
        y: -5,
        scale: 1.08,
      }}
      whileTap={{
        scale: 0.93,
      }}
      className={`
        group
        relative
        flex
        h-[38px]
        w-[38px]
        lg:h-[46px]
        lg:w-[46px]
        items-center
        justify-center
        rounded-full
        border
        border-[#C8BC82]/55
        bg-[#C8BC82]/[0.055]