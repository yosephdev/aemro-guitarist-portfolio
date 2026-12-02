import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Cross,
  ExternalLink,
  Pause,
  Play,
  Share2,
} from 'lucide-react';
import { BIBLE_QUOTES } from '../data/quotes';
import { BibleQuote } from '../types';

const THEMES = [
  { id: 'All', label: 'All', amharic: 'ሁሉም' },
  { id: 'Music & Praise', label: 'Music & Praise', amharic: 'መዝሙር' },
  { id: 'Joy in Christ', label: 'Joy', amharic: 'ደስታ' },
  { id: 'Boasting in God', label: 'Boasting in God', amharic: 'መመካት' },
  { id: 'Grace & Hope', label: 'Hope', amharic: 'ተስፋ' },
  { id: 'Thanksgiving', label: 'Thanksgiving', amharic: 'ምስጋና' },
] as const;

const AUTO_ADVANCE_MS = 9000;

function HighlightedVerse({ quote }: { quote: BibleQuote }) {
  const phrase = quote.highlightWord;
  if (!phrase || !quote.amharicText.includes(phrase)) return <>{quote.amharicText}</>;
  const [before, ...rest] = quote.amharicText.split(phrase);
  return (
    <>
      {before}
      <span className="text-[#e7c881]">{phrase}</span>
      {rest.join(phrase)}
    </>
  );
}

const verseText = (q: BibleQuote) =>
  `“${q.amharicText}” — ${q.reference}\n\n“${q.englishText}” — ${q.englishReference}`;

