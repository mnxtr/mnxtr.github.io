const STORAGE_KEY = 'portfolio-recent-searches';
const MAX_SEARCHES = 5;

export function readRecentSearches() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    if (!Array.isArray(stored)) {
      return [];
    }
    const searches = stored.filter((query) => typeof query === 'string' && query.trim());
    return searches
      .reduce((unique, query) => {
        const trimmed = query.trim();
        if (!unique.some((entry) => entry.toLowerCase() === trimmed.toLowerCase())) {
          unique.push(trimmed);
        }
        return unique;
      }, [])
      .slice(0, MAX_SEARCHES);
  } catch {
    return [];
  }
}

export function rememberSearch(query) {
  const trimmed = query.trim();
  if (!trimmed) {
    return;
  }
  const searches = [
    trimmed,
    ...readRecentSearches().filter((entry) => entry.toLowerCase() !== trimmed.toLowerCase()),
  ].slice(0, MAX_SEARCHES);
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(searches));
  } catch {
    // Searching and navigation still work when storage is unavailable.
  }
}
