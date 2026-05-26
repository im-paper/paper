'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getDates, getRecentEntries, DiaryEntry } from '@/app/lib/storage';

const DAY_LABELS = ['일', '월', '화', '수', '목', '금', '토'];

const WEATHER_EMOJI: Record<string, string> = {
  sunny: '☀️', cloudy: '☁️', rainy: '🌧️', snowy: '❄️',
};
const MOOD_EMOJI: Record<string, string> = {
  happy: '😊', love: '🥰', neutral: '😐', sad: '😢', sleepy: '😴',
};

function toDateStr(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayStr() {
  const d = new Date();
  return toDateStr(d.getFullYear(), d.getMonth(), d.getDate());
}

export default function DiaryHome() {
  const [viewDate, setViewDate] = useState(new Date());
  const [writtenDates, setWrittenDates] = useState<Set<string>>(new Set());
  const [recentEntries, setRecentEntries] = useState<DiaryEntry[]>([]);

  useEffect(() => {
    setWrittenDates(new Set(getDates()));
    setRecentEntries(getRecentEntries(6));
  }, []);

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const todayStr = getTodayStr();

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const prevMonth = () => setViewDate(new Date(year, month - 1, 1));
  const nextMonth = () => setViewDate(new Date(year, month + 1, 1));

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <header className="bg-white border-b border-amber-100 px-4 py-6 text-center">
        <h1 className="text-4xl font-bold text-amber-700 tracking-tight">오늘의 그림일기</h1>
        <p className="text-stone-400 text-sm mt-1">매일매일 그림으로 기억하는 나의 하루</p>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* Today CTA */}
        <Link
          href={`/diary/${todayStr}`}
          className="flex items-center justify-center gap-3 w-full bg-amber-400 hover:bg-amber-500 text-white py-4 rounded-2xl text-lg font-semibold transition-colors shadow-sm"
        >
          <span className="text-2xl">✏️</span>
          오늘 일기 쓰기
        </Link>

        {/* Calendar */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
          <div className="flex items-center justify-between mb-4">
            <button
              onClick={prevMonth}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-stone-400 hover:bg-amber-50 hover:text-stone-600 transition-colors text-lg"
            >
              ‹
            </button>
            <h2 className="font-semibold text-stone-700">
              {year}년 {month + 1}월
            </h2>
            <button
              onClick={nextMonth}
              className="w-8 h-8 flex items-center justify-center rounded-xl text-stone-400 hover:bg-amber-50 hover:text-stone-600 transition-colors text-lg"
            >
              ›
            </button>
          </div>

          {/* Day headers */}
          <div className="grid grid-cols-7 mb-1">
            {DAY_LABELS.map((d, i) => (
              <div
                key={d}
                className={`text-center text-xs font-medium py-1 ${
                  i === 0 ? 'text-red-400' : i === 6 ? 'text-blue-400' : 'text-stone-400'
                }`}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Date grid */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map((day, i) => {
              if (!day) return <div key={i} />;
              const dateStr = toDateStr(year, month, day);
              const hasEntry = writtenDates.has(dateStr);
              const isToday = dateStr === todayStr;
              const dow = (firstDay + day - 1) % 7;

              return (
                <Link
                  key={i}
                  href={`/diary/${dateStr}`}
                  className={`flex flex-col items-center py-1.5 rounded-xl transition-colors text-sm ${
                    isToday
                      ? 'bg-amber-400 text-white font-bold'
                      : hasEntry
                      ? 'bg-amber-100 font-medium hover:bg-amber-200 ' +
                        (dow === 0 ? 'text-red-500' : dow === 6 ? 'text-blue-500' : 'text-amber-800')
                      : 'hover:bg-amber-50 ' +
                        (dow === 0 ? 'text-red-400' : dow === 6 ? 'text-blue-400' : 'text-stone-600')
                  }`}
                >
                  {day}
                  {hasEntry && <span className="text-[10px] leading-none mt-0.5">📖</span>}
                </Link>
              );
            })}
          </div>
        </div>

        {/* Recent Entries */}
        {recentEntries.length > 0 ? (
          <div>
            <h2 className="text-xs font-semibold text-stone-400 uppercase tracking-wider mb-3">
              최근 일기
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {recentEntries.map(entry => (
                <Link
                  key={entry.date}
                  href={`/diary/${entry.date}`}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-amber-100 hover:shadow-md transition-shadow"
                >
                  {entry.drawing ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={entry.drawing}
                      alt="그림"
                      className="w-full h-32 object-cover"
                    />
                  ) : (
                    <div className="w-full h-32 bg-amber-50 flex items-center justify-center text-4xl">
                      {WEATHER_EMOJI[entry.weather] ?? '📖'}
                    </div>
                  )}
                  <div className="p-3">
                    <div className="flex items-center gap-1 text-xs text-stone-400 mb-1">
                      <span>{WEATHER_EMOJI[entry.weather]}</span>
                      <span>{MOOD_EMOJI[entry.mood]}</span>
                      <span className="ml-auto font-mono">{entry.date}</span>
                    </div>
                    <p className="text-sm text-stone-600 line-clamp-2 leading-snug">
                      {entry.text || '그림만 그렸어요.'}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="text-center py-16 text-stone-400">
            <p className="text-6xl mb-4">📔</p>
            <p className="text-sm">첫 번째 그림일기를 써보세요!</p>
          </div>
        )}
      </div>
    </div>
  );
}
