import { FormEvent, useState } from "react";
import axios from "axios";

export function ArtistDashboardPage() {
  const [artistId, setArtistId] = useState("1");
  const [albumTitle, setAlbumTitle] = useState("");
  const [albumPrice, setAlbumPrice] = useState(250);
  const [isPaid, setIsPaid] = useState(true);
  const [isPromotional, setIsPromotional] = useState(false);
  const [allowDownload, setAllowDownload] = useState(true);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatusMessage(null);
    try {
      await axios.post("http://localhost:4000/api/catalog/albums", {
        artistId,
        title: albumTitle,
        price: albumPrice,
        isPaid,
        isPromotional,
        allowDownload
      });
      setStatusMessage("Álbum criado e publicado com sucesso!");
      setAlbumTitle("");
    } catch (err) {
      setStatusMessage("Erro ao criar álbum. Verifique os dados.");
    }
  }

  return (
    <div className="app-shell">
      <main className="content">
        <h1>Painel do Artista</h1>
        <p>Crie álbuns pagos, promocionais e controle a lógica de downloads.</p>
        <form className="card" onSubmit={handleSubmit}>
          <label className="field">
            <span>ID do Artista (temporário)</span>
            <input value={artistId} onChange={(e) => setArtistId(e.target.value)} />
          </label>
          <label className="field">
            <span>Título do Álbum</span>
            <input value={albumTitle} onChange={(e) => setAlbumTitle(e.target.value)} required />
          </label>
          <label className="field">
            <span>Preço (MT)</span>
            <input
              type="number"
              value={albumPrice}
              min={0}
              onChange={(e) => setAlbumPrice(Number(e.target.value))}
            />
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isPaid}
              onChange={(e) => setIsPaid(e.target.checked)}
            />
            <span>Álbum pago</span>
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={isPromotional}
              onChange={(e) => setIsPromotional(e.target.checked)}
            />
            <span>Promocional (amostras apenas, sem download)</span>
          </label>
          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={allowDownload}
              onChange={(e) => setAllowDownload(e.target.checked)}
              disabled={isPromotional || !isPaid}
            />
            <span>Permitir download após compra</span>
          </label>
          <button className="buy-button" type="submit">
            Salvar Álbum
          </button>
          {statusMessage && <p className="hint">{statusMessage}</p>}
        </form>
      </main>
    </div>
  );
}

