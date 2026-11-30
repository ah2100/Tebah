// 705테바 마을 설정 파일
// firebase 값이 비어 있으면 "체험판"으로 동작합니다(내 폰에만 저장, 알림 없음).
// 설치 안내서(README.md) 4단계에서 받은 값을 아래에 붙여넣으면 실제 마을이 열립니다.
window.TEBA_CONFIG = {
  villageName: '705테바 마을',
  firebase: null,
  // 예시)
  // firebase: {
  //   apiKey: '...',
  //   authDomain: '...firebaseapp.com',
  //   projectId: '...',
  //   storageBucket: '...appspot.com',
  //   messagingSenderId: '...',
  //   appId: '...'
  // },
  vapidKey: '' // 설치 안내서 6단계(알림)에서 받은 "웹 푸시 인증서" 키
};
