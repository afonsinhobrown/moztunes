import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Navbar } from "../components/Navbar";

interface Album {
  id: string;
  title: string;
  artist?: string;
  coverImageUrl?: string;
  price: number;
  isPaid: boolean;
  isPromotional: boolean;
  description?: string;
  genre?: string;
  year?: number;
}

const GENRES = ["Todos", "Marrabenta", "Pandza", "Hip Hop", "Gospel", "Afropop", "Jazz", "R&B", "Reggae", "Kizomba"];

const MOZ_ARTISTS = [
  { id: "1", name: "Stewart Sukuma", genre: "Marrabenta", image: "/artists/artist-1.jpg" },
  { id: "2", name: "Lizha James", genre: "Pandza", image: "/artists/artist-2.jpg" },
  { id: "3", name: "Dama do Bling", genre: "Hip Hop", image: "/artists/artist-3.jpg" },
  { id: "4", name: "Neyma", genre: "Afropop", image: "/artists/artist-4.jpg" },
  { id: "5", name: "Mika Mendes", genre: "Kizomba", image: "/artists/artist-5.jpg" },
  { id: "6", name: "Ghorwane", genre: "Marrabenta", image: "/artists/artist-6.jpg" },
];

const SAMPLE_ALBUMS: Album[] = [
  { id: "1", title: "Xitchuketa Marrabenta", artist: "Stewart Sukuma", price: 250, isPaid: true, isPromotional: false, genre: "Marrabenta", year: 2023, coverImageUrl: "https://picsum.photos/seed/album1/400/400" },
  { id: "2", title: "Pandza Revolution", artist: "Lizha James", price: 200, isPaid: true, isPromotional: false, genre: "Pandza", year: 2024, coverImageUrl: "https://picsum.photos/seed/album2/400/400" },
  { id: "3", title: "Bling City", artist: "Dama do Bling", price: 180, isPaid: true, isPromotional: true, genre: "Hip Hop", year: 2023, coverImageUrl: "https://picsum.photos/seed/album3/400/400" },
  { id: "4", title: "Neyma & Friends", artist: "Neyma", price: 0, isPaid: false, isPromotional: false, genre: "Afropop", year: 2022, coverImageUrl: "https://picsum.photos/seed/album4/400/400" },
  { id: "5", title: "Kizomba Nights", artist: "Mika Mendes", price: 220, isPaid: true, isPromotional: false, genre: "Kizomba", year: 2024, coverImageUrl: "https://picsum.photos/seed/album5/400/400" },
  { id: "6", title: "Ghorwane Live", artist: "Ghorwane", price: 0, isPaid: false, isPromotional: true, genre: "Marrabenta", year: 2021, coverImageUrl: "https://picsum.photos/seed/album6/400/400" },
];

function AlbumCard({ album, size = "default" }: { album: Album; size?: "default" | "large" }) {
  return (
    <Link to={`/albums/${album.id}`} className={`album-card landing-card ${size === "large" ? "album-card--featured" : ""}`}>
      <div className="album-cover">
        {album.coverImageUrl ? (
          <img src={album.coverImageUrl} alt={album.title} loading="lazy" />
        ) : (
          <div className="album-placeholder">{album.title[0]}</div>
        )}
        {album.isPromotional && <span className="badge badge-promo">Promo</span>}
        {!album.isPaid && !album.isPromotional && <span className="badge badge-free">Grátis</span>}
        <div className="album-card-overlay">
          <span className="album-card-play">▶</span>
        </div>
      </div>
      <div className="album-info">
        <h3 className="album-title">{album.title}</h3>
        {album.artist && <p className="album-artist">{album.artist}</p>}
        <p className="album-price">
          {album.isPaid ? `${album.price} MT` : album.isPromotional ? "Amostras" : "Grátis"}
        </p>
      </div>
    </Link>
  );
}

