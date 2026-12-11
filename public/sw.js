/*
 * Service worker só dos avisos de pedido (Web Push). Não tem handler de `fetch` de propósito: o escopo `/` também
 * cobre o painel, e interceptar requisições aqui poderia servir tela ou resposta da API em cache.
 */
// Sem `claim`, a aba onde o cliente ativou os avisos não fica controlada por este worker e o `navigate` rejeita.
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

self.addEventListener("push", (event) => {
  if (!event.data) return;
  const { titulo, corpo, url } = event.data.json();
  event.waitUntil(
    self.registration.showNotification(titulo, {
      body: corpo,
      icon: "/icone.png",
      badge: "/icone.png",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const destino = new URL(event.notification.data.url, self.location.origin);
  const url = destino.href;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((janelas) => {
      // Mesmo caminho do destino (o cardápio do restaurante), não só a origem: o painel também é desta origem.
      const janela = janelas.find((cliente) => {
        const aberta = new URL(cliente.url);
        return aberta.origin === destino.origin && aberta.pathname === destino.pathname;
      });
      if (!janela) return self.clients.openWindow(url);
      return janela
        .focus()
        .then((focada) => focada.navigate(url))
        .catch(() => self.clients.openWindow(url));
    }),
  );
});
