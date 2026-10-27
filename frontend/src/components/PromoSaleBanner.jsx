import React, { useEffect, useState } from 'react';

const useCountdown = targetDate => {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const calculateTimeLeft = () => {
      const difference = +new Date(targetDate) - +new Date();
      setTimeLeft(difference > 0 ? {
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60)
      } : { days: 0, hours: 0, minutes: 0, seconds: 0 });
    };
    calculateTimeLeft();
    const timer = window.setInterval(calculateTimeLeft, 1000);
    return () => window.clearInterval(timer);
  }, [targetDate]);

  return timeLeft;
};

export default function PromoSaleBanner({ onShopNow }) {
  const targetEndDate = '2026-12-31T23:59:59';
  const { days, hours, minutes, seconds } = useCountdown(targetEndDate);
  const tickerMessages = [
    'Festival special: Save $100 plus premium sharing tools.',
    "NoteSecure's private sharing tools are built for calm collaboration.",
    'Fast and private sharing across your trusted devices.'
  ];
  const [tickerIndex, setTickerIndex] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => setTickerIndex(previous => (previous + 1) % tickerMessages.length), 4000);
    return () => window.clearInterval(interval);
  }, [tickerMessages.length]);

  const items = [
    { text: 'Private note links included', worth: '$99' },
    { text: 'Password-protected Rooms', worth: '$150' },
    { text: 'Local SSAVR sharing', worth: '$150' }
  ];
  const timerItems = [['Days', days], ['Hours', hours], ['Mins', minutes], ['Secs', seconds]];

  return <section className="block w-full overflow-hidden rounded-3xl bg-[#f4f7f6] font-sans text-slate-800 shadow-xl shadow-slate-950/10">
    <div className="relative flex h-11 w-full items-center justify-center overflow-hidden bg-[#1b365d] px-4 py-2.5 text-white">
      {tickerMessages.map((message, index) => <p key={message} className={`absolute w-full px-4 text-center text-xs font-semibold tracking-wide transition-all duration-500 ease-in-out transform md:text-sm ${index === tickerIndex ? 'translate-y-0 scale-100 opacity-100' : '-translate-y-4 scale-95 opacity-0 pointer-events-none'}`}>{message}</p>)}
    </div>
    <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-8 md:gap-12 md:py-16 lg:grid-cols-12">
      <div className="order-2 flex flex-col space-y-6 text-center lg:order-1 lg:col-span-7 lg:text-left">
        <span className="inline-block self-center rounded-sm bg-[#e06d53] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm lg:self-start">Biggest offer</span>
        <h2 className="text-3xl font-extrabold leading-tight text-[#1b365d] md:text-5xl lg:text-6xl">$499 Special Offer!<span className="mt-2 block text-2xl font-bold text-[#3a5da8] md:text-4xl lg:text-5xl">+$399 In Private Sharing Tools Included</span></h2>
        <div className="mx-auto flex w-full max-w-md flex-col space-y-3 rounded-lg border border-gray-200 bg-white p-5 text-left shadow-sm lg:mx-0">{items.map(item => <div className="flex items-center space-x-3 text-sm text-gray-700 md:text-base" key={item.text}><span className="font-bold text-emerald-500">✓</span><span>{item.text} <span className="text-xs font-medium text-gray-400">(Worth {item.worth})</span></span></div>)}</div>
        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row lg:justify-start"><button type="button" onClick={onShopNow} className="w-full rounded-md bg-[#ff5a5f] px-10 py-4 text-lg font-bold text-white shadow-md transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#e04e52] focus:outline-none focus:ring-4 focus:ring-[#ff5a5f]/40 active:translate-y-0 sm:w-auto">Shop now</button><p className="max-w-[200px] text-center text-xs italic text-gray-500 sm:text-left">High demand: do not miss out.</p></div>
      </div>
      <div className="order-1 flex w-full flex-col items-center justify-center lg:order-2 lg:col-span-5"><div className="w-full rounded-xl border border-gray-100 bg-white p-6 shadow-xl md:p-8"><p className="mb-4 text-center text-xs font-bold uppercase tracking-wider text-gray-400 md:text-sm">Limited-time festival offer ends in</p><div className="mb-6 grid w-full max-w-sm grid-cols-4 gap-2 text-center md:gap-4">{timerItems.map(([label, value]) => <div className="rounded-lg bg-[#1b365d] p-2 text-white shadow-inner md:p-3" key={label}><span className="block font-mono text-2xl font-black tabular-nums tracking-tight md:text-3xl">{String(value).padStart(2, '0')}</span><span className="mt-0.5 block text-[9px] font-bold tracking-wider text-blue-200 md:text-[11px]">{label.toUpperCase()}</span></div>)}</div><div className="flex flex-col items-center rounded-lg border border-dashed border-gray-300 bg-gradient-to-br from-slate-50 to-slate-100 p-4"><div className="flex h-28 w-full max-w-60 items-center justify-center rounded border border-gray-200 bg-white shadow-sm md:h-36"><span className="text-sm font-bold text-gray-300">Product image placement</span></div></div></div></div>
    </div>
  </section>;
}
