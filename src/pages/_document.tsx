import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="pt-BR">
      <Head>
        {/* .ico para navegadores antigos; o PNG (512 px) tem prioridade onde é suportado. */}
        <link rel="icon" href="/favicon.ico" sizes="48x48" />
        <link rel="icon" href="/icone.png" type="image/png" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {/* Sem `start_url` de propósito: o atalho "Adicionar à Tela de Início" abre o cardápio de onde foi salvo
            (/{slug}), e um start_url fixo o levaria a outra página. */}
        <link rel="manifest" href="/manifest.webmanifest" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
