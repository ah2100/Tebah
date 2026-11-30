// 새 글이 올라오면 마을 사람들 폰으로 알림을 보내는 서버 코드입니다.
const { onDocumentCreated } = require('firebase-functions/v2/firestore');
const { setGlobalOptions } = require('firebase-functions/v2');
const admin = require('firebase-admin');

admin.initializeApp();
setGlobalOptions({ region: 'asia-northeast3', maxInstances: 3 });

const base = admin.firestore().collection('villages').doc('main');
const APP_URL = process.env.APP_URL || '';

async function members(filter) {
  const s = await base.collection('members').get();
  return s.docs.map((d) => Object.assign({ id: d.id }, d.data())).filter(filter);
}
async function houseName(id) {
  if (!id) return '이웃';
  const s = await base.collection('houses').doc(id).get();
  return s.exists ? s.data().name : '이웃';
}
async function send(list, title, body, hash) {
  const tokens = [...new Set(list.flatMap((m) => m.tokens || []))];
  if (!tokens.length) return;
  const link = APP_URL + (hash || '#/map');
  const res = await admin.messaging().sendEachForMulticast({
    tokens,
    notification: { title, body },
    webpush: { fcmOptions: { link }, notification: { icon: APP_URL + 'icons/icon-192.png' } }
  });
  const bad = [];
  res.responses.forEach((r, i) => {
    const code = (r.error && r.error.code) || '';
    if (!r.success && /not-registered|invalid-registration|invalid-argument/.test(code)) bad.push(tokens[i]);
  });
  if (bad.length) {
    await Promise.all(list.filter((m) => (m.tokens || []).some((t) => bad.includes(t)))
      .map((m) => base.collection('members').doc(m.id).update({ tokens: admin.firestore.FieldValue.arrayRemove(...bad) })));
  }
}

// 마을 전체 기도제목 → 쓴 사람 빼고 모두
exports.onPrayer = onDocumentCreated('villages/main/prayers/{id}', async (e) => {
  const p = e.data.data();
  const name = await houseName(p.houseId);
  const body = p.quiet ? '기도가 필요하대요. 마음으로 함께해 주세요.' : String(p.text || '').slice(0, 60);
  await send(await members((m) => m.id !== p.authorUid), `${name} 새 기도제목`, body, '#/house/' + p.houseId);
});

// 리더님들께만 → 리더(이장·헬퍼)에게만. 알림에는 내용을 쓰지 않아요.
exports.onPrivatePrayer = onDocumentCreated('villages/main/privatePrayers/{id}', async (e) => {
  const p = e.data.data();
  const v = (await base.get()).data() || {};
  const leaders = new Set([v.chiefUid, ...(v.leaders || [])]);
  const name = await houseName(p.houseId);
  await send(await members((m) => leaders.has(m.id) && m.id !== p.authorUid), '리더님들께만 온 기도제목', `${name}에서 조용히 기도를 부탁했어요.`, '#/notebook');
});

// 이장 방송 → 모두
exports.onBroadcast = onDocumentCreated('villages/main/broadcasts/{id}', async (e) => {
  const b = e.data.data();
  await send(await members((m) => m.id !== b.by), '아아~ 이장입니다', String(b.text || '').slice(0, 80), '#/broadcast');
});

// 쪽지 → 받는 집 식구에게만
exports.onNote = onDocumentCreated('villages/main/notes/{id}', async (e) => {
  const n = e.data.data();
  const from = await houseName(n.fromHouse);
  await send(await members((m) => m.houseId === n.toHouse && m.id !== n.authorUid), `${from}에서 쪽지가 왔어요`, String(n.text || '').slice(0, 60), '#/house/' + n.toHouse);
});
