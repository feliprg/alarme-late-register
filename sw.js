/* Service worker só para as ações da notificação do alarme
   (Já entrei / Silenciar / +5 min). Ele guarda uma lista nem
   alarme com a aba fechada: quem decide é a página aberta, que
   recebe a ação por postMessage e silencia/adia aquele alarme,
   só para aquela pessoa. Sem suporte às ações, a notificação
   comum e os botões na tela são o fallback. */
self.addEventListener("install", function (event) {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("notificationclick", function (event) {
  var action = event.action || "";
  var data = (event.notification && event.notification.data) || {};
  event.notification.close();
  event.waitUntil(
    self.clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then(function (clients) {
        clients.forEach(function (client) {
          client.postMessage({
            type: "alarm-notification-action",
            action: action,
            alarmId: data.alarmId || null
          });
        });
        if (!action && clients.length && clients[0].focus) {
          return clients[0].focus();
        }
        return null;
      })
      .catch(function () { return null; })
  );
});
