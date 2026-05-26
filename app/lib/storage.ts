export type Weather = 'sunny' | 'cloudy' | 'rainy' | 'snowy';
export type Mood = 'happy' | 'love' | 'neutral' | 'sad' | 'sleepy';

export type DiaryEntry = {
  date: string;
  text: string;
  drawing: string;
  weather: Weather;
  mood: Mood;
  updatedAt: string;
};

const PREFIX = 'diary';

export function getEntry(date: string): DiaryEntry | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(`${PREFIX}:${date}`);
    return raw ? (JSON.parse(raw) as DiaryEntry) : null;
  } catch {
    return null;
  }
}

export function saveEntry(entry: DiaryEntry): void {
  localStorage.setItem(`${PREFIX}:${entry.date}`, JSON.stringify(entry));
  const dates = getDates();
  if (!dates.includes(entry.date)) {
    dates.push(entry.date);
    dates.sort().reverse();
    localStorage.setItem(`${PREFIX}:index`, JSON.stringify(dates));
  }
}

export function getDates(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(`${PREFIX}:index`);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function getRecentEntries(n: number): DiaryEntry[] {
  return getDates()
    .slice(0, n)
    .map(getEntry)
    .filter(Boolean) as DiaryEntry[];
}
