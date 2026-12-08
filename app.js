// 705테바 마을 — 앱 본체
// firebase 설정이 있으면 실제 마을(Firebase), 없으면 체험판(내 폰 저장)으로 동작합니다.
const CFG = window.TEBA_CONFIG || {};
const VILLAGE = CFG.villageName || '705테바 마을';
const DAY = 86400000;

/* ---------- 그림과 선택지 ---------- */
const CHARS = [
  ['w1', '단발'], ['w2', '긴 생머리'], ['w3', '웨이브'], ['w4', '똥머리'], ['w5', '안경 단발'], ['w6', '묶은 머리'],
  ['w7', '화이팅'], ['w8', '줄무늬'], ['w9', '눈웃음'],
  ['m1', '가르마'], ['m2', '짧은 머리'], ['m3', '안경'], ['m4', '곱슬'], ['m5', '웨이브'], ['m6', '모자'],
  ['m7', '화이팅'], ['m8', '팔짱']
];
// 안경을 씌울 수 있는 캐릭터 (char 값은 'm1' 또는 'm1_g'). 원래 안경 쓴 m3·w5는 제외
const NO_GLASSES = ['m3', 'w5'];
const charBase = (c) => (c || 'w1').split('_')[0];
const HOUSES = [
  ['house1', '귤색 발코니 집'], ['house2', '분홍 계단 집'], ['house3', '보라 둥근 집'], ['house4', '하늘색 창문 집'],
  ['house5', '나무 품은 집'], ['house6', '연두 지붕 집'], ['house7', '노랑 다락방 집'], ['house8', '풍차 벽돌집']
];
const BACKS = [['', '없음'], ['tree', '큰 나무'], ['apple', '사과나무'], ['lamp', '가로등']];
const FRONTS = [['', '없음'], ['bench', '벤치'], ['flowers', '꽃밭'], ['mush', '버섯'], ['bush', '덤불']];
const PROP_H = { tree: 60, apple: 60, lamp: 56, bench: 28, flowers: 26, mush: 32, bush: 28 };
const LOTS = [ // 마을 지도의 집터(390px 기준 좌표)
  [28, 150], [152, 142], [284, 150], [28, 318], [284, 318], [28, 520], [152, 532], [284, 520], [28, 700], [152, 712], [284, 700]
];
const TOPICS = [['health', '건강', '건강을 위해 기도 부탁드려요. '], ['kid', '자녀', '아이를 위해 기도 부탁드려요. '], ['family', '부부·부모님', '부부·부모님을 위해 기도 부탁드려요. '], ['work', '일터', '일터를 위해 기도 부탁드려요. '], ['etc', '기타', '']];
const CAST_KINDS = [['notice', '모임 공지'], ['event', '경조사'], ['pray', '긴급 기도']];
const img = (n) => `img/${n}.webp`;
const charImg = (c) => img('char_' + charBase(c) + (c && c.endsWith('_g') && !NO_GLASSES.includes(charBase(c)) ? '_g' : ''));

