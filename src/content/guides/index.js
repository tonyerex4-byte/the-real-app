import basics from './basics.js';
import practical from './practical.js';
import creative from './creative.js';
import trust from './trust.js';

export const GUIDES = [...basics, ...practical, ...creative, ...trust].sort(
  (a, b) => new Date(b.updated) - new Date(a.updated)
);

export const CATEGORIES = ['All', ...Array.from(new Set(GUIDES.map((g) => g.category)))];

export function getGuide(slug) {
  return GUIDES.find((g) => g.slug === slug) || null;
}

export function getRelated(guide, count = 2) {
  return GUIDES.filter((g) => g.slug !== guide.slug)
    .sort((a, b) => (a.category === guide.category ? -1 : 1) - (b.category === guide.category ? -1 : 1))
    .slice(0, count);
}

export function formatDate(iso) {
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}