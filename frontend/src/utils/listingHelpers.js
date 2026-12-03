const AVATAR_COLOR_MAP = {
  indigo: 'bg-[#EEF0FA] text-[#4F46E5]',
  purple: 'bg-[#F3F0FF] text-[#5B4DF5]',
  violet: 'bg-[#F3F0FF] text-[#6D28D9]',
  green: 'bg-[#ECFDF5] text-[#047857]',
  emerald: 'bg-[#ECFDF5] text-[#059669]',
  blue: 'bg-[#EFF6FF] text-[#2563EB]',
  sky: 'bg-[#E0F2FE] text-[#0369A1]',
  cyan: 'bg-[#ECFEFF] text-[#0E7490]',
  amber: 'bg-[#FEF3C7] text-[#B45309]',
  yellow: 'bg-[#FEF9C3] text-[#A16207]',
  pink: 'bg-[#FCE7F3] text-[#BE185D]',
  rose: 'bg-[#FFE4E6] text-[#BE123C]',
  gray: 'bg-[#F3F4F6] text-[#4B5563]',
  slate: 'bg-[#F1F5F9] text-[#475569]',
};

const CATEGORY_BADGE_MAP = {
  Hackathon: 'bg-[#EEF0FF] text-[#5B4DF5]',
  Internship: 'bg-[#EFF6FF] text-[#2563EB]',
  Job: 'bg-[#ECFDF5] text-[#047857]',
  Scholarship: 'bg-[#FEF3C7] text-[#B45309]',
  Competition: 'bg-[#ECFEFF] text-[#0E7490]',
  Fellowship: 'bg-[#F3F4F6] text-[#4B5563]',
};

const STATUS_BADGE_MAP = {
  Active: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Upcoming: 'bg-sky-50 text-sky-700 border-sky-200',
  Closed: 'bg-zinc-100 text-zinc-600 border-zinc-200',
  Draft: 'bg-amber-50 text-amber-700 border-amber-200',
};

export function getAvatarClass(avatarColor = 'indigo') {
  const key = String(avatarColor || 'indigo').trim().toLowerCase();
  return AVATAR_COLOR_MAP[key] || AVATAR_COLOR_MAP.indigo;
}

export function getCategoryBadgeClass(category = '') {
  return CATEGORY_BADGE_MAP[category] || 'bg-[#F3F4F6] text-[#3F3F46]';
}

export function getStatusBadgeClass(status = 'Active') {
  return STATUS_BADGE_MAP[status] || STATUS_BADGE_MAP.Active;
}

export function getInitials(item) {
  if (item?.initials) return item.initials;
  const org = item?.organization || '';
  return (
    org
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word[0].toUpperCase())
      .join('') || 'NZ'
  );
}

export function getDisplayLocation(item) {
  if (item?.displayLocation) return item.displayLocation;
  if (!item?.cityOrRegion) return item?.mode || 'Remote';
  return item.mode === 'Remote'
    ? `Remote · ${item.cityOrRegion}`
    : `${item.cityOrRegion} · ${item.mode}`;
}

export function getDeadlineText(item) {
  if (item?.deadlineLabel) return item.deadlineLabel;
  if (typeof item?.daysLeft === 'number') {
    if (item.daysLeft === 0) return 'Closes today';
    return `${item.daysLeft} day${item.daysLeft === 1 ? '' : 's'} left`;
  }
  return 'Open deadline';
}

export function formatShortDate(isoDate) {
  if (!isoDate) return '—';
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function sortMergedListings(items, sort = 'newest') {
  const copy = [...items];
  copy.sort((a, b) => {
    if (sort === 'oldest') {
      return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
    }
    if (sort === 'deadline') {
      const diff = (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999);
      return diff !== 0 ? diff : new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
    if (sort === 'match') {
      const diff = (b.matchScore ?? 0) - (a.matchScore ?? 0);
      return diff !== 0 ? diff : new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
    if (sort === 'featured') {
      const featDiff = Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
      if (featDiff !== 0) return featDiff;
      const matchDiff = (b.matchScore ?? 0) - (a.matchScore ?? 0);
      return matchDiff !== 0 ? matchDiff : new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    }
    return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
  });
  return copy;
}
