import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { Navbar } from "../components/Navbar";

interface Album {
  id: string;
  title: string;
  coverImageUrl?: string;
  price: number;
  isPaid: boolean;
  isPromotional: boolean;
  description?: string;
}

const GENRES = ["Todos", "Marrabenta", "Pandza", "Hip Hop", "Gospel", "Afropop", "Jazz", "R&B", "Reggae"];

export function HomePage() {
  const [albums, setAlbums] = useState<Album[]>([]);
  const [search, setSearch] = useState("");
  const [activeGenre, setActiveGenre] = useState("Todos");

  useEffect(() => {
    axios
      .get("http://localhost:4000/api/catalog/albums")
      .then((res) => setAlbums(res.data))
      .catch(() => setAlbums([]));
  }, []);

  const filtered = albums.filter((a) => {
    const matchSearch =
      a.title.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  });

  return (
    <div className="app-shell">
      <Navbar />
      <div className="hero">
        <div className="hero-content">
          <h1 className="hero-title">
            A tua música.<br />
            <span className="hero-accent">Moçambicana.</span>
          </h1>
          <p className="hero-desc">
            Descobre, ouve e compra álbuns de artistas moçambicanos. Paga com M-Pesa ou E-Mola.
          </p>
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              id="home-search"
              type="text"
              placeholder="Pesquisar álbuns..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="search-input"
            />
          </div>
        </div>
        <div className="hero-visual">
          <div className="vinyl-disc">
            <div className="vinyl-inner">♪</div>
          </div>
        </div>
      </div>

      <main className="content">
        <div className="genre-tabs">
          {GENRES.map((g) => (
            <button
              key={g}
              id={`genre-${g.toLowerCase().replace(/\s/g, "-")}`}
              className={`genre-tab ${activeGenre === g ? "active" : ""}`}
              onClick={() => setActiveGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>

        <h2 className="section-title">🔥 Destaques</h2>
        <div className="album-grid">
          {filtered.map((album) => (
            <Link key={album.id} to={`/albums/${album.id}`} className="album-card">
              <div className="album-cover">
                {album.coverImageUrl ? (
                  <img src={album.coverImageUrl} alt={album.title} />
                ) : (
                  <div className="album-placeholder">{album.title[0]}</div>
                )}
                {album.isPromotional && <span className="badge badge-promo">Promo</span>}
                {!album.isPaid && !album.isPromotional && <span className="badge badge-free">Grátis</span>}
              </div>
              <div className="album-info">
                <h2>{album.title}</h2>
                {album.description && <p className="album-desc">{album.description}</p>}
                <p className="album-price">
                  {album.isPaid ? `${album.price.toFixed(2)} MT` : album.isPromotional ? "Amostras" : "Grátis"}
                </p>
              </div>
            </Link>
          ))}
          {filtered.length === 0 && (
            <div className="empty-state">
              <span className="empty-icon">🎵</span>
              <p>Nenhum álbum encontrado.</p>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <p>© 2025 MozTunes · Plataforma oficial da música moçambicana</p>
        <p className="footer-sub">Pagamentos seguros via M-Pesa & E-Mola</p>
      </footer>
    </div>
  );
}
