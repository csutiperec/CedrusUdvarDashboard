import {
  CommunityIcon,
  GrillIcon,
  HomeIcon,
  PoolIcon,
  ProblemIcon,
  TasksIcon,
  TrashIcon,
  TrophyIcon,
} from "@/components/ui/icons";

export type NavGroup = "Home" | "Schedules" | "Community";

/**
 * Sidebar destinations (iPad / Mac width). `tint` is the fixed colour used for
 * the Settings-style icon tiles on the Overview list; the sidebar itself keeps
 * icons in the accent colour, as the HIG recommends.
 */
export const navItems = [
  { href: "/", label: "Overview", group: "Home", icon: HomeIcon, tint: "var(--blue)" },
  { href: "/pool", label: "Pool", group: "Schedules", icon: PoolIcon, tint: "var(--cyan)" },
  { href: "/grill", label: "Grill", group: "Schedules", icon: GrillIcon, tint: "var(--orange)" },
  { href: "/trash", label: "Trash", group: "Schedules", icon: TrashIcon, tint: "var(--green)" },
  { href: "/tasks", label: "Tasks", group: "Community", icon: TasksIcon, tint: "var(--indigo)" },
  { href: "/leaderboard", label: "Leaderboard", group: "Community", icon: TrophyIcon, tint: "var(--yellow)" },
  { href: "/problems", label: "Problems", group: "Community", icon: ProblemIcon, tint: "var(--red)" },
] as const satisfies ReadonlyArray<{ group: NavGroup } & Record<string, unknown>>;

export const navGroups: NavGroup[] = ["Home", "Schedules", "Community"];

/** The community pages, switched with a segmented control on phones. */
export const communityPages = ["/tasks", "/leaderboard", "/problems"] as const;

/**
 * Phone tab bar: five tabs at most (the HIG asks to avoid a More tab),
 * single-word labels. Community covers tasks, leaderboard and problems.
 */
export const tabItems = [
  { href: "/", label: "Home", icon: HomeIcon, match: ["/"] },
  { href: "/pool", label: "Pool", icon: PoolIcon, match: ["/pool"] },
  { href: "/grill", label: "Grill", icon: GrillIcon, match: ["/grill"] },
  { href: "/trash", label: "Trash", icon: TrashIcon, match: ["/trash"] },
  { href: "/tasks", label: "Community", icon: CommunityIcon, match: communityPages },
] as const;
