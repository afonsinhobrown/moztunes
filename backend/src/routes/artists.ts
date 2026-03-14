import { Router } from "express";
import { z } from "zod";
import type { Artist } from "../models/artist";

export const artistsRouter = Router();

const createArtistSchema = z.object({
  stageName: z.string().min(2),
  bio: z.string().max(2000).optional(),
  coverImageUrl: z.string().url().optional(),
  monetizationUnderstood: z.boolean().default(true)
});

// In-memory artists store for now
const artists: Artist[] = [];

artistsRouter.get("/", (_req, res) => {
  const publicArtists = artists.filter((a) => a.status === "approved");
  res.json(publicArtists);
});

artistsRouter.post("/", (req, res) => {
  const parsed = createArtistSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: parsed.error.format() });
  }

  const data = parsed.data;

  const artist: Artist = {
    id: String(artists.length + 1),
    stageName: data.stageName,
    bio: data.bio,
    coverImageUrl: data.coverImageUrl,
    monetizationUnderstood: data.monetizationUnderstood,
    status: "pending",
    createdAt: new Date()
  };

  artists.push(artist);

  return res.status(201).json(artist);
});

