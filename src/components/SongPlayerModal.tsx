import { Disc3, ExternalLink, Play, X } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { isSafeUrl } from '../services/cmsService';
import type { ResolvedSiteTexts } from '../i18n/translations';
import type { Language, SongItem } from '../types/cms';

export function extractYouTubeVideoId(rawUrl: string): string | null {
  if (!isSafeUrl(rawUrl)) return null;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
    let candidate = '';
    if (host === 'youtu.be') {
      candidate = parsed.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (parsed.pathname === '/watch') {
        candidate = parsed.searchParams.get('v') || '';
      } else if (parsed.pathname.startsWith('/embed/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      } else if (parsed.pathname.startsWith('/shorts/')) {
        candidate = parsed.pathname.split('/')[2] || '';
      }
    }
    return /^[a-zA-Z0-9_-]{11}$/.test(candidate) ? candidate : null;
  } catch {
    return null;
  }
}

export function SongArtwork({
  song,
  lang,
}: {
  song: SongItem;
  lang: Language;
}) {
  if (song.coverImage) {
    return (
      <div className="bg-[#F5F9FC] overflow-hidden">
        <SafeImage
          src={song.coverImage}
          alt={song.title[lang]}
          className="w-full h-auto block"
          fallbackTitle={song.title[lang]}
        />
      </div>
    );
  }

  return (
    <div className="aspect-[16/10] bg-gradient-to-br from-[#CBE6FF] via-[#EAF6FF] to-[#CEF2E2] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden">
      <div className="w-16 h-16 rounded-2xl bg-[#FFFFFF]/90 border border-[#96C8EE] flex items-center justify-center shadow-xs mb-3">
        <Disc3 className="w-8 h-8 text-[#3E7CA6]" aria-hidden="true" />
      </div>
      <div className="text-xs font-semibold text-[#1D3E53] line-clamp-1">
        {song.projectLabel[lang] || song.artist[lang]}
      </div>
    </div>
  );
}

export function SongPlayerModal({
  song,
  lang,
  t,
  onClose,
}: {
  song: SongItem;
  lang: Language;
  t: ResolvedSiteTexts;
  onClose: () => void;
}) {
  const videoId = extractYouTubeVideoId(song.youtubeUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#24435A]/45 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-[#FFFFFF] border border-[#CBE6FA] rounded-3xl max-w-2xl w-full overflow-hidden shadow-xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative bg-[#F5F9FC]">
          {videoId ? (
            <div className="aspect-video w-full bg-[#10141B]">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${videoId}`}
                title={song.title[lang]}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : (
            <SongArtwork song={song} lang={lang} />
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="absolute top-3 right-3 w-11 h-11 rounded-xl bg-[#FFFFFF]/95 border border-[#CBE6FA] text-[#24435A] flex items-center justify-center hover:bg-[#FFFFFF] active:scale-[0.96] cursor-pointer shadow-xs"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5D8FB5] font-medium">
              <span>{song.projectLabel[lang]}</span>
              {song.releaseYear && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{song.releaseYear}</span>
                </>
              )}
            </div>
            <h3 className="text-2xl font-semibold text-[#24435A]">{song.title[lang]}</h3>
            <p className="text-sm font-medium text-[#4A8F79]">{song.artist[lang]}</p>
          </div>

          {song.note[lang] && (
            <div className="p-4 rounded-2xl bg-[#F5FAFF] border border-[#DCEEFF] space-y-1.5">
              <div className="text-xs font-semibold text-[#4E89B4]">{t.songs.lyricsNotes}</div>
              <p className="text-sm text-[#24435A] leading-relaxed whitespace-pre-line">
                {song.note[lang]}
              </p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 pt-2">
            {isSafeUrl(song.youtubeUrl) && (
              <a
                href={song.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-gradient-to-r from-[#CBE6FF] to-[#CEF2E2] border border-[#96C8EE] text-xs font-semibold text-[#1D3E53] hover:from-[#B9DCFE] hover:to-[#BCECD7] active:scale-[0.98] transition-all"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.songs.watchYouTube}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {isSafeUrl(song.spotifyUrl) && (
              <a
                href={song.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EAF8F0] border border-[#C6EDD9] text-xs font-semibold text-[#24435A] hover:bg-[#D5F3E5] active:scale-[0.98] transition-all"
              >
                <span>{t.songs.listenSpotify}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
            {isSafeUrl(song.appleMusicUrl) && (
              <a
                href={song.appleMusicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 min-h-[44px] rounded-xl bg-[#EAF5FF] border border-[#CBE6FA] text-xs font-semibold text-[#24435A] hover:bg-[#DCEEFF] active:scale-[0.98] transition-all"
              >
                <span>{t.songs.listenApple}</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
