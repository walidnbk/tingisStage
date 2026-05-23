export function getApiError(error, fallback = 'Something went wrong.') {
  const data = error.response?.data;

  if (!data) {
    return fallback;
  }

  const fieldErrors = data.errors;
  if (fieldErrors && typeof fieldErrors === 'object') {
    const messages = Object.values(fieldErrors)
      .flat()
      .filter(Boolean);

    if (messages.length > 0) {
      const summary = data.message;
      const isGenericSummary =
        !summary ||
        summary === 'The given data was invalid.' ||
        summary === 'Validation failed.';

      return isGenericSummary ? messages.join(' ') : `${summary} — ${messages.join(' ')}`;
    }
  }

  if (typeof data.message === 'string' && data.message.length > 0) {
    return data.message;
  }

  return fallback;
}

export function formatRelativeDate(isoString) {
  if (!isoString) return '—';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';

  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getInitials(name) {
  return (name || 'L')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();
}

export const LEAD_STATUSES = [
  'New Leads',
  'Contacted',
  'In Negotiation',
  'Converted',
];

export const LEAD_SOURCES = [
  'Facebook Ads',
  'Google Search',
  'Organic Traffic',
  'Referral',
];