export function FaithSection() {
  const reduceMotion = useReducedMotion();
  const [theme, setTheme] = useState<string>('All');
  const [activeId, setActiveId] = useState(BIBLE_QUOTES[0].id);
  // Auto-rotate on larger screens only: on phones the changing verse length shifts the page.
  const [autoPlay, setAutoPlay] = useState(
    () => !reduceMotion && typeof window !== 'undefined' && window.matchMedia('(min-width: 768px)').matches,
  );
  const [hovering, setHovering] = useState(false);
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const verses = useMemo(
    () => (theme === 'All' ? BIBLE_QUOTES : BIBLE_QUOTES.filter((q) => q.category === theme)),
    [theme],
  );

  const index = Math.max(0, verses.findIndex((q) => q.id === activeId));
  const quote = verses[index] ?? verses[0];

  const go = useCallback(
    (step: number) => {
      const next = verses[(index + step + verses.length) % verses.length];
      setActiveId(next.id);
      setCopied(false);
    },
    [index, verses],
  );

  useEffect(() => {
    if (!autoPlay || hovering || verses.length < 2) return;
    const timer = window.setTimeout(() => go(1), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [autoPlay, hovering, go, verses.length, activeId]);

  const chooseTheme = (id: string) => {
    setTheme(id);
    const list = id === 'All' ? BIBLE_QUOTES : BIBLE_QUOTES.filter((q) => q.category === id);
    if (!list.some((q) => q.id === activeId)) setActiveId(list[0].id);
  };

  const chooseVerse = (id: string) => {
    setActiveId(id);
    setAutoPlay(false);
    setCopied(false);
    cardRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
  };

  const copy = () => {
    navigator.clipboard?.writeText(verseText(quote)).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    });
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: quote.englishReference, text: verseText(quote), url: window.location.origin });
      } catch {
        /* user cancelled */
      }
    } else {
      copy();
    }
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setAutoPlay(false);
      go(1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setAutoPlay(false);
      go(-1);
    }
  };

  return (
    <section id="faith" className="relative overflow-hidden bg-[#f5efe4] py-24 sm:py-32">
      <div className="pointer-events-none absolute left-0 top-0 h-full w-1/3 bg-[radial-gradient(circle_at_left,#dfc79455,transparent_65%)]" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow justify-center">
            <Cross className="h-4 w-4" /> Faith at the Center · እምነት በማዕከል
          </span>
          <h2 className="section-title mt-5">
            A joyful message <span className="italic text-[#315b48]">rooted in Christ.</span>
          </h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[#59625c]">
            For Aemro, music and faith are inseparable. These are the verses that shape why he plays —
            every melody an offering of praise to the One who gives the song.
          </p>
        </div>

        {/* Scripture card */}
        <div
          ref={cardRef}
          tabIndex={0}
          role="region"
          aria-roledescription="carousel"
          aria-label="Bible verses"
          onKeyDown={onKeyDown}
          onMouseEnter={() => setHovering(true)}
          onMouseLeave={() => setHovering(false)}
          onFocus={() => setHovering(true)}
          onBlur={() => setHovering(false)}
          className="relative mt-14 overflow-hidden rounded-[2rem] bg-[#13231c] text-white shadow-[0_40px_80px_-30px_rgba(19,35,28,.55)] outline-none focus-visible:ring-2 focus-visible:ring-[#d9b56d]"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#d9b56d]/15 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#315b48]/40 blur-3xl" />
          <span
            aria-hidden
            className="pointer-events-none absolute left-6 top-2 select-none font-serif text-[10rem] leading-none text-[#d9b56d]/10 sm:left-10 sm:text-[14rem]"
          >
            “
          </span>

          <div className="relative px-6 pb-8 pt-10 sm:px-14 sm:pb-10 sm:pt-14">
            <div className="flex items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[.2em]">
              <span className="text-[#e7c881]">
                <span lang="am">{quote.amharicCategory}</span>
                <span className="text-stone-500"> · </span>
                <span className="text-stone-400">{quote.category}</span>
              </span>
              <span className="shrink-0 whitespace-nowrap tabular-nums text-stone-500">
                {String(index + 1).padStart(2, '0')} / {String(verses.length).padStart(2, '0')}
              </span>
            </div>

            <div className="mx-auto flex min-h-[300px] max-w-4xl flex-col justify-center py-10 text-center sm:min-h-[340px]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.figure
                  key={quote.id}
                  initial={reduceMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -10 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                >
                  <blockquote
                    lang="am"
                    className={`font-serif leading-[1.7] text-[#f8f5ee] ${
                      quote.amharicText.length > 110 ? 'text-xl sm:text-2xl lg:text-[1.75rem]' : 'text-2xl sm:text-3xl lg:text-[2.35rem]'
                    }`}
                  >
                    <HighlightedVerse quote={quote} />
                  </blockquote>
                  <div className="mx-auto my-7 flex items-center justify-center gap-3" aria-hidden>
                    <span className="h-px w-10 bg-[#d9b56d]/40" />
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#d9b56d]" />
                    <span className="h-px w-10 bg-[#d9b56d]/40" />
                  </div>
                  <p className="mx-auto max-w-2xl font-serif text-lg italic leading-relaxed text-stone-300 sm:text-xl">
                    {quote.englishText}
                  </p>
                  <figcaption className="mt-6 text-sm">
                    <span lang="am" className="font-semibold text-[#e7c881]">{quote.reference}</span>
                    <span className="text-stone-500"> · </span>
                    <span className="text-stone-400">{quote.englishReference}</span>
                  </figcaption>
                </motion.figure>
              </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="flex flex-col-reverse items-center justify-between gap-5 border-t border-white/10 pt-6 sm:flex-row">
              <div className="flex items-center gap-2">
                <button
                  onClick={copy}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-stone-200 transition hover:border-white/35 hover:text-white"
                >
                  {copied ? <Check className="h-4 w-4 text-[#e7c881]" /> : <Copy className="h-4 w-4" />}
                  {copied ? 'Copied' : 'Copy'}
                </button>
                <button
                  onClick={share}
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-stone-200 transition hover:border-white/35 hover:text-white"
                >
                  <Share2 className="h-4 w-4" /> Share
                </button>
              </div>

              <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose verse">
                {verses.map((q, i) => (
                  <button
                    key={q.id}
                    role="tab"
                    aria-selected={i === index}
                    aria-label={q.englishReference}
                    onClick={() => {
                      setAutoPlay(false);
                      setActiveId(q.id);
                    }}
                    className="grid h-6 place-items-center px-0.5"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        i === index ? 'w-6 bg-[#d9b56d]' : 'w-1.5 bg-white/25 hover:bg-white/50'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setAutoPlay((v) => !v)}
                  aria-label={autoPlay ? 'Pause verse rotation' : 'Play verse rotation'}
                  className="grid h-10 w-10 place-items-center rounded-full text-stone-400 transition hover:text-white"
                >
                  {autoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                </button>
                <button
                  onClick={() => {
                    setAutoPlay(false);
                    go(-1);
                  }}
                  aria-label="Previous verse"
                  className="grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white transition hover:border-[#d9b56d] hover:text-[#e7c881]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  onClick={() => {
                    setAutoPlay(false);
                    go(1);
                  }}
                  aria-label="Next verse"
                  className="grid h-11 w-11 place-items-center rounded-full bg-[#d9b56d] text-[#13231c] transition hover:bg-[#e7c881]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>

          {/* progress bar for auto rotation */}
          {autoPlay && !hovering && verses.length > 1 && (
            <motion.div
              key={`${quote.id}-progress`}
              className="absolute bottom-0 left-0 h-0.5 bg-[#d9b56d]/70"
              initial={{ width: '0%' }}
              animate={{ width: '100%' }}
              transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
            />
          )}
        </div>

        {/* Verse index */}
        <div className="mt-16">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-serif text-3xl text-[#1d2a23]">Browse the verses</h3>
              <p className="mt-1 text-sm text-[#59625c]">Pick a theme, then tap a verse to read it above.</p>
            </div>
            <a
              href="https://kedusbible.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 self-start text-sm font-semibold text-[#315b48] underline-offset-4 hover:underline sm:self-auto"
            >
              <BookOpen className="h-4 w-4" /> Read the Amharic Bible <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          <div className="-mx-5 mt-6 flex gap-2 no-scrollbar overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Verse themes">
            {THEMES.map((t) => {
              const active = theme === t.id;
              const count = t.id === 'All' ? BIBLE_QUOTES.length : BIBLE_QUOTES.filter((q) => q.category === t.id).length;
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => chooseTheme(t.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                    active
                      ? 'border-[#315b48] bg-[#315b48] text-white'
                      : 'border-[#d8cdbb] bg-white/60 text-[#3e4741] hover:border-[#315b48]/50 hover:bg-white'
                  }`}
                >
                  <span className="font-semibold">{t.label}</span>
                  <span lang="am" className={active ? 'text-[#f4dc9a]' : 'text-[#9a7438]'}>{t.amharic}</span>
                  <span className={`text-xs tabular-nums ${active ? 'text-white/60' : 'text-[#8a8f88]'}`}>{count}</span>
                </button>
              );
            })}
          </div>

          <ul className="mt-6 grid gap-3 md:grid-cols-2">
            {verses.map((q) => {
              const active = q.id === quote.id;
              return (
                <li key={q.id}>
                  <button
                    onClick={() => chooseVerse(q.id)}
                    aria-current={active}
                    className={`group flex h-full w-full items-start gap-4 rounded-2xl border p-5 text-left transition ${
                      active
                        ? 'border-[#315b48] bg-white shadow-[0_12px_30px_-12px_rgba(49,91,72,.35)]'
                        : 'border-[#e2d8c8] bg-white/50 hover:border-[#315b48]/40 hover:bg-white'
                    }`}
                  >
                    <span
                      className={`mt-1 h-10 w-1 shrink-0 rounded-full transition ${
                        active ? 'bg-[#d9b56d]' : 'bg-[#e2d8c8] group-hover:bg-[#d9b56d]/60'
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span lang="am" className="font-semibold text-[#1d2a23]">{q.reference}</span>
                        <span className="text-xs text-[#9a7438]">{q.englishReference}</span>
                      </span>
                      <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-[#59625c]">
                        {q.englishText}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          <p className="mt-10 text-center text-sm text-[#59625c]">
            Have a verse that encourages you?{' '}
            <a href="#contact" className="font-semibold text-[#315b48] underline underline-offset-4 hover:text-[#1c392c]">
              Share it with Aemro
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