/* ---------- 작은 도구 ---------- */
const $app = document.getElementById('app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const now = () => Date.now();
const uid6 = () => Math.random().toString(36).slice(2, 8).toUpperCase();
const ymd = (d) => { const x = new Date(d); return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`; };
function ago(t) {
  const m = Math.floor((now() - t) / 60000);
  if (m < 1) return '방금'; if (m < 60) return m + '분 전';
  const h = Math.floor(m / 60); if (h < 24) return h + '시간 전';
  const d = Math.floor(h / 24); if (d < 7) return d + '일 전';
  return new Date(t).toLocaleDateString('ko-KR', { month: 'numeric', day: 'numeric' });
}
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2200); }
const ICON = {
  back: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4A3420" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 18l-6-6 6-6"/></svg>',
  check: (c) => `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>`,
  bell: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4A3420" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>',
  cast: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#4A3420" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10v4h4l6 5V5L7 10H3z" fill="#E8833A"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/></svg>',
  flag: '<svg width="16" height="24" viewBox="0 0 16 22" aria-hidden="true"><path d="M3 22 V2" stroke="#4A3420" stroke-width="2"/><path d="M3 2 H14 L11 6 L14 10 H3 Z" fill="#D2452F" stroke="#4A3420" stroke-width="1.5"/></svg>',
  lock: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4A3420" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
};
const DOCK_ICONS = {
  note: 'M3 6h18v12H3z M3 6l9 7 9-7', cal: 'M4 5h16v15H4z M4 10h16 M9 3v4 M15 3v4',
  cast: 'M3 10v4h4l6 5V5L7 10H3z M16.5 8.5a5 5 0 0 1 0 7', home: 'M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6', map: 'M9 4l-6 3v13l6-3 6 3 6-3V4l-6 3z M9 4v13 M15 7v13'
};

/* ---------- 데이터 저장소: 체험판 ---------- */
class DemoStore {
  constructor() { this.key = 'teba-demo-v1'; this.subs = []; this.demo = true; }
  load() { try { return JSON.parse(localStorage.getItem(this.key)); } catch (e) { return null; } }
  save() { try { localStorage.setItem(this.key, JSON.stringify(this.db)); } catch (e) { } this.emit(); }
  async init() {
    this.db = this.load() || this.seed();
    this.uid = this.db.meUid; this.save(); return this.uid;
  }
  seed() {
    const t = now();
    const H = (id, name, plate, house, back, front, lot) => ({ id, name, plate, house, back, front, lot, members: [], joinCode: uid6() });
    const houses = [
      H('h1', '햇살네', '늘 감사하며 사는 집', 'house1', 'apple', '', 0), H('h2', '포도나무네', '', 'house3', '', 'bench', 1),
      H('h3', '은혜네', '', 'house4', '', 'flowers', 2), H('h4', '바다네', '', 'house5', 'tree', '', 3),
      H('h5', '들꽃네', '', 'house2', '', 'mush', 4), H('h6', '소망네', '', 'house7', 'lamp', '', 5),
      H('h7', '사랑방네', '', 'house6', '', 'bush', 6), H('h8', '별빛네', '', 'house8', 'tree', '', 7)
    ];
    const M = (id, name, char, houseId, role) => ({ id, name, char, houseId, role: role || 'member', tokens: [] });
    const members = [M('u1', '엄마', 'w1', 'h1'), M('u2', '아빠', 'm2', 'h2'), M('u3', '엄마', 'w2', 'h3'), M('u4', '아빠', 'm1', 'h4'),
      M('u5', '엄마', 'w3', 'h5'), M('u6', '아빠', 'm3', 'h6'), M('u7', '엄마', 'w4', 'h7'), M('u8', '엄마', 'w6', 'h8', 'helper'), M('me', '이장', 'm4', null, 'chief')];
    members.forEach((m) => { const h = houses.find((x) => x.id === m.houseId); if (h) h.members.push(m.id); });
    const P = (id, houseId, authorUid, authorLabel, text, hoursAgo, prayedBy, extra) => Object.assign({ id, houseId, authorUid, authorLabel, text, topic: '', quiet: false, createdAt: t - hoursAgo * 3600000, prayedBy, status: 'open', askAt: t + 12 * DAY }, extra || {});
    const prayers = [
      P('p1', 'h1', 'u1', '엄마', '회사 일이 몰려 지쳐 있어요. 주중에도 말씀 붙잡을 힘 주시길.', 2, ['u4', 'u6']),
      P('p2', 'h1', 'u1', '엄마', '고3 첫째 합격 발표 앞두고 결과보다 인도하심을 신뢰하도록.', 26, ['u2', 'u3', 'u8']),
      P('p3', 'h2', 'u2', '아빠', '12월 3일 아버님 무릎 수술이 잘 되고 회복이 빠르시길.', 72, ['u1', 'u5']),
      P('p4', 'h4', 'u4', '아빠', '다음 주 이직 면접이 있어요. 떨지 않고 준비한 만큼 말하도록.', 5, []),
      P('p5', 'h7', 'u7', '엄마', '어머님 건강검진 결과가 다음 주에 나와요. 평안한 마음으로 기다리도록.', 8, ['u1']),
      P('p6', 'h5', 'u5', '엄마', '', 20, ['u2'], { quiet: true }),
      P('g1', 'h2', 'u2', '아빠', '출근길 지하철에서 시편 23편을 읽는데 "내 잔이 넘치나이다"가 마음에 박혔어요. 바쁜 한 주였는데 돌아보니 채워 주신 게 많았네요.', 30, ['u1', 'u4', 'u7'], { kind: 'grace', askAt: null }),
      P('g2', 'h7', 'u7', '엄마', '사춘기 막내가 오늘 먼저 "엄마 고마워"라고 했어요. 오래 기도하던 일인데 작은 응답을 받은 것 같아 나눠요.\n\n요즘 아이와 대화가 거의 없어서 마음이 많이 쓰였거든요. 저녁에 같이 라면을 끓여 먹다가 갑자기 그 말을 하는데 눈물이 날 뻔했어요. 함께 기도해 주신 이웃들께도 감사해요.', 50, ['u1', 'u2'], { kind: 'grace', askAt: null })
    ];
    const privatePrayers = [P('q1', 'h5', 'u5', '엄마', '요즘 부부가 대화가 많이 줄었어요. 조용히 기도 부탁드려요.', 6, [], { scope: 'leaders' })];
    const d = new Date(); const mon = new Date(d.getTime() + ((8 - d.getDay()) % 7 || 7) * DAY);
    const events = [
      { id: 'e1', houseId: 'h7', label: '중2 막내 기말고사', kind: '학사', from: ymd(mon), to: ymd(mon.getTime() + 4 * DAY) },
      { id: 'e2', houseId: 'h1', label: '고3 첫째 합격 발표', kind: '학사', from: ymd(t + 14 * DAY), to: ymd(t + 14 * DAY) },
      { id: 'e3', houseId: 'h3', label: '결혼 20주년', kind: '경조사', from: ymd(t + 20 * DAY), to: ymd(t + 20 * DAY) }
    ];
    const broadcasts = [{ id: 'b1', kind: 'notice', text: '금요일 밤 10시, 줌에서 딱 10분만 같이 기도해요!', createdAt: t - 20 * 3600000, by: 'me' }];
    return { meUid: 'me', village: { name: VILLAGE, inviteCode: 'TEBA705', chiefUid: 'me', leaders: ['me', 'u8'] }, houses, members, prayers, privatePrayers, events, broadcasts, notes: [] };
  }
  onChange(cb) { this.subs.push(cb); this.emit(); }
  emit() { const d = this.db; this.subs.forEach((cb) => cb({ village: d.village, houses: d.houses, members: d.members, prayers: d.prayers, privatePrayers: d.privatePrayers, events: d.events, broadcasts: d.broadcasts, notes: d.notes })); }
  async needsSetup() { return false; }
  async joinVillage() { return true; }
  async isJoined() { return true; }
  async saveMe(data) { const m = this.db.members.find((x) => x.id === this.uid); Object.assign(m, data); this.save(); }
  async createHouse(h) { const id = 'h' + uid6(); this.db.houses.push(Object.assign({ id, members: [this.uid], joinCode: uid6() }, h)); await this.saveMe({ houseId: id }); return id; }
  async updateHouse(id, data) { Object.assign(this.db.houses.find((x) => x.id === id), data); this.save(); }
  async joinHouse(code) { const h = this.db.houses.find((x) => x.joinCode === code.trim().toUpperCase()); if (!h) throw new Error('초대 코드를 다시 확인해 주세요.'); if (!h.members.includes(this.uid)) h.members.push(this.uid); await this.saveMe({ houseId: h.id }); return h.id; }
  async addPrayer(p) { const list = p.scope === 'leaders' ? this.db.privatePrayers : this.db.prayers; list.unshift(Object.assign({ id: 'p' + uid6(), authorUid: this.uid, createdAt: now(), prayedBy: [], status: 'open', askAt: now() + 14 * DAY }, p)); this.save(); }
  _find(id) { return this.db.prayers.find((x) => x.id === id) || this.db.privatePrayers.find((x) => x.id === id); }
  async togglePray(id) { const p = this._find(id); const i = p.prayedBy.indexOf(this.uid); if (i >= 0) p.prayedBy.splice(i, 1); else p.prayedBy.push(this.uid); this.save(); }
  async setPrayer(id, data) { Object.assign(this._find(id), data); this.save(); }
  async deletePrayer(id) { this.db.prayers = this.db.prayers.filter((x) => x.id !== id); this.db.privatePrayers = this.db.privatePrayers.filter((x) => x.id !== id); this.save(); }
  async addNote(n) { this.db.notes.unshift(Object.assign({ id: 'n' + uid6(), authorUid: this.uid, createdAt: now() }, n)); this.save(); }
  async addBroadcast(b) { this.db.broadcasts.unshift(Object.assign({ id: 'b' + uid6(), by: this.uid, createdAt: now() }, b)); this.save(); }
  async addEvent(e) { this.db.events.push(Object.assign({ id: 'e' + uid6(), by: this.uid, createdAt: now() }, e)); this.save(); }
  async deleteEvent(id) { this.db.events = this.db.events.filter((x) => x.id !== id); this.save(); }
  async setLeaders(list) { this.db.village.leaders = list; this.save(); }
  async setChief(id) { const v = this.db.village; v.leaders = [...new Set([...(v.leaders || []), id, this.uid])]; v.chiefUid = id; this.save(); }
  async leave() { this.reset(); }
  async enablePush() { throw new Error('체험판에서는 알림이 오지 않아요. 실제 마을을 열면 켤 수 있어요.'); }
  reset() { localStorage.removeItem(this.key); location.hash = '#/map'; location.reload(); }
}

/* ---------- 데이터 저장소: 실제 마을(Firebase) ---------- */
class FirebaseStore {
  constructor(conf) { this.conf = conf; this.subs = []; this.demo = false; this.data = { village: null, houses: [], members: [], prayers: [], privatePrayers: [], events: [], broadcasts: [], notes: [] }; this.unsubs = []; }
  async init() {
    const V = '10.12.2';
    const app = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
    const auth = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
    this.fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
    this.V = V;
    this.app = app.initializeApp(this.conf);
    this.auth = auth.getAuth(this.app);
    this.db = this.fs.getFirestore(this.app);
    // 처음 한 번 로그인 상태를 확인하고, 없으면 익명으로 들어옵니다(이 폰에 계속 기억됨).
    const first = await new Promise((res) => { const off = auth.onAuthStateChanged(this.auth, (u) => { off(); res(u); }); });
    const user = first || (await auth.signInAnonymously(this.auth)).user;
    this.uid = user.uid;
    return this.uid;
  }
  ref(...p) { return this.fs.doc(this.db, 'villages', 'main', ...p); }
  col(name) { return this.fs.collection(this.db, 'villages', 'main', name); }
  // 마을이 아직 없으면 true(이장님 첫 설정), 이미 있는데 못 읽으면(아직 입장 전) false
  async needsSetup() { try { const s = await this.fs.getDoc(this.fs.doc(this.db, 'villages', 'main')); return !s.exists(); } catch (e) { return false; } }
  async setupVillage(code) { // 이장님이 처음 한 번
    await this.fs.setDoc(this.fs.doc(this.db, 'villages', 'main'), { name: VILLAGE, inviteCode: code, chiefUid: this.uid, leaders: [this.uid], createdAt: now() });
    await this.fs.setDoc(this.ref('members', this.uid), { name: '이장', char: 'm4', houseId: null, role: 'chief', tokens: [], code });
  }
  async isJoined() { const s = await this.fs.getDoc(this.ref('members', this.uid)).catch(() => null); return !!(s && s.exists()); }
  async joinVillage(code) { await this.fs.setDoc(this.ref('members', this.uid), { name: '', char: 'w1', houseId: null, role: 'member', tokens: [], code: code.trim().toUpperCase() }); }
  onChange(cb) {
    this.subs.push(cb);
    if (this.unsubs.length) return cb(this.data);
    const { onSnapshot, query, where, orderBy, limit } = this.fs;
    const set = (k) => (snap) => { this.data[k] = snap.docs.map((d) => Object.assign({ id: d.id }, d.data())); this.emit(); };
    this.unsubs.push(onSnapshot(this.fs.doc(this.db, 'villages', 'main'), (s) => { this.data.village = s.data(); this.emit(); }));
    this.unsubs.push(onSnapshot(this.col('houses'), set('houses')));
    this.unsubs.push(onSnapshot(this.col('members'), set('members')));
    this.unsubs.push(onSnapshot(query(this.col('prayers'), orderBy('createdAt', 'desc'), limit(300)), set('prayers')));
    this.unsubs.push(onSnapshot(query(this.col('events')), set('events')));
    this.unsubs.push(onSnapshot(query(this.col('broadcasts'), orderBy('createdAt', 'desc'), limit(30)), set('broadcasts')));
    this.watchRoleBound();
  }
  watchRoleBound() { // 리더 여부·우리 집이 바뀌면 다시 구독
    const { onSnapshot, query, where } = this.fs;
    let key = '';
    const re = () => {
      const me = this.data.members.find((m) => m.id === this.uid) || {};
      const v = this.data.village || {};
      const leader = (v.leaders || []).includes(this.uid) || v.chiefUid === this.uid;
      const k = leader + '|' + (me.houseId || '');
      if (k === key) return; key = k;
      (this._ru || []).forEach((u) => u()); this._ru = [];
      const pq = leader ? this.col('privatePrayers') : query(this.col('privatePrayers'), where('authorUid', '==', this.uid));
      this._ru.push(onSnapshot(pq, (s) => { this.data.privatePrayers = s.docs.map((d) => Object.assign({ id: d.id }, d.data())); this.emit(); }));
      if (me.houseId) this._ru.push(onSnapshot(query(this.col('notes'), where('toHouse', '==', me.houseId)), (s) => { this.data.notes = s.docs.map((d) => Object.assign({ id: d.id }, d.data())).sort((a, b) => b.createdAt - a.createdAt); this.emit(); }));
    };
    this._re = re;
  }
  emit() { if (this._re) this._re(); this.subs.forEach((cb) => cb(this.data)); }
  async saveMe(data) { await this.fs.updateDoc(this.ref('members', this.uid), data); }
  async createHouse(h) { const r = this.fs.doc(this.col('houses')); await this.fs.setDoc(r, Object.assign({ members: [this.uid], joinCode: uid6(), createdAt: now() }, h)); await this.saveMe({ houseId: r.id }); return r.id; }
  async updateHouse(id, data) { await this.fs.updateDoc(this.ref('houses', id), data); }
  async joinHouse(code) {
    const c = code.trim().toUpperCase();
    const h = this.data.houses.find((x) => x.joinCode === c); if (!h) throw new Error('초대 코드를 다시 확인해 주세요.');
    await this.fs.updateDoc(this.ref('houses', h.id), { members: this.fs.arrayUnion(this.uid), lastJoinCode: c });
    await this.saveMe({ houseId: h.id }); return h.id;
  }
  async addPrayer(p) { const colName = p.scope === 'leaders' ? 'privatePrayers' : 'prayers'; await this.fs.addDoc(this.col(colName), Object.assign({ authorUid: this.uid, createdAt: now(), prayedBy: [], status: 'open', askAt: now() + 14 * DAY }, p)); }
  _colOf(id) { return this.data.privatePrayers.some((x) => x.id === id) ? 'privatePrayers' : 'prayers'; }
  async togglePray(id) { const c = this._colOf(id); const p = this.data[c].find((x) => x.id === id); const on = (p.prayedBy || []).includes(this.uid); await this.fs.updateDoc(this.ref(c, id), { prayedBy: on ? this.fs.arrayRemove(this.uid) : this.fs.arrayUnion(this.uid) }); }
  async setPrayer(id, data) { await this.fs.updateDoc(this.ref(this._colOf(id), id), data); }
  async deletePrayer(id) { await this.fs.deleteDoc(this.ref(this._colOf(id), id)); }
  async addNote(n) { await this.fs.addDoc(this.col('notes'), Object.assign({ authorUid: this.uid, createdAt: now() }, n)); }
  async addBroadcast(b) { await this.fs.addDoc(this.col('broadcasts'), Object.assign({ by: this.uid, createdAt: now() }, b)); }
  async addEvent(e) { await this.fs.addDoc(this.col('events'), Object.assign({ by: this.uid, createdAt: now() }, e)); }
  async deleteEvent(id) { await this.fs.deleteDoc(this.ref('events', id)); }
  async setLeaders(list) { await this.fs.updateDoc(this.fs.doc(this.db, 'villages', 'main'), { leaders: list }); }
  async setChief(id) { // 이장 넘기기: 새 이장도, 나도 리더(헬퍼)로 남아요
    const v = this.data.village; const leaders = [...new Set([...(v.leaders || []), id, this.uid])];
    await this.fs.updateDoc(this.fs.doc(this.db, 'villages', 'main'), { chiefUid: id, leaders });
  }
  async leave() { // 마을에서 나가기: 내가 쓴 글을 지우고, 집이 비면 집도 지워요
    const { getDocs, query, where, deleteDoc, updateDoc, arrayRemove } = this.fs; const uid = this.uid;
    const me = this.data.members.find((m) => m.id === uid) || {}; const h = this.data.houses.find((x) => x.id === me.houseId);
    const mine = async (c, f) => { const s = await getDocs(query(this.col(c), where(f, '==', uid))); await Promise.all(s.docs.map((d) => deleteDoc(d.ref))); };
    await mine('prayers', 'authorUid'); await mine('privatePrayers', 'authorUid'); await mine('notes', 'authorUid'); await mine('events', 'by');
    if (h) {
      if ((h.members || []).length <= 1) {
        const s = await getDocs(query(this.col('notes'), where('toHouse', '==', h.id))); await Promise.all(s.docs.map((d) => deleteDoc(d.ref)));
        await deleteDoc(this.ref('houses', h.id));
      } else await updateDoc(this.ref('houses', h.id), { members: arrayRemove(uid) });
    }
    const v = this.data.village || {};
    if ((v.leaders || []).includes(uid)) await updateDoc(this.fs.doc(this.db, 'villages', 'main'), { leaders: arrayRemove(uid) });
    (this._ru || []).forEach((u) => u()); this.unsubs.forEach((u) => u());
    await deleteDoc(this.ref('members', uid));
  }
  async enablePush() {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) throw new Error('이 휴대폰 브라우저는 알림을 지원하지 않아요. 아이폰은 먼저 "홈 화면에 추가"를 해 주세요.');
    if (!CFG.vapidKey) throw new Error('알림 설정(vapidKey)이 아직 없어요. 이장님께 알려 주세요.');
    const perm = await Notification.requestPermission();
    if (perm !== 'granted') throw new Error('알림이 허용되지 않았어요. 휴대폰 설정에서 허용해 주세요.');
    const msg = await import(`https://www.gstatic.com/firebasejs/${this.V}/firebase-messaging.js`);
    const reg = await navigator.serviceWorker.register('firebase-messaging-sw.js?c=' + encodeURIComponent(JSON.stringify(this.conf)));
    const token = await msg.getToken(msg.getMessaging(this.app), { vapidKey: CFG.vapidKey, serviceWorkerRegistration: reg });
    await this.saveMe({ tokens: this.fs.arrayUnion(token) });
    msg.onMessage(msg.getMessaging(this.app), (p) => toast((p.notification && p.notification.title) || '새 소식이 왔어요'));
    return true;
  }
}

