import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Film,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Sparkles,
  Image as ImageIcon,
  Clock,
  HardDrive,
  Layers,
} from 'lucide-react';
import { ShortSeries, ShortSeriesEpisode, ShortSeriesGenre } from '../types';
import { WalletApiService } from '../services/walletApi';
import { ANDROID_VIDEO_ACCEPT, isVideoFile } from '../utils/mediaAudioSync';

interface QueuedEpisodeDraft {
  tempId: string;
  episodeNumber: number;
  title: string;
  durationLabel: string;
  durationSec: number;
  fileSizeMb: number;
  videoUrl: string;
  thumbnailUrl: string;
  fileName: string;
}

interface BulkSeriesUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingSeries: ShortSeries[];
  initialTargetSeriesId?: string | null;
  currentUser: { username: string; name: string; avatarUrl?: string };
  onSeriesCreated: (series: ShortSeries) => void;
  onEpisodesAppended: (seriesId: string, newEpisodes: ShortSeriesEpisode[]) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

const GENRES: ShortSeriesGenre[] = [
  'Romantic Drama',
  'CEO & Billionaire',
  'Thriller & Crime',
  'Family & Sanskar',
  'Horror & Mystery',
  'Comedy',
];

const LANGUAGES = ['Hindi', 'Bhojpuri', 'Punjabi', 'Hinglish', 'South Dubbed', 'Marathi'];

const DEFAULT_POSTERS = [
  '/src/assets/images/series_billionaire_secret_1795789472646.jpg',
  '/src/assets/images/series_crime_thriller_1795789473086.jpg',
  '/src/assets/images/series_royal_family_1795789474042.jpg',
  '/src/assets/images/series_midnight_horror_1795789473369.jpg',
];

const MAX_FILE_MB = 2048; // 500MB+ / 2GB per episode

