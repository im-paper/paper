'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DrawingCanvas from './DrawingCanvas';
import { getEntry, saveEntry, DiaryEntry, Weather, Mood } from '@/app/lib/storage';

const COLORS = [
  '#1a1a1a', '#8B4513', '#E84040', '#F4A940',
  '#FFD700', '#4CAF50', '#2196F3', '#9C27B0',
  '#E91E8C', '#00BCD4', '#FF7043', '#FFFDF7',
];

const BRUSH_SIZES = [
  { size: 3, label: 'S' },
  { size: 8, label: 'M' },
  { size: 18, label: 'L' },
];

const WEATHERS: { key: Weather; emoji: string; label: string }[] = [
  { key: 'sunny', emoji: '☀️', label: '맑음' },
  { key: 'cloudy', emoji: '☁️', label: '흐림' },
  { key: 'rainy', emoji: '🌧️', label: '비' },
  { key: 'snowy', emoji: '❄️', label: '눈' },
];

const MOODS: { key: Mood; emoji: string; label: string }[] = [
  { key: 'happy', emoji: '😊', label: '행복' },
  { key: 'love', emoji: '🥰', label: '설렘' },
  { key: 'neutral', emoji: '😐', label: '보통' },
  { key: 'sad', emoji: '😢', label: '슬픔' },
  { key: 'sleepy', emoji: '😴', label: '피곤' },
];

function formatDate(date: string) {
  const d = new Date(date + 'T00:00:00');
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });
}

export default function DiaryEditor({ date }: { date: string }) {
  const router = useRouter();

  const [loaded, setLoaded] = useState(false);
  const [text, setText] = useState('');
  const [weather, setWeather] = useState<Weather>('sunny');
  const [mood, setMood] = useState<Mood>('happy');
  const [drawing, setDrawing] = useState('');
  const [color, setColor] = useState('#1a1a1a');
  const [brushSize, setBrushSize] = useState(8);
  const [isEraser, setIsEraser] = useState(false);
  const [clearTrigger, setClearTrigger] = useState(0);
  const [toast, setToast] = useState(false);

  useEffect(() => {
    const entry = getEntry(date);
    if (entry) {
      setText(entry.text);
      setWeather(entry.weather);
      setMood(entry.mood);
      setDrawing(entry.drawing);
    }
    setLoaded(true);
  }, [date]);

  const handleSave = () => {
    const entry: DiaryEntry = {
      date,
      text,
      weather,
      mood,
      drawing,
      updatedAt: new Date().toISOString(),
    };
    saveEntry(entry);
    setToast(true);
    setTimeout(() => setToast(false), 2000);
  };

  return (
    <div className="min-h-screen bg-amber-50">
      {/* Header */}
      <header className="sticky top-0 z-10 flex items-center gap-3 px-4 py-3 bg-white border-b border-amber-100 shadow-sm">
        <button
          onClick={() => router.push('/')}
          className="text-2xl text-stone-400 hover:text-stone-600 transition-colors w-9 h-9 flex items-center justify-center rounded-xl hover:bg-amber-50"
        >
          ←
        </button>
        <div className="flex-1 min-w-0">
          <p className="text-xs text-amber-500 font-medium">그림일기</p>
          <p className="text-sm font-semibold text-stone-700 truncate">{formatDate(date)}</p>
        </div>
        <button
          onClick={handleSave}
          className="bg-amber-400 text-white px-4 py-1.5 rounded-full text-sm font-semibold hover:bg-amber-500 transition-colors"
        >
          저장
        </button>
      </header>

      <div className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* Weather & Mood */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100 flex flex-col sm:flex-row gap-4">
          <div>
            <p className="text-xs text-stone-400 mb-2">오늘의 날씨</p>
            <div className="flex gap-1">
              {WEATHERS.map(w => (
                <button
                  key={w.key}
                  onClick={() => setWeather(w.key)}
                  title={w.label}
                  className={`text-2xl p-2 rounded-xl transition-all ${
                    weather === w.key
                      ? 'bg-amber-100 scale-110 ring-2 ring-amber-300'
                      : 'hover:bg-amber-50'
                  }`}
                >
                  {w.emoji}
                </button>
              ))}
            </div>
          </div>
          <div className="sm:border-l sm:border-amber-100 sm:pl-4">
            <p className="text-xs text-stone-400 mb-2">오늘의 기분</p>
            <div className="flex gap-1">
              {MOODS.map(m => (
                <button
                  key={m.key}
                  onClick={() => setMood(m.key)}
                  title={m.label}
                  className={`text-2xl p-2 rounded-xl transition-all ${
                    mood === m.key
                      ? 'bg-amber-100 scale-110 ring-2 ring-amber-300'
                      : 'hover:bg-amber-50'
                  }`}
                >
                  {m.emoji}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Drawing Section */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
          <p className="text-xs text-stone-400 mb-3">오늘의 그림</p>

          {loaded ? (
            <DrawingCanvas
              initialDrawing={drawing}
              color={color}
              brushSize={brushSize}
              isEraser={isEraser}
              clearTrigger={clearTrigger}
              onDrawEnd={setDrawing}
            />
          ) : (
            <div className="w-full h-[280px] rounded-xl bg-amber-50 animate-pulse" />
          )}

          {/* Color palette */}
          <div className="mt-3 flex gap-1.5 flex-wrap">
            {COLORS.map(c => (
              <button
                key={c}
                onClick={() => { setColor(c); setIsEraser(false); }}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${
                  color === c && !isEraser
                    ? 'border-amber-500 scale-125'
                    : 'border-stone-200'
                }`}
                style={{ background: c }}
                title={c}
              />
            ))}
          </div>

          {/* Brush & tools */}
          <div className="mt-2 flex gap-2 items-center flex-wrap">
            {BRUSH_SIZES.map(b => (
              <button
                key={b.size}
                onClick={() => { setBrushSize(b.size); setIsEraser(false); }}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                  brushSize === b.size && !isEraser
                    ? 'bg-amber-400 text-white'
                    : 'bg-amber-100 text-stone-600 hover:bg-amber-200'
                }`}
              >
                {b.label}
              </button>
            ))}
            <button
              onClick={() => setIsEraser(e => !e)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                isEraser
                  ? 'bg-rose-400 text-white'
                  : 'bg-amber-100 text-stone-600 hover:bg-amber-200'
              }`}
            >
              지우개
            </button>
            <button
              onClick={() => setClearTrigger(n => n + 1)}
              className="ml-auto px-3 py-1 rounded-full text-xs bg-stone-100 text-stone-500 hover:bg-stone-200 transition-colors"
            >
              전체 지우기
            </button>
          </div>
        </div>

        {/* Text Section */}
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-amber-100">
          <p className="text-xs text-stone-400 mb-3">오늘 하루는...</p>
          <textarea
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="오늘 있었던 일을 자유롭게 써보세요."
            className="w-full min-h-[180px] resize-none outline-none text-stone-700 text-lg leading-8 placeholder:text-stone-300 notebook-lines bg-transparent"
          />
        </div>

        {/* Bottom Save Button */}
        <button
          onClick={handleSave}
          className="w-full bg-amber-400 text-white py-4 rounded-2xl text-lg font-semibold hover:bg-amber-500 transition-colors shadow-sm"
        >
          저장하기
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-stone-800 text-white px-6 py-3 rounded-full text-sm font-medium shadow-xl z-50 whitespace-nowrap">
          저장되었습니다!
        </div>
      )}
    </div>
  );
}
