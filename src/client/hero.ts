import type { BrandStore } from "./store.ts";

const TITLE_GROUP_SELECTOR = '[class*="titleGroup"]';
const PREVIEW_BADGE_SELECTOR = '[class*="previewBadge"]';

interface HeroElements {
  headline: HTMLElement | null;
  badge: HTMLElement | null;
}

function findHeroElements(): HeroElements[] {
  const groups = document.querySelectorAll<HTMLElement>(TITLE_GROUP_SELECTOR);
  const results: HeroElements[] = [];
  for (const group of groups) {
    const badge = group.querySelector<HTMLElement>(PREVIEW_BADGE_SELECTOR);
    if (!badge) continue;
    let headline: HTMLElement | null = null;
    for (const child of group.children) {
      if (child instanceof HTMLElement && child !== badge) {
        headline = child;
        break;
      }
    }
    results.push({ headline, badge });
  }
  return results;
}

export function installHero(store: BrandStore): () => void {
  const originalText = new WeakMap<HTMLElement, string>();
  const modified = new Set<HTMLElement>();
  let observer: MutationObserver | null = null;
  let scheduled = false;

  const restoreElement = (el: HTMLElement) => {
    if (!modified.has(el)) return;
    const orig = originalText.get(el);
    if (orig !== undefined && el.textContent !== orig) {
      el.textContent = orig;
    }
    el.style.removeProperty("display");
    modified.delete(el);
  };

  const restoreAll = () => {
    for (const el of Array.from(modified)) {
      restoreElement(el);
    }
  };

  const apply = () => {
    const { heroTitle, heroBadge } = store.getSnapshot();
    const heroes = findHeroElements();
    for (const { headline, badge } of heroes) {
      if (headline) {
        if (heroTitle !== null) {
          if (!originalText.has(headline)) {
            originalText.set(headline, headline.textContent ?? "");
          }
          if (headline.textContent !== heroTitle) {
            headline.textContent = heroTitle;
          }
          modified.add(headline);
        } else {
          restoreElement(headline);
        }
      }
      if (badge) {
        if (heroBadge !== null) {
          if (!originalText.has(badge)) {
            originalText.set(badge, badge.textContent ?? "");
          }
          if (heroBadge === "") {
            badge.style.display = "none";
          } else {
            badge.style.removeProperty("display");
            if (badge.textContent !== heroBadge) {
              badge.textContent = heroBadge;
            }
          }
          modified.add(badge);
        } else {
          restoreElement(badge);
        }
      }
    }
  };

  const scheduleApply = () => {
    if (scheduled) return;
    scheduled = true;
    queueMicrotask(() => {
      scheduled = false;
      apply();
    });
  };

  const synchronize = () => {
    const { heroTitle, heroBadge } = store.getSnapshot();
    const active = heroTitle !== null || heroBadge !== null;
    if (!active) {
      observer?.disconnect();
      observer = null;
      restoreAll();
      return;
    }
    if (!observer && document.body) {
      observer = new MutationObserver(scheduleApply);
      observer.observe(document.body, { childList: true, subtree: true });
    }
    apply();
  };

  const unsubscribe = store.subscribe(synchronize);
  synchronize();
  return () => {
    unsubscribe();
    observer?.disconnect();
    restoreAll();
  };
}