export function HomePage() {
  const [albums, setAlbums] = useState<Album[]>(SAMPLE_ALBUMS);
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState("Todos");

  useEffect(() => {
    axios
      .get("http://localhost:4000/api/catalog/albums")
      .then((res) => {
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          setAlbums(res.data.map((a: any) => ({
            id: a.id,
            title: a.title,
            artist: a.artistName ?? a.artist,
            coverImageUrl: a.coverImageUrl,
            price: a.price ?? 0,
            isPaid: a.isPaid ?? false,
            isPromotional: a.isPromotional ?? false,
            genre: a.genre,
            year: a.year,
          })));
        }
      })
      .catch(() => setAlbums(SAMPLE_ALBUMS));
  }, []);

  const filtered = albums.filter((a) => {
    const matchSearch = !search || a.title.toLowerCase().includes(search.toLowerCase()) || (a.artist ?? "").toLowerCase().includes(search.toLowerCase());
    const matchGenre = activeGenre === "Todos" || (a.genre ?? "") === activeGenre;
    return matchSearch && matchGenre;
  });

  const featured = filtered[0];
  const restFeatured = filtered.slice(1, 5);
  const newReleases = filtered.slice(0, 8);

  return (
    <div className="app-shell landing-page">
      <Navbar />

      <section className="landing-hero">
        <div className="landing-hero-bg" aria-hidden="true" />
        <div className="landing-hero-image" aria-hidden="true">
          <img src="/hero-stage.jpg" alt="" />
        </div>
        <div className="landing-hero-content">
          <h1 className="landing-hero-title">
            A tua música.
            <br />
            <span className="landing-hero-accent">100% Moçambicana.</span>
          </h1>
          <p className="landing-hero-desc">
            Descobre, ouve e compra álbuns dos melhores artistas. Pagamento seguro com M-Pesa e E-Mola.
          </p>
          <div className="landing-hero-search">
            <span className="landing-hero-search-icon" aria-hidden="true">🔍</span>
            <input
              type="search"
              placeholder="Pesquisar álbuns ou artistas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="landing-hero-search-input"
              aria-label="Pesquisar"
            />
          </div>
          <a href="#destaques" className="landing-hero-cta">
            Explorar álbuns
          </a>
        </div>
      </section>

      {featured && (
        <section className="landing-section landing-featured" id="destaques">
          <h2 className="landing-section-title">Em destaque</h2>
          <div className="landing-featured-grid">
            <div className="landing-featured-main">
              <AlbumCard album={featured} size="large" />
            </div>
            <div className="landing-featured-side">
              {restFeatured.map((album) => (
                <AlbumCard key={album.id} album={album} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="landing-section">
        <h2 className="landing-section-title">Novos lançamentos</h2>
        <div className="landing-row">
          <div className="landing-row-inner">
            {newReleases.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </div>
      </section>

      <section className="landing-section">
        <h2 className="landing-section-title">Por género</h2>
        <div className="genre-tabs" role="tablist">
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              role="tab"
              aria-selected={activeGenre === g}
              className={`genre-tab ${activeGenre === g ? "active" : ""}`}
              onClick={() => setActiveGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <div className="album-grid landing-grid">
          {filtered.map((album) => (
            <AlbumCard key={album.id} album={album} />
          ))}
          {filtered.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon" aria-hidden="true">🎵</span>
              <p>Nenhum álbum encontrado.</p>
            </div>
          )}
        </div>
      </section>

      <section className="landing-section landing-artists">
        <h2 className="landing-section-title">Artistas em destaque</h2>
        <div className="landing-row">
          <div className="landing-row-inner landing-artists-inner">
            {MOZ_ARTISTS.map((artist) => (
              <Link to="/" key={artist.id} className="artist-pill">
                <span className="artist-pill-avatar">
                  {artist.image ? (
                    <img src={artist.image} alt="" />
                  ) : (
                    artist.name.charAt(0)
                  )}
                </span>
                <span className="artist-pill-name">{artist.name}</span>
                <span className="artist-pill-genre">{artist.genre}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <footer className="footer landing-footer">
        <div className="footer-inner">
          <p className="footer-copy">© 2025 MozTunes · Plataforma oficial da música moçambicana</p>
          <p className="footer-payment">Pagamentos seguros via M-Pesa e E-Mola</p>
        </div>
      </footer>
    </div>
  );
}
