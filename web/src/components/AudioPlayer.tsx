import { useRef, useState, useEffect, useCallback } from "react";

interface PlayerProps {
  trackId: string;
  trackTitle: string;
  albumTitle: string;
  userId?: string;
  onClose: () => void;
}

interface StreamResponse {
  mode: "full" | "sample";
  url: string;
  sampleDurationSeconds?: number;
  durationSeconds?: number;
}

const API = "http://localhost:4000/api";

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function AudioPlayer({ trackId, trackTitle, albumTitle, userId, onClose }: PlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [streamData, setStreamData] = useState<StreamResponse | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const maxDuration = streamData?.sampleDurationSeconds;

  useEffect(() => {
    setIsLoading(true);
    setError(null);
    const params = userId ? `?userId=${userId}` : "";
    fetch(`${API}/playback/tracks/${trackId}/stream${params}`)
      .then((r) => r.json())
      .then((data: StreamResponse) => {
        setStreamData(data);
        setIsLoading(false);
      })
      .catch(() => {
        setError("Não foi possível carregar a faixa.");
        setIsLoading(false);
      });
  }, [trackId, userId]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !streamData) return;
    audio.src = streamData.url;
    audio.volume = volume;
    audio.play().then(() => setIsPlaying(true)).catch(() => {});
  }, [streamData]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
      if (maxDuration && audio.currentTime >= maxDuration) {
        audio.pause();
        audio.currentTime = maxDuration;
        setIsPlaying(false);
      }
    };
    const onDurationChange = () => setDuration(audio.duration);
    const onEnded = () => setIsPlaying(false);

    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("ended", onEnded);

    return () => {
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("ended", onEnded);
    };
  }, [maxDuration]);

  const togglePlay = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
    } else {
      if (maxDuration && audio.currentTime >= maxDuration) {
        audio.currentTime = 0;
      }
      audio.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  }, [isPlaying, maxDuration]);

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const val = Number(e.target.value);
    const limit = maxDuration ?? duration;
    const seekTo = Math.min(val, limit);
    audio.currentTime = seekTo;
    setCurrentTime(seekTo);
  };

  const handleVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = Number(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
    setIsMuted(v === 0);
  };

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const newMuted = !isMuted;
    setIsMuted(newMuted);
    audio.volume = newMuted ? 0 : volume;
  };

  const displayDuration = maxDuration ?? duration;
  const progress = displayDuration > 0 ? (currentTime / displayDuration) * 100 : 0;

  return (
    <div className="player-bar">
      <audio ref={audioRef} preload="auto" />
      <div className="player-track-info">
        <div className="player-track-name">{trackTitle}</div>
        <div className="player-album-name">{albumTitle}</div>
        {streamData?.mode === "sample" && (
          <span className="player-sample-badge">Amostra {streamData.sampleDurationSeconds}s</span>
        )}
      </div>
      <div className="player-controls">
        <button id="player-play-pause" className="player-play-btn" onClick={togglePlay} disabled={isLoading || !!error}>
          {isLoading ? "⟳" : error ? "✕" : isPlaying ? "⏸" : "▶"}
        </button>
        <div className="player-timeline">
          <span className="player-time">{formatTime(currentTime)}</span>
          <input
            id="player-seek"
            type="range"
            className="player-seek"
            min={0}
            max={displayDuration || 100}
            step={0.5}
            value={currentTime}
            onChange={handleSeek}
          />
          <span className="player-time">{formatTime(displayDuration)}</span>
        </div>
        {error && <span className="player-error">{error}</span>}
      </div>
      <div className="player-volume">
        <button className="vol-btn" onClick={toggleMute}>
          {isMuted || volume === 0 ? "🔇" : volume < 0.5 ? "🔉" : "🔊"}
        </button>
        <input
          id="player-volume"
          type="range"
          className="player-vol-slider"
          min={0}
          max={1}
          step={0.05}
          value={isMuted ? 0 : volume}
          onChange={handleVolume}
        />
        <button id="player-close" className="player-close-btn" onClick={onClose}>✕</button>
      </div>
    </div>
  );
}
