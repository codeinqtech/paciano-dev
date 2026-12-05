import type { LucideIcon } from "lucide-react";
import {
  ConciergeBell,
  Leaf,
  Mountain,
  Sparkles,
  Users,
  Waves,
  Wine,
} from "lucide-react";

const DINING_ICON_MAP: Record<string, LucideIcon> = {
  waves: Waves,
  leaf: Leaf,
  "concierge-bell": ConciergeBell,
  wine: Wine,
  sparkles: Sparkles,
  mountain: Mountain,
  users: Users,
};

export function resolveDiningIcon(key: string | null | undefined): LucideIcon {
  if (!key) return Leaf;
  const normalized = key.trim().toLowerCase();
  return DINING_ICON_MAP[normalized] ?? Leaf;
}