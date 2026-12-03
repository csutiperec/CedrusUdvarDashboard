import {
  GrillIcon,
  HomeIcon,
  PoolIcon,
  ProblemIcon,
  TasksIcon,
  TrashIcon,
  TrophyIcon,
} from "@/components/ui/icons";

export type NavGroup = "Home" | "Schedules" | "Community";

/** `short` is the label used in the phone tab bar, where space is tight. */
export const navItems = [
  { href: "/", label: "Overview", short: "Home", group: "Home", icon: HomeIcon, tint: "var(--accent)" },
  { href: "/pool", label: "Pool", short: "Pool", group: "Schedules", icon: PoolIcon, tint: "var(--teal)" },
  { href: "/grill", label: "Grill", short: "Grill", group: "Schedules", icon: GrillIcon, tint: "var(--orange)" },
  { href: "/trash", label: "Trash", short: "Trash", group: "Schedules", icon: TrashIcon, tint: "var(--green)" },
  { href: "/tasks", label: "Tasks", short: "Tasks", group: "Community", icon: TasksIcon, tint: "var(--indigo)" },
  { href: "/leaderboard", label: "Leaderboard", short: "Ranks", group: "Community", icon: TrophyIcon, tint: "var(--pink)" },
  { href: "/problems", label: "Problems", short: "Problems", group: "Community", icon: ProblemIcon, tint: "var(--red)" },
] as const satisfies ReadonlyArray<{ group: NavGroup } & Record<string, unknown>>;

export const navGroups: NavGroup[] = ["Home", "Schedules", "Community"];
