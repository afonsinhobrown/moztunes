import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { PaymentMethodSelector } from "../components/PaymentMethodSelector";
import type { PaymentMethod } from "../components/PaymentMethodSelector";

interface Track {
  id: string;
  title: string;
  isPreviewOnly: boolean;
  sampleDurationSeconds?: number;
  durationSeconds: number;
}

interface Album {
  id: string;
  title: string;
  coverImageUrl?: string;
  price: number;
  isPaid: boolean;
  isPromotional: boolean;
  allowDownload: boolean;
  description?: string;
}

interface AlbumResponse {
  album: Album;
  tracks: Track[];
}

interface PaymentResponse {
  success: boolean;
  data: {
    orderId: string;
    checkoutUrl: string;
    paySuiteReference: string;
    expiresAt: string;
    paymentInstructions: string;
  };
}

export function AlbumPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, token } = useAuth();

  const [data, setData] = useState<AlbumResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<PaymentMethod | null>(null);
  const [showPaymentSelector, setShowPaymentSelector] = useState(false);
  const [hasPurchase, setHasPurchase] = useState(false);

  useEffect(() => {
    if (!id) return;
    axios
      .get(`http://localhost:4000/api/catalog/albums/${id}`)
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [id]);

  useEffect(() => {
    // Check if user already purchased this album
    if (user && data) {
      axios
        .get(`http://localhost:4000/api/orders/has-purchase/album/${data.album.id}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        .then(res => setHasPurchase(res.data.data.hasPurchase))
        .catch(() => setHasPurchase(false));
    }
  }, [user, data, token]);

  async function handleBuy() {
    if (!data || !user || !token) {
      setError("Por favor, faça login para comprar.");
      return;
    }

    if (!selectedPaymentMethod) {
      setShowPaymentSelector(true);
      return;
    }

    setIsPurchasing(true);
    setError(null);

    try {
      const response = await axios.post<PaymentResponse>(
        "http://localhost:4000/api/orders",
        {
          paymentMethod: selectedPaymentMethod,
          items: [
            {
              itemType: "album" as const,
              itemId: data.album.id,
              unitPrice: data.album.price,
              quantity: 1,
            },
          ],
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success && response.data.data.checkoutUrl) {
        // Redirect to Pay Suite checkout
        window.location.href = response.data.data.checkoutUrl;
      } else {
        setError("Não foi possível obter o link de pagamento.");
      }
    } catch (e: any) {
      console.error("Payment error:", e);
      if (e.response?.status === 401) {
        setError("Sessão expirada. Por favor, faça login novamente.");
      } else if (e.response?.data?.error) {
        setError(e.response.data.error);
      } else {
        setError("Erro ao iniciar pagamento. Tente novamente.");
      }
    } finally {
      setIsPurchasing(false);
    }
  }

  function handleDownload() {
    if (!data || !user || !token) {
      setError("Por favor, faça login para baixar.");
      return;
    }

    // TODO: Implement download functionality
    alert("Funcionalidade de download será implementada em breve!");
  }

  if (!data) {
    return (
      <div className="app-shell">
        <main className="content">
          <p>Carregando álbum...</p>
        </main>
      </div>
    );
  }

  const { album, tracks } = data;
  const isFree = !album.isPaid && !album.isPromotional;
  const isPreviewOnly = album.isPromotional || tracks.some(t => t.isPreviewOnly);

  return (
    <div className="app-shell">
      <main className="content">
        <div className="album-detail">
          <div className="album-cover-large">
            {album.coverImageUrl ? (
              <img src={album.coverImageUrl} alt={album.title} />
            ) : (
              <div className="album-placeholder-large">{album.title[0]}</div>
            )}
          </div>
          <div className="album-meta">
            <h1>{album.title}</h1>
            {album.description && <p className="album-description">{album.description}</p>}

            <div className="album-pricing">
              {album.isPaid ? (
                <div className="price-tag paid">
                  <span className="price-amount">{album.price.toFixed(2)} MT</span>
                  <span className="price-label">Álbum pago</span>
                </div>
              ) : album.isPromotional ? (
                <div className="price-tag promotional">
                  <span className="price-label">Álbum promocional</span>
                  <span className="price-hint">Amostras apenas</span>
                </div>
              ) : (
                <div className="price-tag free">
                  <span className="price-label">Gratuito</span>
                </div>
              )}
            </div>

            {hasPurchase ? (
              <div className="purchase-status purchased">
                <p className="purchase-message">✅ Você já comprou este álbum!</p>
                {album.allowDownload && (
                  <button className="download-button" onClick={handleDownload}>
                    Baixar Álbum
                  </button>
                )}
                <button className="listen-button" onClick={() => {/* TODO: Implement play */ }}>
                  Ouvir Álbum Completo
                </button>
              </div>
            ) : album.isPaid ? (
              <div className="purchase-actions">
                {showPaymentSelector ? (
                  <div className="payment-section">
                    <PaymentMethodSelector
                      selectedMethod={selectedPaymentMethod}
                      onSelectMethod={setSelectedPaymentMethod}
                      price={album.price}
                      currency="MZN"
                    />
                    <div className="payment-buttons">
                      <button
                        className="confirm-payment-button"
                        onClick={handleBuy}
                        disabled={!selectedPaymentMethod || isPurchasing}
                      >
                        {isPurchasing ? "Processando..." : "Confirmar Pagamento"}
                      </button>
                      <button
                        className="cancel-payment-button"
                        onClick={() => setShowPaymentSelector(false)}
                        disabled={isPurchasing}
                      >
                        Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    className="buy-button"
                    onClick={() => {
                      if (!user) {
                        navigate("/login");
                      } else {
                        setShowPaymentSelector(true);
                      }
                    }}
                  >
                    {user ? "Comprar Álbum" : "Faça Login para Comprar"}
                  </button>
                )}
                {album.allowDownload && (
                  <p className="hint">Downloads legais disponíveis após compra.</p>
                )}
              </div>
            ) : (
              <div className="free-actions">
                <button className="listen-button" onClick={() => {/* TODO: Implement play */ }}>
                  {isPreviewOnly ? "Ouvir Amostras" : "Ouvir Álbum Completo"}
                </button>
                {!isPreviewOnly && album.allowDownload && (
                  <button className="download-button" onClick={handleDownload}>
                    Baixar Gratuitamente
                  </button>
                )}
              </div>
            )}

            {error && <p className="error-message">{error}</p>}
          </div>
        </div>

        <h2>Faixas</h2>
        <ul className="track-list">
          {tracks.map((track) => (
            <li key={track.id} className="track-row">
              <div>
                <strong>{track.title}</strong>
                <div className="track-meta">
                  {track.isPreviewOnly ? (
                    <span className="preview-badge">
                      Amostra de {track.sampleDurationSeconds ?? 30}s
                    </span>
                  ) : hasPurchase || !album.isPaid ? (
                    <span className="full-badge">
                      Duração: {Math.floor(track.durationSeconds / 60)}:
                      {(track.durationSeconds % 60).toString().padStart(2, '0')}
                    </span>
                  ) : (
                    <span className="locked-badge">
                      🔒 Disponível após compra
                    </span>
                  )}
                </div>
              </div>
              <button
                className="play-button"
                disabled={album.isPaid && !hasPurchase && !track.isPreviewOnly}
                onClick={() => {/* TODO: Implement play */ }}
              >
                {album.isPaid && !hasPurchase && !track.isPreviewOnly ? "🔒" : "▶"}
              </button>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
