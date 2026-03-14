export type ArtistStatus = "pending" | "approved" | "rejected";

export interface Artist {
  id: string; // same as user id
  stageName: string;
  bio?: string;
  coverImageUrl?: string;
  status: ArtistStatus;
  monetizationUnderstood: boolean;
  createdAt: Date;
}

