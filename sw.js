// Мінімальний service worker — показує системні сповіщення (reg.showNotification)
// і вміє напряму завершити дію з кнопки "Завершив" у сповіщенні, навіть якщо
// сторінка в цей момент не відкрита. Нічого не кешує.

// Той самий URL деплою Apps Script, що й у diyi-komirnyk.html
const SW_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbwc_25WXGOaVeeJq2_fMBDHfD_xGx693iA-flrq8-t8NMB0Bl3-e-f7ILTOVP5v-6sC/exec';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('notificationclick', (event) => {
  const action = event.action;
  event.notification.close();

  if (action === 'finish') {
    event.waitUntil(
      fetch(SW_SCRIPT_URL, { method: 'POST', body: JSON.stringify({ action: 'endAction' }) })
        .then(() => self.registration.showNotification('Журнал дій', { body: 'Дію завершено ✅', tag: 'komirnyk-reminder' }))
        .catch(() => self.registration.showNotification('Журнал дій', { body: 'Не вдалось завершити — відкрий форму вручну', tag: 'komirnyk-reminder' }))
    );
    return;
  }

  // "still" (Так, ще роблю) або просто тап по сповіщенню — відкрити/сфокусувати сторінку
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./diyi-komirnyk.html');
    })
  );
});
