import { Router } from "express";
import type { Track } from "../models/catalog";
import { tracks } from "./catalog";
import { hasPurchase } from "./orders";

export const playbackRouter = Router();

playbackRouter.get("/tracks/:id/stream", (req, res) => {
  const userId = req.query.userId as string | undefined;
  const trackId = req.params.id;

  const track = (tracks as Track[]).find((t) => t.id === trackId);
  if (!track) {
    return res.status(404).json({ error: "Faixa não encontrada" });
  }

  const albumId = track.albumId;

  const userHasAlbum = userId ? hasPurchase(userId, "album", albumId) : false;
  const userHasTrack = userId ? hasPurchase(userId, "track", trackId) : false;

  const canPlayFull = !track.isPreviewOnly && (userHasAlbum || userHasTrack);

  if (canPlayFull) {
    return res.json({
      mode: "full",
      url: track.audioUrl,
      durationSeconds: track.durationSeconds
    });
  }

  const sampleDuration = track.sampleDurationSeconds ?? 30;

  return res.json({
    mode: "sample",
    url: track.audioUrl,
    sampleDurationSeconds: sampleDuration,
    durationSeconds: track.durationSeconds
  });
});
