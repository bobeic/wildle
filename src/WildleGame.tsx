import React, { useState, useEffect } from 'react';
import CHAMPIONS from './champions';
import { compare } from './compare';

function getTodayKey() {
  return new Date().toISOString().slice(0, 10);
}

function getChampionOfTheDay() {
  const start = new Date('2024-01-01T00:00:00Z');
  const diffDays = Math.floor((Date.now() - start.getTime()) / (1000 * 60 * 60 * 24));
  // ponytail: stride 37 (coprime with list size) so days don't walk alphabetically; repeats after a full cycle
  return CHAMPIONS[(diffDays * 37) % CHAMPIONS.length];
}

const colorMap = {
  correct: 'bg-emerald-700/80 border-emerald-400',
  partial: 'bg-amber-600/80 border-amber-300',
  wrong: 'bg-red-900/80 border-red-500',
};

const HEADERS = ['Champion', 'Gender', 'Lanes', 'Species', 'Region', 'Resource', 'Range', 'WR Release'];

function Countdown() {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const next = new Date(now);
  next.setUTCHours(24, 0, 0, 0); // champion is keyed on the UTC date
  const left = Math.max(0, next.getTime() - now);
  // ponytail: reload at rollover so the new day's champion and empty guess list load
  useEffect(() => {
    if (left === 0) location.reload();
  }, [left]);
  const pad = (n: number) => String(n).padStart(2, '0');
  const s = Math.floor(left / 1000);
  return (
    <span className="font-display text-rift-teal tracking-widest">
      {pad(Math.floor(s / 3600))}:{pad(Math.floor((s % 3600) / 60))}:{pad(s % 60)}
    </span>
  );
}

const WildleGame = () => {
  const todayKey = getTodayKey();
  const answer = getChampionOfTheDay();
  const [guesses, setGuesses] = useState<string[]>([]);
  const [input, setInput] = useState('');

  useEffect(() => {
    try {
      const data = localStorage.getItem('wildle-' + todayKey);
      if (data) setGuesses(JSON.parse(data));
    } catch {}
  }, [todayKey]);

  useEffect(() => {
    try {
      localStorage.setItem('wildle-' + todayKey, JSON.stringify(guesses));
    } catch {}
  }, [guesses, todayKey]);

  const won = guesses.includes(answer.id);
  const remaining = CHAMPIONS.filter((c) => !guesses.includes(c.id));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const champ = remaining.find((c) => c.name.toLowerCase() === input.trim().toLowerCase());
    if (!champ) return;
    setGuesses([champ.id, ...guesses]);
    setInput('');
  };

  return (
    <main className="max-w-4xl w-full mx-auto px-3 py-10">
      <h1 className="font-display text-5xl sm:text-6xl font-extrabold text-center tracking-widest bg-gradient-to-b from-rift-gold-light to-rift-gold bg-clip-text text-transparent">WILDLE</h1>
      <p className="mt-2 mb-8 text-center text-rift-gold/80 tracking-wide">Guess today&apos;s Wild Rift champion.</p>
      <div className="p-4 sm:p-6 bg-rift-panel/80 border border-rift-gold/40 shadow-[0_0_30px_rgba(10,200,185,0.15)]">

      {!won && (
        <form onSubmit={handleSubmit} className="flex gap-2 justify-center mb-6">
          <input
            list="wildle-champions"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type a champion..."
            aria-label="Champion name"
            className="border border-rift-gold/60 px-3 py-2 w-64 bg-rift-navy text-rift-gold-light placeholder:text-rift-gold/40 focus:outline-none focus:border-rift-teal focus:ring-1 focus:ring-rift-teal"
            autoFocus
          />
          <datalist id="wildle-champions">
            {remaining.map((c) => <option key={c.id} value={c.name} />)}
          </datalist>
          <button type="submit" className="font-display tracking-wider border border-rift-teal bg-rift-teal/15 hover:bg-rift-teal/30 text-rift-teal px-5 py-2 font-semibold transition-colors">
            Guess
          </button>
        </form>
      )}

      {won && (
        <div className="font-display text-center text-rift-teal text-xl mb-6">
          <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/champions/${answer.id}.webp`} alt="" className="w-20 h-20 mx-auto mb-2 border-2 border-rift-teal" />
          It was {answer.name}! Got it in {guesses.length} {guesses.length === 1 ? 'guess' : 'guesses'} 🎉
          <div className="text-base text-rift-gold/80 mt-2">Next champion in <Countdown /></div>
        </div>
      )}

      <div className="overflow-x-auto">
        <div className="grid grid-cols-8 gap-1 min-w-[760px] text-center text-sm">
          {HEADERS.map((h) => (
            <div key={h} className="font-display text-rift-gold text-xs tracking-wider pb-2 border-b border-rift-gold/40">{h}</div>
          ))}
          {guesses.map((id) => {
            const g = CHAMPIONS.find((c) => c.id === id)!;
            const cells = compare(g, answer);
            return (
              <React.Fragment key={id}>
                <div className={`p-1 border font-bold flex flex-col items-center gap-1 ${g.id === answer.id ? colorMap.correct : 'bg-rift-navy border-rift-gold/50'}`}>
                  <img src={`${process.env.NEXT_PUBLIC_BASE_PATH}/champions/${g.id}.webp`} alt="" className="w-12 h-12 border border-rift-gold/60" />
                  <span className="text-xs">{g.name}</span>
                </div>
                {cells.map((c) => (
                  <div key={c.label} className={`p-2 border capitalize flex items-center justify-center ${colorMap[c.result]}`}>
                    {c.value} {c.arrow}
                  </div>
                ))}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      </div>
      <div className="text-center text-rift-gold/60 text-sm mt-6">
        Green = match · Orange = partial match · Red = no match · ↑↓ = released later/earlier
        <br />Champion of the day for <b>{todayKey}</b> · next in <Countdown />
      </div>
    </main>
  );
};

export default WildleGame;
