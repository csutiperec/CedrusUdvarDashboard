import {
  CommunityFillIcon,
  GrillFillIcon,
  GrillIcon,
  HomeFillIcon,
  HomeIcon,
  PoolFillIcon,
  PoolIcon,
  ProblemFillIcon,
  ProblemIcon,
  TasksFillIcon,
  TasksIcon,
  TrashFillIcon,
  TrashIcon,
  TrophyFillIcon,
  TrophyIcon,
} from "@/components/ui/icons";

export type NavGroup = "Home" | "Schedules" | "Community";

/**
 * Sidebar destinations (iPad / Mac width). The sidebar uses the outline `icon`
 * in the accent colour, as the HIG recommends. `iconFill` and `tint` make the
 * iOS-style app icon tiles on the Overview list.
 */
export const navItems = [
  { href: "/", label: "Overview", group: "Home", icon: HomeIcon, iconFill: HomeFillIcon, tint: "var(--blue)" },
  { href: "/pool", label: "Pool", group: "Schedules", icon: PoolIcon, iconFill: PoolFillIcon, tint: "var(--cyan)" },
  { href: "/grill", label: "Grill", group: "Schedules", icon: GrillIcon, iconFill: GrillFillIcon, tint: "var(--orange)" },
  { href: "/trash", label: "Trash", group: "Schedules", icon: TrashIcon, iconFill: TrashFillIcon, tint: "var(--green)" },
  { href: "/tasks", label: "Tasks", group: "Community", icon: TasksIcon, iconFill: TasksFillIcon, tint: "var(--indigo)" },
  { href: "/leaderboard", label: "Leaderboard", group: "Community", icon: TrophyIcon, iconFill: TrophyFillIcon, tint: "var(--yellow)" },
  { href: "/problems", label: "Problems", group: "Community", icon: ProblemIcon, iconFill: ProblemFillIcon, tint: "var(--red)" },
] as const satisfies ReadonlyArray<{ group: NavGroup } & Record<string, unknown>>;

export const navGroups: NavGroup[] = ["Home", "Schedules", "Community"];

/** The community pages, switched with a segmented control on phones. */
export const communityPages = ["/tasks", "/leaderboard", "/problems"] as const;

/**
 * Phone tab bar: five tabs at most (the HIG asks to avoid a More tab),
 * single-word labels, filled symbols as iOS tab bars use. Community covers tasks, leaderboard and problems.
 */
export const tabItems = [
  { href: "/", label: "Home", icon: HomeFillIcon, match: ["/"] },
  { href: "/pool", label: "Pool", icon: PoolFillIcon, match: ["/pool"] },
  { href: "/grill", label: "Grill", icon: GrillFillIcon, match: ["/grill"] },
  { href: "/trash", label: "Trash", icon: TrashFillIcon, match: ["/trash"] },
  { href: "/tasks", label: "Community", icon: CommunityFillIcon, match: communityPages },
] as const;