export const BulkSeriesUploadModal: React.FC<BulkSeriesUploadModalProps> = ({
  isOpen,
  onClose,
  existingSeries,
  initialTargetSeriesId = null,
  currentUser,
  onSeriesCreated,
  onEpisodesAppended,
  onToast,
}) => {
  const [uploadTarget, setUploadTarget] = useState<'new' | 'existing'>(
    initialTargetSeriesId ? 'existing' : 'new'
  );
  const [selectedExistingId, setSelectedExistingId] = useState<string>(
    initialTargetSeriesId || existingSeries[0]?.id || ''
  );

  // Series Metadata
  const [title, setTitle] = useState('');
  const [hindiTitle, setHindiTitle] = useState('');
  const [genre, setGenre] = useState<ShortSeriesGenre>('Romantic Drama');
  const [language, setLanguage] = useState('Hindi');
  const [description, setDescription] = useState('');
  const [posterUrl, setPosterUrl] = useState(DEFAULT_POSTERS[0]);
  const [episodePrefix, setEpisodePrefix] = useState('Episode');

  // Batch Queue (supports 50-60+ videos in one shot!)
  const [queuedEpisodes, setQueuedEpisodes] = useState<QueuedEpisodeDraft[]>([]);
  const [isProbing, setIsProbing] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishProgress, setPublishProgress] = useState(0);

  const multiVideoInputRef = useRef<HTMLInputElement>(null);
  const posterInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const targetSeriesObj = existingSeries.find((s) => s.id === selectedExistingId);
  const baseEpisodeNumber =
    uploadTarget === 'existing' && targetSeriesObj ? targetSeriesObj.episodes.length + 1 : 1;

  const formatDuration = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const probeVideoMetadata = (file: File): Promise<{ durationSec: number; durationLabel: string }> => {
    return new Promise((resolve) => {
      const url = URL.createObjectURL(file);
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      const timer = setTimeout(() => {
        resolve({ durationSec: 120, durationLabel: '2:00' });
      }, 2500);
      vid.onloadedmetadata = () => {
        clearTimeout(timer);
        const sec = Math.max(5, Math.round(vid.duration || 120));
        resolve({ durationSec: sec, durationLabel: formatDuration(sec) });
      };
      vid.onerror = () => {
        clearTimeout(timer);
        resolve({ durationSec: 120, durationLabel: '2:00' });
      };
      vid.src = url;
    });
  };

  const handleBatchFilesSelected = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    setIsProbing(true);
    const files = Array.from(fileList)
      .filter((f) => isVideoFile(f))
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

    if (files.length === 0) {
      setIsProbing(false);
      onToast('कृपया केवल वीडियो फ़ाइलें चुनें (MP4, MOV, WebM, MKV, 3GP, M4V)', 'error');
      return;
    }

    const oversized: string[] = [];
    const validFiles = files.filter((f) => {
      const mb = f.size / (1024 * 1024);
      if (mb > MAX_FILE_MB) {
        oversized.push(`${f.name} (${mb.toFixed(0)} MB)`);
        return false;
      }
      return true;
    });

    if (oversized.length > 0) {
      onToast(`Skipped ${oversized.length} files over 2 GB limit`, 'error');
    }

    const currentLen = queuedEpisodes.length;
    const drafts: QueuedEpisodeDraft[] = [];

    for (let i = 0; i < validFiles.length; i++) {
      const file = validFiles[i];
      const epNum = baseEpisodeNumber + currentLen + i;
      const mb = Number((file.size / (1024 * 1024)).toFixed(1));
      const objectUrl = URL.createObjectURL(file);
      const { durationSec, durationLabel } = await probeVideoMetadata(file);
      const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();

      drafts.push({
        tempId: `draft_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 6)}`,
        episodeNumber: epNum,
        title: cleanName ? `${episodePrefix} ${epNum} · ${cleanName}` : `${episodePrefix} ${epNum}`,
        durationLabel,
        durationSec,
        fileSizeMb: mb,
        videoUrl: objectUrl,
        thumbnailUrl: uploadTarget === 'existing' && targetSeriesObj ? targetSeriesObj.posterUrl : posterUrl,
        fileName: file.name,
      });
    }

    setQueuedEpisodes((prev) => [...prev, ...drafts]);
    setIsProbing(false);
    onToast(`एक साथ ${drafts.length} वीडियो कतार में जोड़े गए! (कुल ${currentLen + drafts.length} एपिसोड)`, 'success');
  };

  const handlePosterUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setPosterUrl(url);
    onToast('Series cover poster updated!', 'success');
  };

  const renumberEpisodes = (list: QueuedEpisodeDraft[]) =>
    list.map((ep, idx) => ({
      ...ep,
      episodeNumber: baseEpisodeNumber + idx,
    }));

  const handleMoveEpisode = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= queuedEpisodes.length) return;
    const copy = [...queuedEpisodes];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setQueuedEpisodes(renumberEpisodes(copy));
  };

  const handleRemoveEpisode = (idx: number) => {
    setQueuedEpisodes((prev) => renumberEpisodes(prev.filter((_, i) => i !== idx)));
  };

  const handleApplyBatchNaming = () => {
    setQueuedEpisodes((prev) =>
      prev.map((ep, idx) => ({
        ...ep,
        episodeNumber: baseEpisodeNumber + idx,
        title: `${episodePrefix.trim() || 'Episode'} ${baseEpisodeNumber + idx}`,
      }))
    );
    onToast(`Renamed ${queuedEpisodes.length} episodes automatically!`, 'info');
  };

  const handlePublishBatch = async () => {
    if (uploadTarget === 'new' && !title.trim()) {
      onToast('कृपया Short Series का नाम लिखें!', 'error');
      return;
    }
    if (queuedEpisodes.length === 0) {
      onToast('कृपया कम से कम 1 (या 50–60) वीडियो एक साथ चुनें!', 'error');
      return;
    }

    setIsPublishing(true);
    setPublishProgress(20);

    const formattedEpisodes: ShortSeriesEpisode[] = queuedEpisodes.map((ep, idx) => ({
      id: `ep_${Date.now()}_${idx + 1}`,
      episodeNumber: baseEpisodeNumber + idx,
      title: ep.title.trim() || `Episode ${baseEpisodeNumber + idx}`,
      durationLabel: ep.durationLabel,
      durationSec: ep.durationSec,
      videoUrl: ep.videoUrl,
      thumbnailUrl: ep.thumbnailUrl || posterUrl,
      views: 0,
      likes: 0,
      fileSizeMb: ep.fileSizeMb,
    }));

    setPublishProgress(65);

    if (uploadTarget === 'new') {
      const payload = {
        id: `series_${Date.now()}`,
        title: title.trim(),
        hindiTitle: hindiTitle.trim() || undefined,
        genre,
        language,
        description:
          description.trim() ||
          `${formattedEpisodes.length} Episodes Vertical Short Series (${genre}) — Kuku TV / Story TV style.`,
        posterUrl,
        creatorHandle: currentUser.username,
        creatorName: currentUser.name,
        episodes: formattedEpisodes,
      };

      const res = await WalletApiService.createBulkShortSeries(payload);
      setPublishProgress(100);

      const finalSeries: ShortSeries = res.series || {
        ...payload,
        totalEpisodes: formattedEpisodes.length,
        totalViews: 0,
        rating: '4.9',
        isNew: true,
        isHot: formattedEpisodes.length >= 20,
        createdAt: Date.now(),
      };

      onSeriesCreated(finalSeries);
      onToast(
        `🎉 "${finalSeries.title}" (${finalSeries.totalEpisodes} Episodes) एक साथ पब्लिश हो गई!`,
        'coin'
      );
      setIsPublishing(false);
      onClose();
    } else if (targetSeriesObj) {
      await WalletApiService.appendBulkSeriesEpisodes(targetSeriesObj.id, {
        seriesTitle: targetSeriesObj.title,
        genre: targetSeriesObj.genre,
        startEpisodeNumber: baseEpisodeNumber,
        episodes: formattedEpisodes,
      });
      setPublishProgress(100);
      onEpisodesAppended(targetSeriesObj.id, formattedEpisodes);
      onToast(
        `🎉 ${formattedEpisodes.length} नए एपिसोड "${targetSeriesObj.title}" में जोड़े गए!`,
        'coin'
      );
      setIsPublishing(false);
      onClose();
    }
  };

  const totalBatchMb = queuedEpisodes.reduce((acc, ep) => acc + ep.fileSizeMb, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-2xl bg-[#110820] border border-purple-800/60 rounded-t-3xl sm:rounded-3xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-purple-900/50 flex items-center justify-between bg-[#160b29]">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-white">
              Short Series Bulk Upload Studio
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              एक ही बार में 50–60+ वीडियो एपिसोड अपलोड करें · Kuku TV / Story TV Style
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 flex items-center justify-center cursor-pointer"
            aria-label="Close bulk series uploader"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Segmented Mode Control */}
          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#1b0e33] rounded-xl border border-purple-900/40">
            <button
              type="button"
              onClick={() => setUploadTarget('new')}
              className={`min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                uploadTarget === 'new'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Create New Series (50–60 Ep)
            </button>
            <button
              type="button"
              onClick={() => setUploadTarget('existing')}
              disabled={existingSeries.length === 0}
              className={`min-h-[44px] rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                uploadTarget === 'existing'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              Add Episodes to Existing
            </button>
          </div>

          {uploadTarget === 'new' ? (
            <div className="space-y-4">
              {/* Cover Poster + Title/Genre */}
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="w-28 sm:w-32 shrink-0 mx-auto sm:mx-0 space-y-2">
                  <div className="aspect-[3/4] rounded-2xl overflow-hidden border border-purple-700/50 bg-[#1a0d30] relative">
                    <img
                      src={posterUrl}
                      alt="Series poster preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    ref={posterInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePosterUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => posterInputRef.current?.click()}
                    className="w-full py-2 px-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Cover Photo</span>
                  </button>
                  <div className="grid grid-cols-4 gap-1">
                    {DEFAULT_POSTERS.map((p, idx) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPosterUrl(p)}
                        className={`aspect-[3/4] rounded-md overflow-hidden border cursor-pointer ${
                          posterUrl === p ? 'border-[#ff167f] ring-1 ring-[#ff167f]' : 'border-white/10 opacity-70'
                        }`}
                        title={`Preset poster ${idx + 1}`}
                      >
                        <img src={p} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex-1 space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">
                      Series Title (English / Hinglish) *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Raaz-e-Mohabbat / Billionaire's Bride"
                      className="w-full bg-[#1a0e31] border border-purple-800/50 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">
                      Hindi Subtitle (Optional)
                    </label>
                    <input
                      type="text"
                      value={hindiTitle}
                      onChange={(e) => setHindiTitle(e.target.value)}
                      placeholder="जैसे: राज़-ए-मोहब्बत (60 एपिसोड)"
                      className="w-full bg-[#1a0e31] border border-purple-800/50 rounded-xl px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="text-xs font-semibold text-zinc-300 block mb-1">
                        Drama Genre
                      </label>
                      <select
                        value={genre}
                        onChange={(e) => setGenre(e.target.value as ShortSeriesGenre)}
                        className="w-full bg-[#1a0e31] border border-purple-800/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                      >
                        {GENRES.map((g) => (
                          <option key={g} value={g}>
                            {g}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-zinc-300 block mb-1">
                        Language
                      </label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-[#1a0e31] border border-purple-800/50 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                      >
                        {LANGUAGES.map((l) => (
                          <option key={l} value={l}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-zinc-300 block mb-1">
                      Story Synopsis
                    </label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="कहानी के बारे में संक्षिप्त विवरण लिखें..."
                      className="w-full bg-[#1a0e31] border border-purple-800/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] resize-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-zinc-300 block mb-1.5">
                Select Existing Short Series
              </label>
              <select
                value={selectedExistingId}
                onChange={(e) => setSelectedExistingId(e.target.value)}
                className="w-full bg-[#1a0e31] border border-purple-800/50 rounded-xl px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#ff167f]"
              >
                {existingSeries.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.episodes.length} Episodes · {s.genre})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Multi-Video Dropzone (50-60+ files at once) */}
          <div
            onClick={() => multiVideoInputRef.current?.click()}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              handleBatchFilesSelected(e.dataTransfer.files);
            }}
            className="p-5 rounded-2xl border-2 border-dashed border-[#ff167f]/55 bg-[#170b2b] hover:border-[#ff167f] transition-colors cursor-pointer text-center space-y-2"
          >
            <input
              ref={multiVideoInputRef}
              type="file"
              multiple
              accept={ANDROID_VIDEO_ACCEPT}
              onChange={(e) => {
                handleBatchFilesSelected(e.target.files);
                e.target.value = '';
              }}
              className="hidden"
            />
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] mx-auto flex items-center justify-center text-white shadow-lg">
              <Upload className="w-6 h-6" />
            </div>
            <div className="text-sm font-bold text-white">
              {isProbing
                ? 'Reading video files & durations...'
                : 'एक साथ 50–60 वीडियो चुनें (Select Multiple Videos)'}
            </div>
            <p className="text-xs text-zinc-400 max-w-md mx-auto">
              अपने फ़ोन या कंप्यूटर की गैलरी से 50, 60 या उससे ज़्यादा वीडियो एक साथ सेलेक्ट करें · 500 MB+ / 2 GB per video · Auto Ep 1 → Ep 60 numbering
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-pink-300">
                <Plus className="w-4 h-4" />
                Choose 1 to 60+ Videos Together
              </span>
            </div>
          </div>

          {/* Batch Controls + Queue List */}
          {queuedEpisodes.length > 0 && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-purple-900/40">
                <div className="text-xs text-zinc-300 font-medium tabular-nums">
                  <strong className="text-white">{queuedEpisodes.length}</strong> Episodes Ready
                  <span aria-hidden="true"> · </span>
                  <span>{totalBatchMb.toFixed(1)} MB Total</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={episodePrefix}
                    onChange={(e) => setEpisodePrefix(e.target.value)}
                    placeholder="Prefix e.g. Episode"
                    className="w-28 bg-[#1a0e31] border border-purple-800/50 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyBatchNaming}
                    className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                  >
                    Auto-Number
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueuedEpisodes([])}
                    className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-xs font-semibold text-rose-300 cursor-pointer whitespace-nowrap"
                  >
                    Clear All
                  </button>
                </div>
              </div>

              <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                {queuedEpisodes.map((ep, idx) => (
                  <div
                    key={ep.tempId}
                    className="flex items-center gap-2.5 p-2.5 rounded-xl bg-[#180c2c] border border-purple-900/40"
                  >
                    <div className="w-9 h-9 rounded-lg bg-[#261344] text-pink-300 font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                      #{baseEpisodeNumber + idx}
                    </div>

                    <div className="flex-1 min-w-0 space-y-1">
                      <input
                        type="text"
                        value={ep.title}
                        onChange={(e) => {
                          const val = e.target.value;
                          setQueuedEpisodes((prev) =>
                            prev.map((item, i) => (i === idx ? { ...item, title: val } : item))
                          );
                        }}
                        className="w-full bg-transparent border-b border-transparent focus:border-pink-500 text-xs font-semibold text-white focus:outline-none truncate"
                      />
                      <div className="flex items-center gap-2 text-[11px] text-zinc-400 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {ep.durationLabel}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1">
                          <HardDrive className="w-3 h-3" /> {ep.fileSizeMb} MB
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{ep.fileName}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveEpisode(idx, -1)}
                        disabled={idx === 0}
                        className="p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        aria-label="Move up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveEpisode(idx, 1)}
                        disabled={idx === queuedEpisodes.length - 1}
                        className="p-2 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
                        aria-label="Move down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveEpisode(idx)}
                        className="p-2 rounded-lg hover:bg-rose-500/20 text-rose-400 cursor-pointer"
                        aria-label="Remove episode"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {isPublishing && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs text-pink-300 font-semibold">
                <span>Publishing {queuedEpisodes.length} episodes in batch...</span>
                <span className="tabular-nums">{publishProgress}%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] transition-all duration-300"
                  style={{ width: `${publishProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer CTA */}
        <div className="px-5 py-4 border-t border-purple-900/50 bg-[#140926] flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 min-h-[44px] rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isPublishing || isProbing || queuedEpisodes.length === 0}
            onClick={handlePublishBatch}
            className="flex-1 min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 shadow-lg disabled:opacity-40 cursor-pointer"
          >
            <Layers className="w-4 h-4" />
            <span>
              {isPublishing
                ? 'Publishing Batch...'
                : `Publish ${queuedEpisodes.length} Episodes Now`}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