/* ---------- 상태와 계산 ---------- */
const store = CFG.firebase ? new FirebaseStore(CFG.firebase) : new DemoStore();
let S = { village: null, houses: [], members: [], prayers: [], graces: [], privatePrayers: [], events: [], broadcasts: [], notes: [] };
let UI = {}; // 화면별 임시 상태
let ME = null;

const meM = () => S.members.find((m) => m.id === store.uid) || {};
const isLeader = () => { const v = S.village || {}; return v.chiefUid === store.uid || (v.leaders || []).includes(store.uid); };
const isChief = () => (S.village || {}).chiefUid === store.uid;
const houseOf = (id) => S.houses.find((h) => h.id === id);
const memberOf = (id) => S.members.find((m) => m.id === id);
const myHouse = () => houseOf(meM().houseId);
const openPublic = (hid) => S.prayers.filter((p) => p.houseId === hid && p.status !== 'thanks');
const isNew = (p) => now() - p.createdAt < 7 * DAY && !(p.prayedBy || []).includes(store.uid) && p.authorUid !== store.uid;
function houseEvent(hid) {
  const today = ymd(now());
  const evs = S.events.filter((e) => e.houseId === hid && e.to >= today).sort((a, b) => a.from.localeCompare(b.from));
  const e = evs[0]; if (!e) return '';
  if (e.from <= today) return e.kind === '학사' && /시험|고사/.test(e.label) ? '시험 중' : '오늘!';
  const d = Math.round((new Date(e.from) - new Date(today)) / DAY);
  return d <= 21 ? 'D-' + d : '';
}
const nameLabel = (uid) => { const m = memberOf(uid); if (!m) return '이웃'; const h = houseOf(m.houseId); return h ? h.name + ' ' + (m.name || '') : (m.name || '이웃'); };

