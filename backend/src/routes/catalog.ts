import { Router } from "express";
import { z } from "zod";
import type { Album, Track, Genre } from "../models/catalog";
import { requireAuth, requireRole } from "../lib/jwt";

export const catalogRouter = Router();

// In-memory stores – to be replaced with DB
const genres: Genre[] = [
  { id: "1", name: "Marrabenta" },
  { id: "2", name: "Pandza" },
  { id: "3", name: "Hip Hop" },
  { id: "4", name: "Gospel" },
  { id: "5", name: "Afropop" },
  { id: "6", name: "Jazz" },
  { id: "7", name: "R&B" },
  { id: "8", name: "Reggae" }
];

const albums: Album[] = [
  {
    id: "1",
    artistId: "1",
    title: "Som de Maputo",
    coverImageUrl: undefined,
    description: "Coleção de sons urbanos moçambicanos.",
    price: 250,
    isPaid: true,
    isPromotional: false,
    allowDownload: true,
    status: "published",
    releaseDate: new Date(),
    createdAt: new Date()
  },
  {
    id: "2",
    artistId: "1",
    title: "Noites de Inhambane",
    coverImageUrl: undefined,
    description: "Álbum promocional com sons do litoral moçambicano.",
    price: 0,
    isPaid: false,
    isPromotional: true,
    allowDownload: false,
    status: "published",
    releaseDate: new Date(),
    createdAt: new Date()
  }
];

const tracks: Track[] = [
  {
    id: "t1",
    albumId: "1",
    title: "Noite na Baixa",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
    durationSeconds: 210,
    genreId: "3",
    isSingle: true,
    isPreviewOnly: false,
    sampleDurationSeconds: 45,
    producerCredits: "Prod. MozBeats",
    authorCredits: "Artista X",
    trackNumber: 1,
    createdAt: new Date()
  },
  {
    id: "t2",
    albumId: "1",
    title: "Marés de Maputo (Pré-lançamento)",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3",
    durationSeconds: 180,
    genreId: "1",
    isSingle: true,
    isPreviewOnly: true,
    sampleDurationSeconds: 30,
    producerCredits: "Prod. Y",
    authorCredits: "Artista X",
    trackNumber: 2,
    createdAt: new Date()
  },
  {
    id: "t3",
    albumId: "2",
    title: "Brisa do Índico",
    audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3",
    durationSeconds: 195,
    genreId: "1",
    isSingle: false,
    isPreviewOnly: true,
    sampleDurationSeconds: 30,
    producerCredits: "Prod. Matola",
    authorCredits: "Artista X",
    trackNumber: 1,
    createdAt: new Date()
  }
];

export { tracks };

const albumSchema = z.object({
  title: z.string().min(2),
  artistId: z.string().min(1),
  coverImageUrl: z.string().url().optional(),
  description: z.string().optional(),
  price: z.number().nonnegative(),
  isPaid: z.boolean(),
  isPromotional: z.boolean(),
  allowDownload: z.boolean()
});

const trackSchema = z.object({
  albumId: z.string().min(1),
  title: z.string().min(2),
  audioUrl: z.string().url(),
  durationSeconds: z.number().positive(),
  genreId: z.string().optional(),
  isSingle: z.boolean().default(false),
  isPreviewOnly: z.boolean().default(false),
  sampleDurationSeconds: z.number().positive().optional(),
  producerCredits: z.string().optional(),
  authorCredits: z.string().optional(),
  trackNumber: z.number().int().positive()
});

catalogRouter.get("/genres", (_req, res) => {
  res.json(genres);
});

catalogRouter.get("/albums", (_req, res) => {
  const published = albums.filter((a) => a.status === "published");
  res.json(published);
});

catalogRouter.get("/albums/:id", (req, res) => {
  const album = albums.find((a) => a.id === req.params.id);
  if (!album) {
    return res.status(404).json({ error: "Álbum não encontrado" });
  }
  const albumTracks = tracks.filter((t) => t.albumId === album.id);
  return res.json({ album, tracks: albumTracks });
});

catalogRouter.post("/albums", requireAuth, requireRole("artist", "admin"), (req, res) => {
  const parsed = albumSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.format() });
  }

  const data = parsed.data;
  const album: Album = {
    id: String(albums.length + 1),
    artistId: req.user!.sub,
    title: data.title,
    coverImageUrl: data.coverImageUrl,
    description: data.description,
    price: data.price,
    isPaid: data.isPaid,
    isPromotional: data.isPromotional,
    allowDownload: data.allowDownload,
    status: "published",
    releaseDate: new Date(),
    createdAt: new Date()
  };

  albums.push(album);
  return res.status(201).json(album);
});

catalogRouter.post("/tracks", requireAuth, requireRole("artist", "admin"), (req, res) => {
  const parsed = trackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.format() });
  }

  const data = parsed.data;
  const track: Track = {
    id: `t${tracks.length + 1}`,
    albumId: data.albumId,
    title: data.title,
    audioUrl: data.audioUrl,
    durationSeconds: data.durationSeconds,
    genreId: data.genreId,
    isSingle: data.isSingle,
    isPreviewOnly: data.isPreviewOnly,
    sampleDurationSeconds: data.sampleDurationSeconds,
    producerCredits: data.producerCredits,
    authorCredits: data.authorCredits,
    trackNumber: data.trackNumber,
    createdAt: new Date()
  };

  tracks.push(track);
  return res.status(201).json(track);
});
