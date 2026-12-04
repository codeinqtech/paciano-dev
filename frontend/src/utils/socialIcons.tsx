import React from "react";
import type { ReactNode } from "react";

import {
  FaInstagram,
  FaFacebook,
  FaYoutube,
  FaLinkedinIn,
} from "react-icons/fa";

export const socialIconMap: Record<string, ReactNode> = {
  instagram: <FaInstagram />,
  facebook: <FaFacebook />,
  youtube: <FaYoutube />,
  linkedin: <FaLinkedinIn />,
};