/* ---------- 라우터 ---------- */
const routes = {};
function go(h) { location.hash = h; }
function route() {
  const hash = location.hash.replace(/^#\/?/, '') || 'map';
  const [name, arg] = hash.split('/');
  const fn = routes[name] || routes.map;
  window.scrollTo(0, 0);
  render(fn, arg);
}
let current = null;
function render(fn, arg) { current = [fn, arg]; paint(); }
function paint() {
  if (!current) return;
  const [fn, arg] = current;
  const y = window.scrollY;
  $app.innerHTML = fn(arg);
  bind();
  if (document.getElementById('map')) fitMap();
  window.scrollTo(0, y);
}
window.addEventListener('hashchange', route);
window.addEventListener('resize', () => { if (document.getElementById('map')) fitMap(); });

// data-act="name:arg" 버튼 처리
const ACT = {};
function bind() {
  $app.querySelectorAll('[data-act]').forEach((el) => {
    el.addEventListener('click', async (e) => {
      e.preventDefault();
      const [n, ...rest] = el.dataset.act.split(':');
      try { await ACT[n](rest.join(':'), el); } catch (err) { toast(err.message || '잠시 후 다시 해 주세요'); console.error(err); }
    });
  });
}
const back = (to, label) => `<button class="back" data-act="go:${to}">${ICON.back}${label || '마을로'}</button>`;
ACT.go = (h) => go(h);
function dock(active) {
  const items = isLeader()
    ? [['note', '기도 노트', '#FFD0C4', 'notebook'], ['cal', '마을 달력', '#CDE7F5', 'calendar'], ['cast', '방송', '#FFE9B8', 'broadcast'], ['home', '우리 집', '#D6EBC2', 'me']]
    : [['map', '마을', '#D6EBC2', 'map'], ['cal', '마을 달력', '#CDE7F5', 'calendar'], ['note', '기도·나눔', '#FFD0C4', 'write'], ['home', '우리 집', '#FFE9B8', 'me']];
  if (isLeader() && active !== 'map') items[0] = ['map', '마을', '#D6EBC2', 'map'];
  return `<nav class="dock" aria-label="하단 메뉴">${items.map(([ic, label, bg, to]) => `<a href="#/${to}" ${active === to ? 'aria-current="page"' : ''}><span style="background:${bg}"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#4A3420" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${DOCK_ICONS[ic]}"/></svg></span>${label}</a>`).join('')}</nav>`;
}

/* ---------- 1. 마을 지도 ---------- */
routes.map = () => {
  const me = meM();
  const last = S.broadcasts[0];
  const homes = S.houses.map((h) => {
    const [x, y] = LOTS[h.lot ?? 0] || LOTS[0];
    const ppl = (h.members || []).map(memberOf).filter(Boolean).slice(0, 2);
    const cnt = openPublic(h.id).filter(isNew).length;
    const ev = houseEvent(h.id);
    return `<button class="home" style="left:${x}px;top:${y}px" data-act="go:#/house/${h.id}" aria-label="${esc(h.name)} 집에 놀러 가기">
      ${h.back ? `<img src="${img(h.back)}" alt="" style="position:absolute;left:-22px;top:-24px;height:${PROP_H[h.back] + 10}px">` : ''}
      <img class="hs" src="${img(h.house)}" alt="">
      ${h.front ? `<img src="${img(h.front)}" alt="" style="position:absolute;left:-10px;top:66px;height:${PROP_H[h.front]}px">` : ''}
      ${ppl.map((m, i) => `<img class="ch" src="${charImg(m.char)}" alt="" style="left:${ppl.length > 1 ? 44 + i * 22 : 58}px;top:${42 + i * 2}px">`).join('')}
      ${cnt ? `<span class="flag">${ICON.flag}</span><span class="badge" style="position:absolute;left:-6px;top:0">${cnt}</span>` : ''}
      ${ev ? `<span class="tag ev">${esc(ev)}</span>` : ''}
      ${S.graces.some((g) => g.houseId === h.id && isNew(g)) ? '<span class="gmark" title="새 은혜나눔">✨</span>' : ''}
      <span class="plate${h.id === me.houseId ? ' mine' : ''}">${h.id === me.houseId ? '★ ' : ''}${esc(h.name)}</span>
    </button>`;
  }).join('');
  return `
  <div class="hud">
    <div class="bar"><div><h1 class="vname">${esc(VILLAGE)}</h1><span class="today">${new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })} · ${S.houses.length}가정</span></div>
      <button class="bell" data-act="go:#/broadcast" aria-label="이장 방송 보기">${ICON.bell}${last && now() - last.createdAt < 3 * DAY ? '<span class="badge">!</span>' : ''}</button></div>
    ${last ? `<div class="cast" data-act="go:#/broadcast">${ICON.cast}<span><b class="jua cast-title">아아~ 이장입니다.</b><br>${esc(last.text.slice(0, 40))}</span></div>` : ''}
  </div>
  <div class="mapwrap" id="mapwrap"><div class="map" id="map" data-pad="100" data-crop="96" style="height:930px">
    <svg width="390" height="930" viewBox="0 0 390 930" aria-hidden="true" style="position:absolute;left:0;top:0">
      <rect width="390" height="930" fill="#9FD46A"/>
      <ellipse cx="80" cy="330" rx="100" ry="60" fill="#AEDD7C"/><ellipse cx="320" cy="560" rx="110" ry="70" fill="#AEDD7C"/><ellipse cx="200" cy="200" rx="90" ry="40" fill="#AEDD7C"/>
      <path d="M-10 264 H400 M-10 450 H400 M-10 646 H400 M195 264 V860" stroke="#EAD7A8" stroke-width="22" stroke-linecap="round"/>
      <path d="M-20 880 C 60 840, 130 915, 200 885 S 330 840, 410 880" stroke="#5FB4DA" stroke-width="42" fill="none"/>
      <path d="M-20 880 C 60 840, 130 915, 200 885 S 330 840, 410 880" stroke="#8FD0EC" stroke-width="22" fill="none"/>
    </svg>
    <img src="${img('bridge')}" alt="" style="position:absolute;left:162px;top:842px;height:50px">
    <img src="${img('mush')}" alt="" style="position:absolute;left:18px;top:462px;height:40px">
    <img src="${img('flowers')}" alt="" style="position:absolute;left:112px;top:470px;height:32px">
    <button class="home" style="left:116px;top:298px;width:158px;height:136px" data-act="go:#/broadcast" aria-label="테바회관"><img src="${img('hall')}" alt="" style="width:158px"><span class="plate" style="position:absolute;left:0;right:0;top:114px;margin:0 auto;width:fit-content;background:#4A3420;color:#FFE9B8">테바회관</span></button>
    ${homes}
    ${!me.houseId ? `<div style="position:absolute;left:198px;top:452px;width:60px;text-align:center"><img src="${charImg(me.char)}" alt="내 캐릭터" style="height:70px"><div class="me me-free" style="position:absolute;left:50px;top:22px">나</div></div>` : ''}
  </div></div>
  ${!S.houses.length ? `<div class="page"><div class="card">아직 입주한 가정이 없어요. ${isChief() ? '아래 "우리 집"에서 초대 코드를 확인해 테바원들에게 보내 주세요.' : ''}</div></div>` : ''}
  ${dock('map')}`;
};
function fitMap() {
  const w = document.getElementById('mapwrap'); const m = document.getElementById('map'); if (!w || !m) return;
  const s = Math.min(w.clientWidth / 390, 1.2);
  m.style.transform = `scale(${s})`; m.style.left = Math.max(0, (w.clientWidth - 390 * s) / 2) + 'px';
  const H = parseInt(m.style.height, 10) || 930;
  const crop = Number(m.dataset.crop || 0); // 지도 맨 위 빈 풀밭은 잘라서 집이 바로 보이게
  m.style.top = (-crop * s) + 'px';
  w.style.height = ((H - crop) * s + Number(m.dataset.pad || 0)) + 'px';
}

/* ---------- 2. 이웃집(우리 집) 방문 ---------- */
routes.house = (hid) => {
  const h = houseOf(hid); if (!h) return `<div class="page">${back('#/map')}<p class="empty">집을 찾을 수 없어요.</p></div>`;
  const mine = h.id === meM().houseId;
  const ppl = (h.members || []).map(memberOf).filter(Boolean);
  const prayers = openPublic(h.id);
  const quiet = prayers.find((p) => p.quiet);
  const first = prayers[0];
  UI.house = UI.house || {};
  const said = UI.house[hid];
  let who = ppl[0] ? h.name + ' ' + (ppl[0].name || '') : h.name;
  let line = first ? (first.quiet ? '요즘 기도가 필요해요. 마음으로 함께해 주실래요?' : `어서 오세요! ${first.text}`) : '어서 오세요! 요즘은 감사하게 잘 지내고 있어요.';
  if (said === 'pray') line = '고마워요! 누가 나를 위해 기도한다니 마음이 든든해요.';
  if (said === 'note') line = '쪽지 고마워요! 꼭 읽어볼게요.';
  if (mine) { who = '우리 집'; line = prayers.length ? `우리 집 기도제목 ${prayers.length}개에 이웃들이 함께하고 있어요.` : '아직 올린 기도제목이 없어요. 아래에서 올려 보세요.'; }
  const ev = S.events.filter((e) => e.houseId === h.id && e.to >= ymd(now())).sort((a, b) => a.from.localeCompare(b.from));
  const notes = mine ? S.notes.filter((n) => n.toHouse === h.id) : [];
  const myPrivate = mine ? S.privatePrayers.filter((p) => p.houseId === h.id && p.status !== 'thanks') : [];
  const thanks = S.prayers.filter((p) => p.houseId === h.id && p.status === 'thanks');
  return `
  <div class="scene">
    <svg width="100%" height="400" viewBox="0 0 390 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="position:absolute;inset:0"><circle cx="340" cy="56" r="22" fill="#FFD86B" stroke="#4A3420" stroke-width="2"/><path d="M40 70 q10 -14 24 -6 q12 -10 22 4 q12 0 10 12 h-58 q-8 -6 2 -10z" fill="#fff" stroke="#4A3420" stroke-width="2"/></svg>
    <div style="position:absolute;left:10px;top:10px;z-index:2">${back('#/map')}</div>
    <span class="plate" style="position:absolute;right:10px;top:16px;font-size:15px">${esc(h.name)}${h.plate ? ' · ' + esc(h.plate) : ''}</span>
    <img src="${img(h.house)}" alt="" style="position:absolute;left:50%;transform:translateX(-50%);top:50px;width:200px">
    ${ppl.slice(0, 2).map((m, i) => `<img src="${charImg(m.char)}" alt="" style="position:absolute;${i ? 'right' : 'left'}:20px;top:150px;height:140px">`).join('')}
    ${!mine ? `<img src="${charImg(meM().char)}" alt="내 캐릭터" style="position:absolute;right:${ppl.length > 1 ? 90 : 20}px;top:170px;height:120px">` : ''}
    <div class="dialog"><span class="who">${esc(who)}</span>${esc(line)}</div>
  </div>
  <div class="page">
    ${!mine ? `<div class="grid3">
      <button class="chip ${said === 'pray' ? 'on' : ''}" data-act="prayAll:${h.id}">기도할게요</button>
      <button class="chip" data-act="noteOpen:${h.id}">쪽지 남기기</button>
      <button class="chip" data-act="go:#/map">다음에</button></div>` : `<div class="grid2"><button class="btn" data-act="writeMode:pray">+ 기도제목</button><button class="btn" data-act="writeMode:grace" style="background:#FFE9B8">+ 은혜 나누기</button></div>`}
    ${UI.noteFor === h.id ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><label class="field"><span class="sub">${esc(h.name)}에게 쪽지 (집주인만 봐요)</span><textarea class="txt" id="noteText" maxlength="300" placeholder="예) 기도하고 있어요. 힘내세요!"></textarea></label><button class="btn" data-act="noteSend:${h.id}">우체통에 넣기</button></div>` : ''}
    <div class="board"><h2>${esc(h.name)} 문 앞 게시판</h2>
      ${ev.slice(0, 3).map((e) => `<div class="card" style="background:#FFE9B8;padding:8px 10px" ><span class="jua" style="color:#B5361F">${esc(e.from.slice(5).replace('-', '/'))}${e.to !== e.from ? '~' + esc(e.to.slice(5).replace('-', '/')) : ''}</span> ${esc(e.label)}</div>`).join('')}
      ${prayers.length ? prayers.map((p) => prayerCard(p, mine)).join('') : '<div class="card empty">지금은 올라온 기도제목이 없어요.</div>'}
      ${myPrivate.map((p) => prayerCard(p, mine)).join('')}
    </div>
    ${graceBoard(h, mine)}
    ${mine ? `<div class="card"><h2 style="margin-bottom:6px">받은 쪽지</h2>${notes.length ? notes.slice(0, 20).map((n) => `<div style="padding:6px 0;border-top:1px dashed #C9B48A"><span class="sub small">${esc(nameLabel(n.authorUid))} · ${ago(n.createdAt)}</span><br>${esc(n.text)}</div>`).join('') : '<p class="empty">아직 받은 쪽지가 없어요.</p>'}</div>` : `<p class="sub small row">${ICON.lock}누가 기도했는지는 ${esc(h.name)}만 볼 수 있어요.</p>`}
    ${thanks.length ? `<div class="card"><h2 style="margin-bottom:6px">감사 앨범</h2>${thanks.slice(0, 10).map((p) => `<div style="padding:6px 0;border-top:1px dashed #C9B48A">${esc(p.text || '기도가 응답됐어요')}<br><span class="between"><span class="sub small">${ago(p.createdAt)} · ${(p.prayedBy || []).length}가정이 함께 기도</span>${p.authorUid === store.uid ? `<button class="chip" data-act="delThanks:${p.id}">지우기</button>` : ''}</span></div>`).join('')}</div>` : ''}
  </div>
  ${dock('house')}`;
};
function graceBoard(h, mine) {
  const list = S.graces.filter((g) => g.houseId === h.id);
  if (!list.length) return '';
  UI.graceOpen = UI.graceOpen || {};
  return `<div class="card" style="display:flex;flex-direction:column;gap:2px"><h2 style="margin-bottom:4px">✨ 은혜나눔</h2>${list.slice(0, 20).map((g) => {
    const on = (g.prayedBy || []).includes(store.uid); const cnt = (g.prayedBy || []).length; const own = g.authorUid === store.uid;
    const long = g.text.length > 90 || (g.text.match(/\n/g) || []).length >= 3; const open = UI.graceOpen[g.id];
    return `<div style="padding:8px 0;border-top:1px dashed #C9B48A;display:flex;flex-direction:column;gap:4px">
      <div class="between sub small"><span>${esc(g.authorLabel || '')}</span><span>${ago(g.createdAt)}</span></div>
      <div class="${long && !open ? 'clamp3' : ''}" style="font-size:16px;line-height:1.55;white-space:pre-line">${esc(g.text)}</div>
      ${long ? `<button class="linkbtn" data-act="graceMore:${g.id}">${open ? '접기' : '더 보기'}</button>` : ''}
      <div class="between"><span class="small" style="color:#2F6B2C">${cnt ? `${cnt}명이 아멘했어요` : ''}${own && cnt ? ' · ' + esc(g.prayedBy.map(nameLabel).join(', ')) : ''}</span>
        ${own ? `<button class="chip" data-act="del:${g.id}">지우기</button>` : `<button class="chip ${on ? 'on' : ''}" data-act="pray:${g.id}" aria-pressed="${on}">${on ? '아멘 했어요' : '아멘'}</button>`}</div></div>`;
  }).join('')}</div>`;
}
ACT.graceMore = (id) => { UI.graceOpen[id] = !UI.graceOpen[id]; paint(); };
ACT.writeMode = (m) => { UI.write = UI.write || { topic: '', scope: 'all', quiet: false, text: '' }; UI.write.mode = m; UI.write.text = ''; go('#/write'); };
function prayerCard(p, mine) {
  const on = (p.prayedBy || []).includes(store.uid);
  const cnt = (p.prayedBy || []).length;
  const priv = p.scope === 'leaders';
  const mineAuthor = p.authorUid === store.uid;
  const text = p.quiet ? '말하기 어려운 기도제목이 있어요. 마음으로 함께 기도해 주세요.' : p.text;
  const due = mineAuthor && p.askAt && now() > p.askAt;
  return `<div class="card" style="display:flex;flex-direction:column;gap:6px;padding:10px 12px">
    <div class="between sub small"><span>${priv ? '<span class="pill lead">리더님들께만</span> ' : ''}${p.quiet ? '<span class="pill quiet">조용한 기도</span> ' : ''}${esc(p.authorLabel || '')}</span><span>${ago(p.createdAt)}</span></div>
    <div style="font-size:16px;line-height:1.5">${esc(text)}</div>
    ${due ? `<div class="notice">2주가 지났어요. 응답됐나요? <button class="chip" data-act="thanks:${p.id}">감사로 바꾸기</button></div>` : ''}
    <div class="between">
      <span class="small" style="color:#2F6B2C">${cnt ? cnt + '가정이 기도했어요' : '첫 기도를 해 주세요'}${mine && cnt ? ' · ' + esc(p.prayedBy.map(nameLabel).join(', ')) : ''}</span>
      ${mineAuthor ? `<span class="row"><button class="chip" data-act="thanks:${p.id}">감사로</button><button class="chip" data-act="del:${p.id}">지우기</button></span>`
        : `<button class="chip ${on ? 'on' : ''}" data-act="pray:${p.id}" aria-pressed="${on}">${on ? '기도했어요' : '기도할게요'}</button>`}
    </div></div>`;
}
ACT.pray = async (id) => { await store.togglePray(id); };
ACT.prayAll = async (hid) => {
  const list = openPublic(hid).filter((p) => !(p.prayedBy || []).includes(store.uid));
  for (const p of list) await store.togglePray(p.id);
  UI.house[hid] = 'pray'; paint(); if (list.length) toast('기도했어요 표시를 남겼어요');
};
ACT.noteOpen = (hid) => { UI.noteFor = UI.noteFor === hid ? null : hid; paint(); };
ACT.noteSend = async (hid) => {
  const t = (document.getElementById('noteText').value || '').trim(); if (!t) return toast('쪽지 내용을 적어 주세요');
  await store.addNote({ toHouse: hid, fromHouse: meM().houseId || null, text: t }); UI.noteFor = null; UI.house[hid] = 'note'; toast('쪽지를 넣었어요'); paint();
};
ACT.thanks = async (id) => { await store.setPrayer(id, { status: 'thanks', thankedAt: now() }); toast('감사 앨범으로 옮겼어요'); };
ACT.delThanks = async (id) => { if (confirm('감사 앨범에서 이 글을 지울까요? 지우면 되돌릴 수 없어요.')) { await store.deletePrayer(id); toast('지웠어요'); } };
ACT.del = async (id) => { if (confirm(`이 ${S.graces.some((g) => g.id === id) ? '은혜나눔' : '기도제목'}을 지울까요? 지우면 되돌릴 수 없어요.`)) { await store.deletePrayer(id); toast('지웠어요'); } };

/* ---------- 3. 기도제목 올리기 ---------- */
routes.write = () => {
  const u = UI.write = UI.write || { topic: '', scope: 'all', quiet: false, text: '' };
  const h = myHouse();
  const modes = `<div class="grid2"><button class="chip ${u.mode !== 'grace' ? 'on' : ''}" data-act="wMode:pray">🙏 기도제목</button><button class="chip ${u.mode === 'grace' ? 'on' : ''}" data-act="wMode:grace">✨ 은혜나눔</button></div>`;
  if (h && u.mode === 'grace') return `<div class="topbar">${back('#/house/' + h.id, '우리 집')}<img src="${charImg(meM().char)}" alt="" style="height:70px"></div>
  <div class="page">
    ${modes}
    <h1>은혜 나누기</h1><span class="sub">요즘 받은 은혜, 감사한 일을 이웃과 나눠요</span>
    <label class="field"><span class="sr">은혜나눔</span><textarea class="txt" id="wText" maxlength="500" style="min-height:160px" placeholder="한두 줄이어도 충분해요. 키보드의 마이크 버튼을 누르면 말로 쓸 수 있어요.">${esc(u.text)}</textarea></label>
    <span class="small sub" style="align-self:flex-end"><span id="wCount">${(u.text || '').length}</span> / 500자</span>
    <span class="small sub">마을 이웃 모두가 볼 수 있어요. 이웃들은 '아멘'으로 함께 기뻐해요.</span>
    <button class="btn block" data-act="submitGrace">나누기</button>
  </div>${dock('write')}`;
  if (!h) return `<div class="page">${back('#/map')}<div class="card">먼저 입주식을 마쳐 주세요. <button class="btn block" data-act="go:#/movein/1" style="margin-top:8px">입주하러 가기</button></div></div>`;
  return `<div class="topbar">${back('#/house/' + h.id, '우리 집')}<img src="${charImg(meM().char)}" alt="" style="height:70px"></div>
  <div class="page">
    ${modes}
    <h1>기도제목 올리기</h1><span class="sub">${esc(h.name)} 우체통에 넣어요</span>
    ${!u.quiet ? `
    <span class="sub">무엇에 대한 기도인가요? 안 골라도 괜찮아요</span>
    <div class="grid3 topics">${TOPICS.map(([k, l]) => `<button class="chip ${u.topic === k ? 'on' : ''}" data-act="topic:${k}">${l}</button>`).join('')}</div>
    <label class="field"><span class="sr">기도제목</span><textarea class="txt" id="wText" maxlength="500" placeholder="한두 줄이면 충분해요. 키보드의 마이크 버튼을 누르면 말로 쓸 수 있어요.">${esc(u.text)}</textarea></label>
    <button class="btn light block" data-act="quiet:1" style="background:#EFE7F7;border-style:dashed">${ICON.lock}말하기 어려운 기도제목이 있어요</button>` : `
    <div class="card" style="background:#EFE7F7;display:flex;flex-direction:column;gap:8px"><h2>내용은 쓰지 않아도 돼요</h2><span>이웃들에게는 "${esc(h.name)}에 기도가 필요해요"라고만 보여요. 이웃들은 내용을 몰라도 함께 기도할 수 있어요.</span><button class="chip" data-act="quiet:0" style="align-self:flex-start">글로 쓰기로 돌아가기</button></div>`}
    <div class="notice">자녀 이야기는 <b>아이가 봐도 괜찮을 만큼만</b>. 깊은 이야기는 "리더님들께만"으로.</div>
    <span class="sub">누가 볼까요?</span>
    <div class="grid2">
      <button class="pick ${u.scope === 'all' ? 'on' : ''}" style="min-height:72px;justify-content:center" data-act="scope:all"><span style="font-size:17px">마을 전체</span><span class="small sub" style="font-family:'Gowun Dodum'">${S.houses.length}가정이 함께 기도해요</span></button>
      <button class="pick ${u.scope === 'leaders' ? 'on' : ''}" style="min-height:72px;justify-content:center" data-act="scope:leaders"><span style="font-size:17px">리더님들께만</span><span class="small sub" style="font-family:'Gowun Dodum'">리더·헬퍼님만 봐요</span></button>
    </div>
    <span class="small sub">2주 뒤에 "응답됐나요?" 하고 살짝 물어봐 드려요.</span>
    <button class="btn block" data-act="submitPrayer">${u.quiet ? '기도가 필요하다고만 알리기' : u.scope === 'all' ? '우체통에 넣기' : '리더님들께만 살짝 보내기'}</button>
  </div>${dock('write')}`;
};
const keepText = () => { const t = document.getElementById('wText'); if (t) UI.write.text = t.value; };
ACT.topic = (k) => { keepText(); const t = TOPICS.find((x) => x[0] === k); UI.write.topic = k; if (!UI.write.text || TOPICS.some((x) => UI.write.text === x[2])) UI.write.text = t[2]; paint(); };
ACT.wMode = (m) => { keepText(); UI.write.mode = m; paint(); };
ACT.submitGrace = async (_, el) => {
  keepText(); const h = myHouse(); const text = (UI.write.text || '').trim();
  if (!text) return toast('나누고 싶은 이야기를 한 줄 적어 주세요');
  el.disabled = true;
  await store.addPrayer({ houseId: h.id, authorLabel: meM().name || '', text, kind: 'grace', topic: 'grace', quiet: false, scope: 'all', askAt: null });
  UI.write = null; toast('은혜를 나눴어요'); go('#/house/' + h.id);
};
ACT.quiet = (v) => { keepText(); UI.write.quiet = v === '1'; paint(); };
ACT.scope = (v) => { keepText(); UI.write.scope = v; paint(); };
ACT.submitPrayer = async (_, el) => {
  keepText(); const u = UI.write; const h = myHouse();
  const text = (u.text || '').trim();
  if (!u.quiet && (!text || TOPICS.some((x) => text === x[2].trim()))) return toast('기도제목을 한 줄만 더 적어 주세요');
  el.disabled = true;
  await store.addPrayer({ houseId: h.id, authorLabel: meM().name || '', text: u.quiet ? '' : text, topic: u.topic || 'etc', quiet: u.quiet, scope: u.scope });
  UI.write = null; toast(u.scope === 'leaders' ? '리더님들께만 보냈어요' : '우체통에 넣었어요. 이웃들에게 알림이 가요'); go('#/house/' + h.id);
};

/* ---------- 4. 리더 기도 노트 ---------- */
routes.notebook = () => {
  if (!isLeader()) return routes.map();
  const tab = UI.nbTab || 'all';
  const all = [...S.prayers.filter((p) => p.status !== 'thanks'), ...S.privatePrayers.filter((p) => p.status !== 'thanks')];
  const keep = (p) => tab === 'all' || (tab === 'new' && now() - p.createdAt < 7 * DAY) || (tab === 'private' && p.scope === 'leaders');
  const total = all.length, done = all.filter((p) => (p.prayedBy || []).includes(store.uid)).length;
  const leaders = (S.village.leaders || []).map(memberOf).filter(Boolean);
  const fams = S.houses.map((h) => {
    const items = all.filter((p) => p.houseId === h.id && keep(p));
    const lastAny = Math.max(0, ...S.prayers.filter((p) => p.houseId === h.id).map((p) => p.createdAt), ...S.privatePrayers.filter((p) => p.houseId === h.id).map((p) => p.createdAt));
    const quietLong = tab === 'all' && !items.length && now() - lastAny > 21 * DAY;
    if (!items.length && !quietLong) return '';
    const ppl = (h.members || []).map(memberOf).filter(Boolean);
    return `<section class="card" style="display:flex;flex-direction:column;gap:8px">
      <div class="row"><span style="width:40px;height:40px;border-radius:12px;background:#A8D672;border:2px solid #4A3420;overflow:hidden;display:flex;justify-content:center;flex-shrink:0"><img src="${charImg(ppl[0] && ppl[0].char)}" alt="" style="height:66px;margin-top:2px"></span>
        <h2>${esc(h.name)}</h2>${houseEvent(h.id) ? `<span class="tag">${esc(houseEvent(h.id))}</span>` : ''}<a href="#/house/${h.id}" class="sub small" style="margin-left:auto;min-height:44px;display:flex;align-items:center;padding-left:8px">집에 가 보기 ›</a></div>
      ${items.map((p) => { const on = (p.prayedBy || []).includes(store.uid); return `<div class="item ${p.scope === 'leaders' ? 'private' : on ? 'done' : ''}">
        <div style="flex:1;min-width:0"><div class="sub small row" style="gap:4px;flex-wrap:wrap">${now() - p.createdAt < 7 * DAY ? '<span class="pill new">새로</span>' : ''}${p.scope === 'leaders' ? '<span class="pill lead">리더님들께만</span>' : ''}${p.quiet ? '<span class="pill quiet">조용한 기도</span>' : ''}<span>${esc(p.authorLabel || '')} · ${ago(p.createdAt)}</span></div>
        <div style="font-size:15px;line-height:1.45">${esc(p.quiet ? '(내용 없이) 기도가 필요하다고 알렸어요' : p.text)}</div></div>
        <button class="pray-btn ${on ? 'on' : ''}" data-act="pray:${p.id}" aria-pressed="${on}" aria-label="${on ? '기도했어요 표시 취소' : '기도했어요로 표시'}">${ICON.check(on ? '#fff' : '#C9BFAE')}</button></div>`; }).join('')}
      ${quietLong ? `<div class="item"><span style="flex:1;font-size:15px">3주째 올라온 기도제목이 없어요.<br>안부부터 슬쩍 물어볼까요?</span><button class="chip" data-act="go:#/house/${h.id}">안부 쪽지</button></div>` : ''}
    </section>`;
  }).join('');
  return `<div style="background:#FFE9B8;border-bottom:3px solid #4A3420;padding:10px 14px 14px;display:flex;flex-direction:column;gap:10px">
    <div class="between">${back('#/map')}<span class="small" style="background:#4A3420;color:#FFE9B8;border-radius:8px;padding:2px 8px">리더님들만 보는 화면</span></div>
    <div class="row" style="align-items:flex-end"><div class="row" style="align-items:flex-end">${leaders.slice(0, 2).map((m, i) => `<img src="${charImg(m.char)}" alt="" style="height:${i ? 62 : 74}px;${i ? 'margin-left:-12px' : ''}">`).join('')}</div>
      <div style="flex:1;display:flex;flex-direction:column;gap:4px"><h1>리더 기도 노트</h1><span class="small sub">리더 · 헬퍼님이 함께 봐요</span><span style="font-size:15px">기도제목 ${total}개 중 <b>${done}개</b> 기도했어요</span>
      <span style="height:12px;border-radius:6px;background:#FFFBEF;border:2px solid #4A3420;overflow:hidden;display:block"><span style="display:block;height:100%;width:${total ? Math.round(done / total * 100) : 0}%;background:#7FB069"></span></span></div></div>
    <div class="grid3">${[['all', '전체'], ['new', '새로 올라온'], ['private', '리더님들께만']].map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="nbTab:${k}">${l}</button>`).join('')}</div>
  </div>
  <div class="page">${fams || '<p class="empty">지금 보여줄 기도제목이 없어요.</p>'}</div>${dock('notebook')}`;
};
ACT.nbTab = (k) => { UI.nbTab = k; paint(); };

/* ---------- 5. 이장 방송 ---------- */
routes.broadcast = () => {
  const u = UI.cast = UI.cast || { kind: 'notice' };
  const can = isLeader();
  return `<div style="position:relative;background:#F3DDB6;border-bottom:3px solid #4A3420;padding:10px 14px 14px;min-height:210px">
    ${back('#/map')}
    <img src="${charImg((memberOf((S.village || {}).chiefUid) || {}).char || 'm4')}" alt="" style="position:absolute;left:24px;bottom:12px;height:140px">
    <img src="${img('hall')}" alt="" style="position:absolute;right:10px;bottom:14px;width:170px">
    <span class="plate" style="position:absolute;left:150px;top:24px;font-size:16px">테바회관 방송실</span>
  </div>
  <div class="page">
    ${can ? `<div class="grid3">${CAST_KINDS.map(([k, l]) => `<button class="chip ${u.kind === k ? 'on' : ''}" data-act="castKind:${k}">${l}</button>`).join('')}</div>
    <label class="field"><span class="sub">방송 원고 · ${S.members.length}명 모두에게 알림이 가요</span><textarea class="txt" id="castText" maxlength="300" placeholder="아아~ 이장입니다. ">${esc(u.text || '')}</textarea></label>
    <button class="btn block" data-act="castSend">마을에 방송하기</button>` : ''}
    <h2>${can ? '지난 방송' : '이장님 방송'}</h2>
    ${S.broadcasts.length ? S.broadcasts.map((b) => `<div class="card"><div class="between sub small"><span>${esc((CAST_KINDS.find((k) => k[0] === b.kind) || ['', '방송'])[1])}</span><span>${ago(b.createdAt)}</span></div><div style="font-size:16px;line-height:1.5;margin-top:4px">${esc(b.text)}</div></div>`).join('') : '<p class="empty">아직 방송이 없어요.</p>'}
  </div>${dock('broadcast')}`;
};
ACT.castKind = (k) => { UI.cast.text = (document.getElementById('castText') || {}).value; UI.cast.kind = k; paint(); };
ACT.castSend = async (_, el) => {
  const t = (document.getElementById('castText').value || '').trim(); if (!t) return toast('방송할 내용을 적어 주세요');
  el.disabled = true; await store.addBroadcast({ kind: UI.cast.kind, text: t }); UI.cast = null; toast('방송했어요!'); paint();
};

/* ---------- 6. 마을 달력 ---------- */
routes.calendar = () => {
  const today = new Date(); const ym = UI.calYM || [today.getFullYear(), today.getMonth()];
  const [Y, M] = ym; const first = new Date(Y, M, 1); const days = new Date(Y, M + 1, 0).getDate();
  const sel = UI.calSel || ymd(today);
  const colorOf = (hid) => ['#E8833A', '#D9667A', '#8E5DA8', '#5B8DC9', '#3E9C8F', '#7FB069', '#C9A23E', '#B85C38'][(HOUSES.findIndex((x) => x[0] === (houseOf(hid) || {}).house) + 8) % 8];
  const evOn = (d) => S.events.filter((e) => e.from <= d && e.to >= d);
  let cells = ''; for (let i = 0; i < first.getDay(); i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++) {
    const key = ymd(new Date(Y, M, d)); const evs = evOn(key); const dow = (first.getDay() + d - 1) % 7;
    cells += `<button class="d ${evs.length ? 'has' : ''} ${key === sel ? 'on' : ''} ${key === ymd(today) ? 'today' : ''}" data-act="calSel:${key}" aria-label="${M + 1}월 ${d}일${evs.length ? ', 일정 ' + evs.length + '개' : ''}"><span style="color:${dow === 0 ? '#B5361F' : dow === 6 ? '#3A63A8' : 'inherit'}">${d}</span><span class="row" style="gap:2px">${evs.slice(0, 3).map((e) => `<span class="dot" style="background:${colorOf(e.houseId)}"></span>`).join('')}</span></button>`;
  }
  const monthEvents = S.events.filter((e) => e.from.slice(0, 7) === `${Y}-${String(M + 1).padStart(2, '0')}` || e.to.slice(0, 7) === `${Y}-${String(M + 1).padStart(2, '0')}`).sort((a, b) => a.from.localeCompare(b.from));
  const h = myHouse();
  const wk = weekKey(); const asked = h && h.weekAsk === wk;
  return `<div style="background:#CDE7F5;border-bottom:3px solid #4A3420;padding:10px 14px 14px;display:flex;flex-direction:column;gap:8px">${back('#/map')}
    <div class="between"><button class="chip" data-act="calMove:-1" aria-label="지난달">‹</button><h1 style="text-align:center">${M + 1}월 마을 달력<br><span class="sub small" style="font-family:'Gowun Dodum'">${Y}년</span></h1><button class="chip" data-act="calMove:1" aria-label="다음 달">›</button></div></div>
  <div class="page">
    ${h && !asked ? `<div class="card" style="display:flex;flex-direction:column;gap:10px"><div class="row" style="align-items:flex-end"><img src="${charImg((memberOf((S.village || {}).chiefUid) || {}).char || 'm4')}" alt="" style="height:70px"><div class="card" style="flex:1;background:#fff"><b class="jua">이장님이 물어봐요</b><br>다음 주에 ${esc(h.name)}가 챙길 일이 있나요?</div></div>
      <div class="grid2">${[['exam', '아이 시험 기간', '#E8833A'], ['good', '좋은 소식 있어요', '#FFD86B'], ['pray', '기도가 필요해요', '#FFD0C4'], ['none', '없어요', '#FFFBEF']].map(([k, l, c]) => `<button class="btn" style="background:${c};font-size:16px" data-act="weekAns:${k}">${l}</button>`).join('')}</div></div>` : ''}
    <div class="card"><div class="cal" style="font-family:'Jua';margin-bottom:6px"><span style="color:#B5361F">일</span><span>월</span><span>화</span><span>수</span><span>목</span><span>금</span><span style="color:#3A63A8">토</span></div><div class="cal">${cells}</div></div>
    <div class="card" style="background:#FFE9B8"><h2>${Number(sel.slice(5, 7))}월 ${Number(sel.slice(8))}일</h2>${evOn(sel).map((e) => `<div class="row" style="margin-top:6px"><span class="dot" style="background:${colorOf(e.houseId)}"></span><span style="flex:1">${esc((houseOf(e.houseId) || {}).name || '마을')} · ${esc(e.label)}</span>${e.by === store.uid ? `<button class="chip" data-act="evDel:${e.id}">지우기</button>` : ''}</div>`).join('') || '<p class="sub" style="margin:6px 0 0">이날은 마을 일정이 없어요.</p>'}</div>
    ${h ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>우리 집 일정 넣기</h2><div class="grid2"><input class="txt" type="date" id="evFrom" value="${sel}" aria-label="시작일"><input class="txt" type="date" id="evTo" value="${sel}" aria-label="끝나는 날"></div><input class="txt" id="evLabel" maxlength="40" placeholder="예) 결혼기념일, 기말고사, 이사"><span class="small sub">종류를 누르면 달력에 들어가요</span><div class="grid3">${['학사', '경조사', '기도'].map((k) => `<button class="chip" data-act="evAdd:${k}">${k}</button>`).join('')}</div></div>` : ''}
    <h2>이번 달 가정 소식</h2>
    ${monthEvents.length ? monthEvents.map((e) => `<div class="card row"><span class="jua" style="width:70px;color:#B5361F">${esc(e.from.slice(5).replace('-', '/'))}${e.to !== e.from ? '~' + esc(e.to.slice(8)) : ''}</span><span style="flex:1">${esc((houseOf(e.houseId) || {}).name || '마을')}<br><span class="sub small">${esc(e.label)}</span></span><span class="small" style="border:2px solid #4A3420;border-radius:8px;padding:0 6px">${esc(e.kind)}</span></div>`).join('') : '<p class="empty">이번 달 일정이 없어요.</p>'}
  </div>${dock('calendar')}`;
};
function weekKey() { const d = new Date(); const onejan = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + '-W' + Math.ceil((((d - onejan) / DAY) + onejan.getDay() + 1) / 7); }
ACT.calSel = (k) => { UI.calSel = k; paint(); };
ACT.calMove = (n) => { const t = new Date(); const ym = UI.calYM || [t.getFullYear(), t.getMonth()]; const d = new Date(ym[0], ym[1] + Number(n), 1); UI.calYM = [d.getFullYear(), d.getMonth()]; paint(); };
ACT.evAdd = async (kind) => {
  const label = document.getElementById('evLabel').value.trim(); const from = document.getElementById('evFrom').value; let to = document.getElementById('evTo').value || from;
  if (!label || !from) return toast('날짜와 내용을 적어 주세요'); if (to < from) to = from;
  await store.addEvent({ houseId: meM().houseId, label, kind, from, to }); toast('달력에 넣었어요');
};
ACT.evDel = async (id) => { if (confirm('이 일정을 지울까요?')) await store.deleteEvent(id); };
ACT.weekAns = async (k) => {
  const h = myHouse(); const d = new Date(); const mon = new Date(d.getTime() + ((8 - d.getDay()) % 7 || 7) * DAY);
  if (k === 'exam') await store.addEvent({ houseId: h.id, label: '아이 시험 기간', kind: '학사', from: ymd(mon), to: ymd(mon.getTime() + 4 * DAY) });
  if (k === 'good') { const l = prompt('어떤 좋은 소식인가요? (짧게)'); if (l) await store.addEvent({ houseId: h.id, label: l, kind: '경조사', from: ymd(mon), to: ymd(mon) }); }
  await store.updateHouse(h.id, { weekAsk: weekKey() });
  if (k === 'pray') return go('#/write');
  toast(k === 'exam' ? '시험 기간에 우리 집 앞에 "시험 중" 표지판이 서요' : '고마워요! 다음 주에 또 물어볼게요');
};

/* ---------- 7. 우리 집 / 설정 ---------- */
routes.me = () => {
  const m = meM(); const h = myHouse(); const v = S.village || {};
  return `<div class="topbar">${back('#/map')}<img src="${charImg(m.char)}" alt="" style="height:80px"></div>
  <div class="page">
    <h1>${esc(h ? h.name : '아직 집이 없어요')}${m.name ? ' · ' + esc(m.name) : ''}</h1>
    ${h ? `<button class="btn block" data-act="go:#/house/${h.id}">우리 집 게시판 보기</button>` : `<button class="btn block" data-act="go:#/movein/1">입주식 하러 가기</button>`}
    <div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>알림 받기</h2><span class="small">새 기도제목, 이장 방송, 받은 쪽지를 알려 드려요.<br>아이폰은 먼저 사파리 <b>공유 버튼 → 홈 화면에 추가</b>로 설치한 뒤, 홈 화면의 아이콘으로 열어서 눌러 주세요.</span><button class="btn light" data-act="push">알림 켜기</button></div>
    ${h ? `<div class="card" style="display:flex;flex-direction:column;gap:6px"><h2>배우자 초대하기</h2><span class="small">배우자분이 자기 폰에서 마을에 들어온 뒤, 입주식 첫 화면에서 이 코드를 넣으면 같은 집에 살게 돼요.</span><div class="between"><b class="jua" style="font-size:26px;letter-spacing:2px">${esc(h.joinCode)}</b><button class="chip" data-act="copy:${esc(h.joinCode)}">복사</button></div></div>` : ''}
    <button class="btn light block" data-act="go:#/movein/1">캐릭터 · 집 바꾸기</button>
    ${isChief() ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>이장님 메뉴</h2>
      <span class="small">테바원들에게 보낼 마을 초대 코드</span><div class="between"><b class="jua" style="font-size:26px;letter-spacing:2px">${esc(v.inviteCode || '')}</b><button class="chip" data-act="copy:${esc(location.origin + location.pathname)} 초대코드 ${esc(v.inviteCode || '')}">링크와 함께 복사</button></div>
      <span class="small">헬퍼님 지정 · 누르면 지정, 다시 누르면 해제<br>헬퍼님은 리더 기도수첩을 보고 이장 방송도 할 수 있어요</span>
      <div class="grid2">${S.members.filter((x) => x.id !== store.uid).map((x) => { const on = (v.leaders || []).includes(x.id); return `<button class="chip ${on ? 'on' : ''}" data-act="leader:${x.id}">${esc(nameLabel(x.id))}</button>`; }).join('') || '<span class="sub small">아직 들어온 사람이 없어요</span>'}</div>
      <span class="small" style="margin-top:6px">이장 넘기기 · 새 이장님을 누르세요<br>넘긴 뒤에도 헬퍼로 남아 기도수첩을 볼 수 있어요. 폰을 바꿀 때는 새 폰으로 먼저 마을에 들어온 뒤, 이 폰에서 새 폰의 나에게 넘겨 주세요.</span>
      <div class="grid2">${S.members.filter((x) => x.id !== store.uid).map((x) => `<button class="chip" data-act="chiefTo:${x.id}">${esc(nameLabel(x.id))}</button>`).join('') || '<span class="sub small">아직 들어온 사람이 없어요</span>'}</div></div>` : ''}
    <button class="btn light block" data-act="leave" style="color:#9A4A3A">마을에서 나가기</button>
    ${store.demo ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>체험판이에요</h2><span class="small">지금은 이 폰에만 저장돼요. 다른 사람과 함께 쓰려면 설치 안내서대로 Firebase를 연결해 주세요.</span><button class="chip" data-act="reset">체험판 처음부터 다시</button></div>` : ''}
  </div>${dock('me')}`;
};
ACT.push = async () => { await store.enablePush(); toast('알림을 켰어요'); };
ACT.copy = async (t) => { try { await navigator.clipboard.writeText(t); toast('복사했어요. 카톡에 붙여넣어 보내세요'); } catch (e) { prompt('아래 내용을 길게 눌러 복사하세요', t); } };
ACT.leader = async (id) => { const v = S.village; const l = new Set(v.leaders || []); l.has(id) ? l.delete(id) : l.add(id); l.add(v.chiefUid); await store.setLeaders([...l]); };
ACT.chiefTo = async (id) => {
  const who = nameLabel(id) || '이웃';
  if (!confirm(`${who}님께 이장을 넘길까요?\n\n넘긴 뒤에는 헬퍼로 남아요. 다시 돌려받으려면 새 이장님이 넘겨 줘야 해요.`)) return;
  await store.setChief(id); toast(`${who}님이 새 이장님이 되었어요`); paint();
};
ACT.leave = async () => {
  if (isChief()) return toast('이장님은 먼저 다른 분께 이장을 넘겨 주세요');
  const h = myHouse(); const last = h && (h.members || []).length <= 1;
  if (!confirm(`마을에서 나갈까요?\n\n내가 쓴 기도제목, 쪽지, 일정이 모두 지워지고 되돌릴 수 없어요.${last ? '\n우리 집도 마을 지도에서 사라져요.' : ''}`)) return;
  try { await store.leave(); } catch (e) { return toast('나가지 못했어요. 잠시 뒤 다시 해 주세요'); }
  alert('마을에서 나갔어요. 그동안 함께해 주셔서 고마워요.'); location.hash = '#/map'; location.reload();
};
ACT.reset = () => { if (confirm('체험판 기록을 모두 지우고 처음부터 시작할까요?')) store.reset(); };

/* ---------- 8. 입주식 ---------- */
routes.movein = (step) => {
  step = step || '1';
  const m = meM(); const h = myHouse();
  const u = UI.mv = UI.mv || { char: m.char || 'w1', name: m.name || '', house: h ? h.house : 'house1', back: h ? h.back || '' : 'apple', front: h ? h.front || '' : 'flowers', hname: h ? h.name : '', plate: h ? h.plate || '' : '', lot: h ? h.lot : null, mode: 'new', code: '' };
  const steps = (n) => `<div class="steps">${[1, 2, 3].map((i) => `<span class="${i <= n ? 'on' : ''}"></span>`).join('')}</div><span class="sub small">입주식 ${n}/3</span>`;
  if (step === '1') return `<div class="page" style="padding-bottom:30px">${steps(1)}<h1>나를 닮은 캐릭터를 골라요</h1>
    <div class="stage" style="height:150px;display:flex;align-items:flex-end;justify-content:center;gap:16px"><img src="${charImg(u.char)}" alt="고른 캐릭터" style="height:136px"><span class="plate" style="margin-bottom:60px;font-size:16px">${esc((CHARS.find((c) => c[0] === charBase(u.char)) || [])[1] || '')}</span></div>
    ${(() => {
      const others = S.members.filter((x) => x.id !== store.uid).map((x) => x.char || '');
      const usedBase = new Set(others.map(charBase)); const base = charBase(u.char); const cur = u.char.split('_')[1] || '';
      const pick = ([k, l]) => `<button class="pick ${base === k ? 'on' : ''}" style="height:94px;position:relative" data-act="mvChar:${k}" aria-label="${l}">${usedBase.has(k) ? '<span class="used">사용 중</span>' : ''}<img src="${charImg(k)}" alt="" style="height:66px">${l}</button>`;
      const glasses = !NO_GLASSES.includes(base) ? `<div class="card between" style="padding:10px 14px"><span>안경 쓰기</span><div class="row"><button class="chip ${cur !== 'g' ? 'on' : ''}" data-act="mvGlass:0">안 써요</button><button class="chip ${cur === 'g' ? 'on' : ''}" data-act="mvGlass:1">써요</button></div></div>` : '';
      return `${glasses}<span class="sub small">여자</span><div class="grid4">${CHARS.filter((c) => c[0][0] === 'w').map(pick).join('')}</div><span class="sub small">남자</span><div class="grid4">${CHARS.filter((c) => c[0][0] === 'm').map(pick).join('')}</div>`;
    })()}
    <label class="field"><span class="sub">마을에서 나를 뭐라고 부를까요?</span><input class="txt" id="mvName" maxlength="10" value="${esc(u.name)}" placeholder="예) 엄마, 아빠, 지은"></label>
    ${!h ? `<span class="sub">우리 집은</span><div class="grid2"><button class="chip ${u.mode === 'new' ? 'on' : ''}" data-act="mvMode:new">새로 지을래요</button><button class="chip ${u.mode === 'join' ? 'on' : ''}" data-act="mvMode:join">배우자 집에 들어가요</button></div>
    ${u.mode === 'join' ? `<input class="txt" id="mvCode" maxlength="8" placeholder="배우자에게 받은 집 초대 코드" value="${esc(u.code)}" style="text-transform:uppercase">` : ''}` : ''}
    <button class="btn block" data-act="mvNext1">${!h && u.mode === 'join' ? '같은 집으로 입주하기' : '다음: 집과 마당 고르기'}</button></div>`;
  if (step === '2') return `<div class="page" style="padding-bottom:30px">${steps(2)}<h1>집과 마당을 골라요</h1>
    <div class="stage" style="height:200px">
      ${u.back ? `<img src="${img(u.back)}" alt="" style="position:absolute;left:calc(50% - 150px);top:-6px;height:${PROP_H[u.back] * 2.6}px">` : ''}
      <img src="${img(u.house)}" alt="고른 집" style="position:absolute;left:50%;transform:translateX(-50%);top:8px;height:184px">
      ${u.front ? `<img src="${img(u.front)}" alt="" style="position:absolute;left:calc(50% - 120px);bottom:6px;height:${PROP_H[u.front] * 1.8}px">` : ''}
      <img src="${charImg(u.char)}" alt="" style="position:absolute;right:10px;bottom:8px;height:100px"></div>
    <div class="grid4">${HOUSES.map(([k, l]) => `<button class="pick ${u.house === k ? 'on' : ''}" style="height:74px;justify-content:center" data-act="mvHouse:${k}" aria-label="${l}"><img src="${img(k)}" alt="" style="height:62px"></button>`).join('')}</div>
    <span class="sub">집 뒤에 세울 것</span><div class="grid4">${BACKS.map(([k, l]) => `<button class="pick ${u.back === k ? 'on' : ''}" style="height:56px;justify-content:center" data-act="mvBack:${k}" aria-label="${l}">${k ? `<img src="${img(k)}" alt="" style="height:44px">` : l}</button>`).join('')}</div>
    <span class="sub">앞마당에 둘 것</span><div class="grid5">${FRONTS.map(([k, l]) => `<button class="pick ${u.front === k ? 'on' : ''}" style="height:56px;justify-content:center" data-act="mvFront:${k}" aria-label="${l}">${k ? `<img src="${img(k)}" alt="" style="height:40px">` : l}</button>`).join('')}</div>
    <div class="grid2"><label class="field"><span class="sub">집 이름</span><input class="txt" id="mvHname" maxlength="8" value="${esc(u.hname)}" placeholder="예) 새싹네"></label><label class="field"><span class="sub">문패 (선택)</span><input class="txt" id="mvPlate" maxlength="16" value="${esc(u.plate)}" placeholder="천천히 함께 자라는 집"></label></div>
    <div class="grid2"><button class="btn light" data-act="go:#/movein/1">이전</button><button class="btn" data-act="mvNext2">${h ? '저장하기' : '다음: 집터 고르기'}</button></div></div>`;
  // step 3: 집터
  const taken = new Set(S.houses.filter((x) => !h || x.id !== h.id).map((x) => x.lot));
  const lots = LOTS.map(([x, y], i) => taken.has(i) ? '' : `<button class="lot ${u.lot === i ? 'on' : ''}" style="left:${x}px;top:${y}px" data-act="mvLot:${i}">${u.lot === i ? `<img src="${img(u.house)}" alt="" style="height:58px"><span class="small">여기!</span>` : `<span style="font-size:18px">${i + 1}</span><span class="small">빈 집터</span>`}</button>`).join('');
  const homes = S.houses.filter((x) => !h || x.id !== h.id).map((x) => { const [px, py] = LOTS[x.lot] || [0, 0]; return `<div style="position:absolute;left:${px}px;top:${py}px;width:90px;text-align:center;opacity:.85"><img src="${img(x.house)}" alt="" style="height:62px"><br><span class="plate">${esc(x.name)}</span></div>`; }).join('');
  return `<div class="page" style="padding-bottom:30px">${steps(3)}<h1>어디에 살까요?</h1><span>점선으로 된 빈 집터를 눌러 골라요.</span>
    <div class="mapwrap stage" id="mapwrap" style="border-radius:20px"><div class="map" id="map" style="height:830px;background:#9FD46A">
      <svg width="390" height="830" viewBox="0 0 390 830" aria-hidden="true" style="position:absolute;left:0;top:0"><path d="M-10 264 H400 M-10 450 H400 M-10 646 H400 M195 264 V830" stroke="#EAD7A8" stroke-width="18"/></svg>
      <div style="position:absolute;left:116px;top:298px;width:158px;text-align:center;opacity:.9"><img src="${img('hall')}" alt="" style="width:150px"><br><span class="plate" style="background:#4A3420">테바회관</span></div>
      ${homes}${lots}</div></div>
    <div class="grid2"><button class="btn light" data-act="go:#/movein/2">이전</button><button class="btn" data-act="mvDone">여기로 이사하기</button></div></div>`;
};
const mvKeep = () => { const g = (id) => { const e = document.getElementById(id); return e ? e.value : null; }; const u = UI.mv; ['mvName:name', 'mvCode:code', 'mvHname:hname', 'mvPlate:plate'].forEach((p) => { const [id, k] = p.split(':'); const v = g(id); if (v !== null) u[k] = v; }); };
ACT.mvChar = (k) => { mvKeep(); const g = UI.mv.char.endsWith('_g') && !NO_GLASSES.includes(k); UI.mv.char = g ? k + '_g' : k; paint(); };
ACT.mvGlass = (on) => { mvKeep(); const b = charBase(UI.mv.char); UI.mv.char = on === '1' ? b + '_g' : b; paint(); };
ACT.mvMode = (k) => { mvKeep(); UI.mv.mode = k; paint(); };
ACT.mvHouse = (k) => { mvKeep(); UI.mv.house = k; paint(); };
ACT.mvBack = (k) => { mvKeep(); UI.mv.back = k; paint(); };
ACT.mvFront = (k) => { mvKeep(); UI.mv.front = k; paint(); };
ACT.mvLot = (i) => { UI.mv.lot = Number(i); paint(); };
ACT.mvNext1 = async () => {
  mvKeep(); const u = UI.mv; if (!u.name.trim()) return toast('부를 이름을 적어 주세요');
  await store.saveMe({ char: u.char, name: u.name.trim() });
  if (!myHouse() && u.mode === 'join') { await store.joinHouse(u.code); UI.mv = null; toast('같은 집으로 입주했어요!'); return go('#/map'); }
  go('#/movein/2');
};
ACT.mvNext2 = async () => {
  mvKeep(); const u = UI.mv; if (!u.hname.trim()) return toast('집 이름을 적어 주세요 (예: 새싹네)');
  const h = myHouse();
  if (h) { await store.updateHouse(h.id, { house: u.house, back: u.back, front: u.front, name: u.hname.trim(), plate: u.plate.trim() }); UI.mv = null; toast('저장했어요'); return go('#/map'); }
  go('#/movein/3');
};
ACT.mvDone = async (_, el) => {
  const u = UI.mv; if (u.lot === null || u.lot === undefined) return toast('빈 집터를 하나 골라 주세요');
  el.disabled = true;
  await store.createHouse({ name: u.hname.trim(), plate: u.plate.trim(), house: u.house, back: u.back, front: u.front, lot: u.lot });
  if (!store.demo) await store.addBroadcast({ kind: 'notice', text: `${u.hname.trim()}가 이사 왔어요! 새 이웃 집에 놀러 가 보세요.`, auto: true }).catch(() => { });
  UI.mv = null; toast('입주를 축하해요!'); go('#/map');
};

/* ---------- 9. 첫 화면(초대 코드) ---------- */
routes.join = () => `<div class="page" style="padding-top:40px;align-items:stretch">
  <img src="${img('hall')}" alt="" style="width:70%;align-self:center">
  <h1 style="text-align:center">${esc(VILLAGE)}에 오신 걸 환영해요</h1>
  <span style="text-align:center">이장님께 받은 마을 초대 코드를 넣어 주세요.</span>
  <input class="txt" id="joinCode" maxlength="12" placeholder="초대 코드" style="text-align:center;font-size:22px;letter-spacing:3px;text-transform:uppercase">
  <button class="btn block" data-act="join">마을에 들어가기</button>
  ${UI.setup ? `<div class="card" style="display:flex;flex-direction:column;gap:8px"><h2>이장님, 처음 오셨나요?</h2><span class="small">아직 마을이 열리지 않았어요. 테바원들에게 나눠 줄 초대 코드를 정해 마을을 여세요.</span><input class="txt" id="newCode" maxlength="12" placeholder="예) TEBA705" style="text-transform:uppercase"><button class="btn light" data-act="setup">이장으로 마을 열기</button></div>` : ''}
</div>`;
ACT.join = async (_, el) => {
  const c = (document.getElementById('joinCode').value || '').trim().toUpperCase(); if (!c) return toast('초대 코드를 넣어 주세요');
  el.disabled = true;
  try { await store.joinVillage(c); } catch (e) { el.disabled = false; throw new Error('초대 코드가 맞지 않아요. 이장님께 다시 확인해 주세요.'); }
  await start(); go('#/movein/1');
};
ACT.setup = async () => { const c = (document.getElementById('newCode').value || '').trim().toUpperCase(); if (c.length < 4) return toast('4글자 이상으로 정해 주세요'); await store.setupVillage(c); await start(); go('#/movein/1'); };

/* ---------- 시작 ---------- */
let started = false;
async function start() {
  if (started) return; started = true;
  store.onChange((d) => {
    S = Object.assign({}, S, d);
    if (d.prayers) { S.graces = d.prayers.filter((p) => p.kind === 'grace'); S.prayers = d.prayers.filter((p) => p.kind !== 'grace'); }
    if (S.village) paint();
  });
  // 은혜나눔 글자 수 세기
  document.addEventListener('input', (e) => { if (e.target.id === 'wText') { const c = document.getElementById('wCount'); if (c) c.textContent = e.target.value.length; } });
}
(async function boot() {
  try {
    await store.init();
    if (!store.demo) {
      const joined = await store.isJoined();
      if (!joined) { UI.setup = await store.needsSetup(); render(routes.join); return; }
    }
    await start();
    if (!location.hash) location.hash = meM().houseId || store.demo ? '#/map' : '#/movein/1';
    route();
  } catch (e) {
    console.error(e);
    $app.innerHTML = `<div class="page" style="padding-top:60px"><h1>마을에 들어가지 못했어요</h1><p>인터넷 연결을 확인하고 다시 열어 주세요.</p><p class="small sub">${esc(e.message || e)}</p></div>`;
  }
})();
