// 폰이 잠겨 있거나 앱이 닫혀 있을 때 알림을 띄워 주는 파일입니다. 고치지 않아도 됩니다.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

const conf = JSON.parse(new URL(self.location).searchParams.get('c') || '{}');
if (conf.apiKey) {
  firebase.initializeApp(conf);
  firebase.messaging();
}

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
