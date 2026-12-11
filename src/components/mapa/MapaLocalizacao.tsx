/**
 * @description Mapa OpenStreetMap com um pin. Sem `onMudar` é só leitura (painel e entregador); com `onMudar` o
 * cliente marca o endereço: toca no mapa, arrasta o pin ou usa a localização do aparelho. O Leaflet é carregado no
 * `useEffect` porque a lib lê `window` ao ser importada (o SSR do Next não tem).
 */
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import type * as L from "leaflet";
import { CrosshairIcon } from "@phosphor-icons/react";

import { Botao } from "@/components/Botao";

export type Coordenadas = { lat: number; lng: number };

type MapaLocalizacaoProps = {
  posicao: Coordenadas | null;
  onMudar?: (posicao: Coordenadas) => void;
  rotulo: string;
  className?: string;
};

const CENTRO_BRASIL: Coordenadas = { lat: -14.235, lng: -51.925 };
const ZOOM_BRASIL = 4;
const ZOOM_ENDERECO = 17;
const TEMPO_GEOLOCALIZACAO_MS = 10_000;
const MENSAGEM_NEGADO = "Permita a localização no navegador ou toque no mapa para marcar o endereço.";
const MENSAGEM_FALHA = "Não foi possível obter sua localização. Toque no mapa para marcar o endereço.";

export function MapaLocalizacao({ posicao, onMudar, rotulo, className = "h-56" }: MapaLocalizacaoProps) {
  const conteiner = useRef<HTMLDivElement>(null);
  const biblioteca = useRef<typeof L | null>(null);
  const mapa = useRef<L.Map | null>(null);
  const pin = useRef<L.Marker | null>(null);
  // Os handlers do Leaflet vivem mais que o render: leem sempre a versão atual destes valores.
  const aoMudar = useRef(onMudar);
  const posicaoAtual = useRef(posicao);
  const [pronto, setPronto] = useState(false);
  const [erroLocalizacao, setErroLocalizacao] = useState<string | null>(null);
  const isEditavel = Boolean(onMudar);

  useEffect(() => {
    aoMudar.current = onMudar;
    posicaoAtual.current = posicao;
  });

  useEffect(() => {
    const raiz = conteiner.current;
    if (!raiz) return;
    let cancelado = false;
    let observador: ResizeObserver | undefined;

    import("leaflet").then((lib) => {
      if (cancelado) return;
      const inicio = posicaoAtual.current;
      const instancia = lib.map(raiz, {
        center: inicio ?? CENTRO_BRASIL,
        zoom: inicio ? ZOOM_ENDERECO : ZOOM_BRASIL,
      });
      lib
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' })
        .addTo(instancia);
      instancia.on("click", (evento: L.LeafletMouseEvent) => {
        aoMudar.current?.({ lat: evento.latlng.lat, lng: evento.latlng.lng });
      });
      biblioteca.current = lib;
      mapa.current = instancia;
      // O contêiner pode abrir sem tamanho (BottomSheet em animação): sem isso o Leaflet desenha só parte dos tiles.
      observador = new ResizeObserver(() => instancia.invalidateSize());
      observador.observe(raiz);
      setPronto(true);
    });

    return () => {
      cancelado = true;
      observador?.disconnect();
      mapa.current?.remove();
      mapa.current = null;
      pin.current = null;
      biblioteca.current = null;
      setPronto(false);
    };
  }, []);

  // Posição vinda de fora (ou do toque, que passa pelo pai) move o pin sem recriar o mapa.
  useEffect(() => {
    const lib = biblioteca.current;
    const instancia = mapa.current;
    if (!pronto || !lib || !instancia) return;

    if (!posicao) {
      pin.current?.remove();
      pin.current = null;
      return;
    }
    if (!pin.current) {
      const marcador = lib.marker(posicao, {
        icon: lib.divIcon({ className: "pin-mapa", iconSize: [24, 24], iconAnchor: [12, 12] }),
        draggable: isEditavel,
        keyboard: false,
      });
      marcador.on("dragend", () => {
        const { lat, lng } = marcador.getLatLng();
        aoMudar.current?.({ lat, lng });
      });
      marcador.addTo(instancia);
      pin.current = marcador;
      instancia.setView(posicao, ZOOM_ENDERECO);
      return;
    }
    const atual = pin.current.getLatLng();
    if (atual.lat === posicao.lat && atual.lng === posicao.lng) return;
    pin.current.setLatLng(posicao);
    if (!instancia.getBounds().contains(posicao)) instancia.panTo(posicao);
  }, [posicao, pronto, isEditavel]);

  const handleUsarLocalizacao = () => {
    setErroLocalizacao(null);
    if (!("geolocation" in navigator)) {
      setErroLocalizacao(MENSAGEM_FALHA);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => onMudar?.({ lat: coords.latitude, lng: coords.longitude }),
      (erro) => setErroLocalizacao(erro.code === erro.PERMISSION_DENIED ? MENSAGEM_NEGADO : MENSAGEM_FALHA),
      { enableHighAccuracy: true, timeout: TEMPO_GEOLOCALIZACAO_MS },
    );
  };

  return (
    <div className="flex flex-col gap-2">
      <div ref={conteiner} role="region" aria-label={rotulo} className={`isolate overflow-hidden rounded-2xl ring-1 ring-(--borda) ${className}`} />
      {isEditavel && (
        <>
          <Botao variante="secundario" icone={<CrosshairIcon size={18} weight="bold" aria-hidden />} onClick={handleUsarLocalizacao}>
            Usar minha localização
          </Botao>
          {erroLocalizacao && (
            <p role="alert" className="text-xs text-(--perigo)">
              {erroLocalizacao}
            </p>
          )}
        </>
      )}
    </div>
  );
}
