import { GrillIcon, HomeIcon, PoolIcon, TrashIcon } from "@/components/ui/icons";

export const navItems = [
  { href: "/", label: "Overview", icon: HomeIcon, tint: "var(--accent)" },
  { href: "/pool", label: "Pool", icon: PoolIcon, tint: "var(--teal)" },
  { href: "/grill", label: "Grill", icon: GrillIcon, tint: "var(--orange)" },
  { href: "/trash", label: "Trash", icon: TrashIcon, tint: "var(--green)" },
] as const;
