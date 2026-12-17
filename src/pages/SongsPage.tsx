import { useMemo, useState } from 'react';
import { ExternalLink, Music, Play, Search } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { getSiteTexts } from '../i18n/translations';
import { SongArtwork, SongPlayerModal } from '../components/SongPlayerModal';
import { isSafeUrl } from '../services/cmsService';
import type { Language, SongItem } from '../types/cms';

export function SongsPage({ lang }: { lang: Language }) {
  const { cms } = useAppContext();
  const texts = getSiteTexts(cms.translations, lang);
  const t = texts.songs;

  const [search, setSearch] = useState('');
  const [activeSong, setActiveSong] = useState<SongItem | null>(null);

  const songsList = useMemo(() => {
    const base = cms.songs || [];
    const q = search.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (s) =>
        s.title.en.toLowerCase().includes(q) ||
        s.title.th.toLowerCase().includes(q) ||
        s.artist.en.toLowerCase().includes(q) ||
        s.artist.th.toLowerCase().includes(q) ||
        s.projectLabel.en.toLowerCase().includes(q) ||
        s.projectLabel.th.toLowerCase().includes(q) ||
        s.releaseYear.includes(q)
    );
  }, [cms.songs, search]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <header className="space-y-5">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#4E89B4]">
            <Music className="w-4 h-4" aria-hidden="true" />
            <span>{texts.categories.music}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-[#24435A]">
            {t.pageTitle}
          </h1>
          <p className="text-sm sm:text-base text-[#6C869B]">{t.pageSubtitle}</p>
        </div>

        <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl p-4">
          <div className="relative max-w-md">
            <Search
              className="w-4 h-4 text-[#8294A5] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.searchPlaceholder}
              className="w-full pl-10 pr-4 py-2.5 min-h-[44px] text-sm rounded-xl bg-[#F5F9FC] border border-[#DCEEFF] text-[#24435A] placeholder:text-[#8294A5] focus:outline-2 focus:outline-[#7897B2]"
            />
          </div>
        </div>
      </header>

      {songsList.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-3xl p-12 text-center text-sm text-[#6C869B]">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {songsList.map((song) => (
            <article
              key={song.id}
              className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[#66A4D4] transition-colors shadow-xs"
            >
              <div>
                <button
                  type="button"
                  onClick={() => setActiveSong(song)}
                  className="block w-full text-left cursor-pointer"
                >
                  <SongArtwork song={song} lang={lang} />
                </button>
                <div className="p-6 space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#5D8FB5] font-medium">
                    <span>{song.projectLabel[lang]}</span>
                    {song.releaseYear && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{song.releaseYear}</span>
                      </>
                    )}
                  </div>
                  <h2 className="text-lg font-semibold text-[#24435A] leading-snug">
                    {song.title[lang]}
                  </h2>
                  <p className="text-xs font-medium text-[#4A8F79]">{song.artist[lang]}</p>
                  {song.note[lang] && (
                    <p className="text-sm text-[#6C869B] line-clamp-3 leading-relaxed">
                      {song.note[lang]}
                    </p>
                  )}
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-[#F0F7FC] flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveSong(song)}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-xs font-semibold text-[#1D3E53] hover:from-[#B9DCFE] hover:to-[#BCECD7] active:scale-[0.98] transition-all cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.listenWatch}</span>
                </button>
                {isSafeUrl(song.spotifyUrl) && (
                  <a
                    href={song.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1 px-3 py-2 min-h-[44px] rounded-xl bg-[#EAF8F0] border border-[#C6EDD9] text-xs font-medium text-[#24435A] hover:bg-[#D5F3E5] active:scale-[0.98] transition-all"
                  >
                    <span>{t.listenSpotify}</span>
                    <ExternalLink className="w-3 h-3" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {activeSong && (
        <SongPlayerModal
          song={activeSong}
          lang={lang}
          t={texts}
          onClose={() => setActiveSong(null)}
        />
      )}
    </div>
  );
}
