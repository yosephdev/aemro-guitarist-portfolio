import { useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Check, Clock, ExternalLink, Music2, Play, Share2, Youtube } from 'lucide-react';
import { PERFORMANCE_VIDEOS, YOUTUBE_CHANNEL } from '../data/videos';
import { VideoCategory, VideoItem } from '../types';

const FILTERS: { id: 'All' | VideoCategory; label: string; amharic: string }[] = [
  { id: 'All', label: 'All', amharic: 'ሁሉም' },
  { id: 'Mezmur', label: 'Mezmur', amharic: 'መዝሙር' },
  { id: 'Instrumentals', label: 'Instrumentals', amharic: 'ኢንስትሩመንታል' },
  { id: 'Sessions', label: 'Sessions', amharic: 'ክፍለ ጊዜ' },
];

const formatDuration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

const formatDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });

const thumb = (id: string, size: 'maxresdefault' | 'hqdefault' = 'hqdefault') =>
  `https://i.ytimg.com/vi/${id}/${size}.jpg`;

/** Display title: sessions are named after their date so each one is distinct. */
const displayTitle = (v: VideoItem) =>
  v.category === 'Sessions' && v.title !== 'Live Session' ? `${v.title} · ${formatDate(v.publishedAt)}` : v.title;

export function VideoGallery() {
  const reduceMotion = useReducedMotion();
  const featured = PERFORMANCE_VIDEOS.find((v) => v.featured) ?? PERFORMANCE_VIDEOS[0];
  const [activeId, setActiveId] = useState(featured.youtubeId);
  const [playing, setPlaying] = useState(false);
  const [filter, setFilter] = useState<'All' | VideoCategory>('All');
  const [copied, setCopied] = useState(false);
  const playerRef = useRef<HTMLDivElement>(null);

  const active = PERFORMANCE_VIDEOS.find((v) => v.youtubeId === activeId) ?? featured;
  const list = useMemo(
    () => (filter === 'All' ? PERFORMANCE_VIDEOS : PERFORMANCE_VIDEOS.filter((v) => v.category === filter)),
    [filter],
  );

  const select = (v: VideoItem) => {
    setActiveId(v.youtubeId);
    setPlaying(true);
    setCopied(false);
    playerRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  const share = async () => {
    const url = `https://youtu.be/${active.youtubeId}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: active.title, url });
        return;
      } catch {
        return;
      }
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section id="music" className="relative overflow-hidden bg-[#13231c] py-24 text-white sm:py-32">
      <div className="pointer-events-none absolute left-1/4 top-10 h-96 w-96 rounded-full bg-[#d9b56d]/10 blur-3xl" />
      <div className="pointer-events-none absolute bottom-10 right-10 h-80 w-80 rounded-full bg-[#315b48]/25 blur-3xl" />

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="eyebrow eyebrow-dark">
              <Music2 className="h-4 w-4" /> Music · ሙዚቃ
            </span>
            <h2 className="mt-5 font-serif text-4xl leading-tight sm:text-6xl">
              Hear the heart <span className="italic text-[#e7c881]">behind the strings.</span>
            </h2>
            <p className="mt-5 text-base leading-7 text-stone-300 sm:text-lg">
              Classical guitar arrangements of Ethiopian and Tigrinya gospel mezmur, instrumentals, and
              recent sessions — straight from Aemro’s YouTube channel.
            </p>
          </div>
          <a
            href={`${YOUTUBE_CHANNEL.url}?sub_confirmation=1`}
            target="_blank"
            rel="noreferrer"
            className="group inline-flex shrink-0 items-center gap-3 self-start rounded-full border border-white/15 bg-white/5 py-2 pl-2 pr-5 transition hover:border-white/30 hover:bg-white/10 lg:self-auto"
          >
            <span className="grid h-10 w-10 place-items-center rounded-full bg-red-600">
              <Youtube className="h-5 w-5 fill-current" />
            </span>
            <span className="text-left leading-tight">
              <span className="block text-sm font-semibold">Subscribe on YouTube</span>
              <span className="block text-xs text-stone-400">{YOUTUBE_CHANNEL.handle}</span>
            </span>
          </a>
        </div>

        {/* Player */}
        <div ref={playerRef} className="mt-12 scroll-mt-28 overflow-hidden rounded-[1.75rem] border border-white/10 bg-black shadow-[0_40px_90px_-30px_rgba(0,0,0,.8)]">
          <div className="relative aspect-video w-full bg-black">
            {playing ? (
              <iframe
                key={active.youtubeId}
                className="absolute inset-0 h-full w-full"
                src={`https://www.youtube-nocookie.com/embed/${active.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            ) : (
              <button
                onClick={() => setPlaying(true)}
                className="group absolute inset-0 h-full w-full"
                aria-label={`Play ${active.title}`}
              >
                <img
                  src={thumb(active.youtubeId, 'maxresdefault')}
                  alt=""
                  className="h-full w-full object-cover opacity-80 transition duration-700 group-hover:scale-[1.02] group-hover:opacity-90"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-black/20" />
                <span className="absolute left-1/2 top-1/2 grid h-20 w-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#d9b56d] text-[#13231c] shadow-2xl transition group-hover:scale-110 sm:h-24 sm:w-24">
                  <Play className="ml-1 h-8 w-8 fill-current sm:h-10 sm:w-10" />
                </span>
              </button>
            )}
          </div>

          <div className="flex flex-col gap-5 bg-[#192f25] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-400">
                <span className="font-semibold uppercase tracking-[.18em] text-[#e7c881]">{active.category}</span>
                <span>{formatDate(active.publishedAt)}</span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3 w-3" /> {formatDuration(active.durationSeconds)}
                </span>
              </div>
              {active.amharicTitle && (
                <p lang="am" className="mt-2 font-serif text-2xl leading-snug text-[#f3eedd]">{active.amharicTitle}</p>
              )}
              <h3 className={`font-serif ${active.amharicTitle ? 'mt-0.5 text-lg text-stone-300' : 'mt-2 text-2xl text-[#f3eedd]'}`}>
                {displayTitle(active)}
              </h3>
              {active.description && (
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-stone-400">{active.description}</p>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={share}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm text-stone-200 transition hover:border-white/35 hover:text-white"
              >
                {copied ? <Check className="h-4 w-4 text-[#e7c881]" /> : <Share2 className="h-4 w-4" />}
                {copied ? 'Link copied' : 'Share'}
              </button>
              <a
                href={`https://youtu.be/${active.youtubeId}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#d9b56d] px-4 py-2.5 text-sm font-semibold text-[#13231c] transition hover:bg-[#e7c881]"
              >
                YouTube <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-14 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="font-serif text-3xl">More videos</h3>
          <div className="-mx-5 flex gap-2 no-scrollbar overflow-x-auto px-5 pb-1 sm:mx-0 sm:px-0" role="tablist" aria-label="Video categories">
            {FILTERS.map((f) => {
              const on = filter === f.id;
              const count = f.id === 'All' ? PERFORMANCE_VIDEOS.length : PERFORMANCE_VIDEOS.filter((v) => v.category === f.id).length;
              return (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={on}
                  onClick={() => setFilter(f.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
                    on
                      ? 'border-[#d9b56d] bg-[#d9b56d] text-[#13231c]'
                      : 'border-white/15 text-stone-300 hover:border-white/35 hover:text-white'
                  }`}
                >
                  <span className="font-semibold">{f.label}</span>
                  <span className={`text-xs tabular-nums ${on ? 'text-[#13231c]/60' : 'text-stone-500'}`}>{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Grid */}
        <ul className="mt-6 grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((v) => {
            const current = v.youtubeId === active.youtubeId;
            return (
              <li key={v.id}>
                <button onClick={() => select(v)} className="group block w-full text-left" aria-current={current}>
                  <span
                    className={`relative block aspect-video overflow-hidden rounded-2xl bg-stone-900 ring-1 transition ${
                      current ? 'ring-2 ring-[#d9b56d]' : 'ring-white/10 group-hover:ring-white/30'
                    }`}
                  >
                    <img
                      src={thumb(v.youtubeId)}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                    <span className="absolute inset-0 bg-black/20 transition group-hover:bg-black/5" />
                    <span className="absolute left-1/2 top-1/2 grid h-12 w-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white opacity-0 backdrop-blur transition group-hover:opacity-100">
                      <Play className="ml-0.5 h-5 w-5 fill-current" />
                    </span>
                    <span className="absolute bottom-2 right-2 rounded-md bg-black/75 px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
                      {formatDuration(v.durationSeconds)}
                    </span>
                    {current && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-[#d9b56d] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#13231c]">
                        <span className="flex h-2.5 items-end gap-px" aria-hidden>
                          <span className="w-0.5 animate-[eq_0.9s_ease-in-out_infinite] bg-current" />
                          <span className="w-0.5 animate-[eq_0.9s_ease-in-out_.2s_infinite] bg-current" />
                          <span className="w-0.5 animate-[eq_0.9s_ease-in-out_.4s_infinite] bg-current" />
                        </span>
                        Now showing
                      </span>
                    )}
                  </span>
                  <span className="mt-3 block">
                    {v.amharicTitle && (
                      <span lang="am" className="line-clamp-1 block font-serif text-lg text-white">{v.amharicTitle}</span>
                    )}
                    <span className={`line-clamp-1 block ${v.amharicTitle ? 'text-sm text-stone-400' : 'font-serif text-lg text-white'}`}>
                      {displayTitle(v)}
                    </span>
                    <span className="mt-1 block text-xs text-stone-500">
                      {v.category} · {new Date(`${v.publishedAt}T12:00:00`).getFullYear()}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="mt-14 text-center">
          <a
            href={YOUTUBE_CHANNEL.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition hover:border-[#d9b56d] hover:text-[#e7c881]"
          >
            See everything on the channel <ExternalLink className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
