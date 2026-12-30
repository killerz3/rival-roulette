import { BannerData } from "@/components/Banner";
import { heroAdditionsList, NEW_HERO_DAYS, type HeroAddition } from "@/lib/process-data";

const DAY = 86400000;

function listNames(names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}

/**
 * One "new heroes" banner per refresh date, built from hero-additions.json (written by the weekly
 * refresh). Each shows for NEW_HERO_DAYS days after the date; the Banner component checks `showUntil`
 * in the browser, so it expires on time even if the site is not rebuilt.
 */
export function newHeroBanners(additions: HeroAddition[] = heroAdditionsList()): BannerData[] {
  const byDate = new Map<string, HeroAddition[]>();
  for (const a of additions) {
    if (Number.isNaN(Date.parse(a.added))) continue;
    byDate.set(a.added, [...(byDate.get(a.added) || []), a]);
  }
  const now = Date.now();
  return [...byDate.entries()]
    .filter(([date]) => Date.parse(date) + NEW_HERO_DAYS * DAY > now) // long-expired ones are not even shipped
    .sort(([a], [b]) => b.localeCompare(a)) // newest first
    .map(([date, heroes], i) => {
      const names = heroes.map(h => h.name);
      const one = heroes.length === 1;
      return {
        id: `new-heroes-${date}`,
        title: `🆕 ${listNames(names)} ${one ? "joins" : "join"} the Roulette!`,
        message: `${one ? "The newest hero is" : "The newest heroes are"} on the wheel now. Spin for ${one ? "them" : "one of them"} or read up on their abilities:`,
        type: "info" as const,
        order: 2 + i / 100,
        repeatAfterVisits: 3,
        showUntil: new Date(Date.parse(date) + NEW_HERO_DAYS * DAY).toISOString(),
        links: heroes.map(h => ({ href: `/character/${h.slug}`, label: h.name })),
      };
    });
}


export const components: BannerData[] = [
  ...newHeroBanners(),
  {
    id: "welcome",
    title: "🎉 Welcome to Marvel Rivals Roulette!",
    message: "Discover new characters and improve your gameplay with our random character selector.",
    type: "info",
    order: 1,
    repeatAfterVisits: -1 // Never repeat
  },
  {
    id: "feedback",
    title: "💬 We'd Love Your Feedback",
    message: "Help us improve by sharing your experience or suggesting new features.",
    type: "info",
    order: 5,
    repeatAfterVisits: 5 // Repeat after 5 visits
  },
  {
    id: "updates",
    title: "🆕 Regular Updates",
    message: "We regularly add new characters and features. Check back often for the latest content!",
    type: "warning",
    order: 6,
    repeatAfterVisits: 2 // Repeat every visit
  },
  {
    id: "welcome-dialog",
    title: "Welcome to Rival Roulette!",
    message: "",
    type: "dialog",
    order: 7,
    repeatAfterVisits: -1,
    dialogConfig: {
      showBuyMeACoffee: false,
      showRemindLater: false,
      showCancel: false,
      bodyMessage: "Discover new characters and improve your gameplay with our random character selector."
    }
  },
  {
    id: "support-dialog",
    title: "💝 Support Rival Roulette",
    message: "Help us keep the site running!",
    type: "dialog",
    order: 8,
    repeatAfterVisits: 4, // Show every 4 days
    dialogConfig: {
      showBuyMeACoffee: true,
      showRemindLater: false,
      showCancel: true,
      bodyMessage: "We love creating this tool for the Marvel Rivals community! If you find it helpful, consider supporting us to help cover hosting costs and keep the site running smoothly."
    }
  },
  {
    id: "custom-filter-feature",
    title: "🎯 New: Custom Character Filter!",
    message: "Take control of your character selection!",
    type: "dialog",
    order: 9,
    repeatAfterVisits: -1, // Show only once
    dialogConfig: {
      showBuyMeACoffee: false,
      showRemindLater: false,
      showCancel: false,
      bodyMessage: "🎉 We've added a powerful new Custom Character Filter! Now you can: ✨ Select specific characters you want to play\n✨ Deselect characters you don't want to see\n✨ Filter by entire roles (Vanguard, Duelist, Strategist)\n✨ Search for characters by name\n✨ Use 'Select All' or 'Deselect All' for quick changes\n\nSwitch to 'Custom Filter' mode using the toggle above the character wheel to try it out!",
      customButtons: [
        {
          text: "🚀 Try Custom Filter",
          action: "close",
          className: "w-full bg-gold hover:bg-gold-400 text-ink-950 font-bold py-3 px-4 rounded-xl transition-all duration-200 shadow-lg"
        }
      ]
    }
  }
];
