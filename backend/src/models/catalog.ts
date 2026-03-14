export interface Genre {
  id: string;
  name: string;
}

export type AlbumStatus = "draft" | "published";

export interface Album {
  id: string;
  artistId: string;
  title: string;
  coverImageUrl?: string;
  description?: string;
  price: number;
  isPaid: boolean;
  isPromotional: boolean;
  allowDownload: boolean;
  status: AlbumStatus;
  releaseDate?: Date;
  createdAt: Date;
}

export interface Track {
  id: string;
  albumId: string;
  title: string;
  audioUrl: string;
  durationSeconds: number;
  genreId?: string;
  isSingle: boolean;
  isPreviewOnly: boolean;
  sampleDurationSeconds?: number;
  producerCredits?: string;
  authorCredits?: string;
  trackNumber: number;
  createdAt: Date;
}

