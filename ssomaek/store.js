// 데이터 저장/불러오기 (Firebase). 오락실과 같은 프로젝트를 쓰되, 로그인과 저장 칸은 따로예요.
(() => {
  const DOMAIN = '@ssomaek.jiwon-arcade.app';
  const app = firebase.initializeApp(window.FIREBASE_CONFIG, 'ssomaek'); // 이름을 줘서 오락실 로그인과 안 섞임
  const auth = app.auth(), fs = app.firestore();
  const TS = () => firebase.firestore.FieldValue.serverTimestamp();
  const INC = () => firebase.firestore.FieldValue.increment(1);
  const trees = () => fs.collection('ss_trees');
  const today = () => Math.floor((Date.now() + 9 * 3600e3) / 86400e3); // 한국시간 기준 날짜 번호
  const worm = (me, target) => fs.collection('ss_worm').doc(me + '_' + target);
  const fail = code => { const e = new Error(code); e.code = code; throw e; };

  async function idOf(name) {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(name));
    return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 32);
  }
  const pw = pin => 'ssomaek-' + pin; // Firebase는 비밀번호가 6자 이상이어야 해서 앞에 붙임

  async function ensureTree(id, name) {
    const ref = trees().doc(id);
    if (!(await ref.get()).exists) await ref.set({ name, createdAt: TS() });
  }

  window.Store = {
    idOf,
    onUser(cb) {
      auth.onAuthStateChanged(u => cb(u && u.email.endsWith(DOMAIN) ? u.email.split('@')[0] : null));
    },
    async exists(name) { return (await trees().doc(await idOf(name)).get()).exists; },
    async signup(name, pin) {
      const id = await idOf(name);
      try { await auth.createUserWithEmailAndPassword(id + DOMAIN, pw(pin)); }
      catch (e) {
        if (e.code !== 'auth/email-already-in-use') throw e;
        await this.login(name, pin);
      }
      await ensureTree(id, name);
      return id;
    },
    async login(name, pin) {
      const id = await idOf(name);
      try { await auth.signInWithEmailAndPassword(id + DOMAIN, pw(pin)); }
      catch (e) { fail(e.code === 'auth/too-many-requests' ? 'many' : e.code === 'auth/network-request-failed' ? 'net' : 'badlogin'); }
      await ensureTree(id, name);
      return id;
    },
    logout() { return auth.signOut(); },
    watchTrees(cb, err) {
      return trees().onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), err);
    },
    watchWishes(id, cb, err) {
      return trees().doc(id).collection('wishes').onSnapshot(s => cb(s.docs.map(d => ({ slot: d.id, ...d.data() }))), err);
    },
    watchComments(id, cb, err) {
      return trees().doc(id).collection('comments').orderBy('at', 'desc')
        .onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data({ serverTimestamps: 'estimate' }) }))), err);
    },
    saveWish(id, slot, icon, text, isNew) {
      const ref = trees().doc(id).collection('wishes').doc(slot);
      return isNew ? ref.set({ icon, text, heart: 0, whip: 0 }) : ref.update({ icon });
    },
    deleteWish(id, slot) { return trees().doc(id).collection('wishes').doc(slot).delete(); },
    async react(me, target, slot, kind) {
      const q = fs.collection('ss_quota').doc(me + '_' + target);
      const w = trees().doc(target).collection('wishes').doc(slot);
      await fs.runTransaction(async tx => {
        const s = await tx.get(q), day = today();
        let d = s.exists && s.data().day === day ? { ...s.data() } : { day, heart: 0, whip: 0 };
        if (d[kind] >= 20) {   // 오늘 기본 횟수를 다 썼으면, 채찍은 지렁이로 번 것에서 차감
          if (kind !== 'whip') fail('limit');
          const wr = worm(me, target), ws = await tx.get(wr).catch(() => null);
          if (!ws || !ws.exists || ws.data().bonus < 1) fail('limit');
          tx.update(wr, { bonus: ws.data().bonus - 1, n: ws.data().n + 1, last: slot });
        } else {
          d[kind]++; d.last = slot; d.n = (s.exists ? s.data().n : 0) + 1;
          tx.set(q, d);
        }
        tx.update(w, { [kind]: INC() });
      });
    },
    watchWorm(me, target, cb) {   // 읽기 실패(규칙 게시 전)면 지렁이가 안 나옴
      return worm(me, target).onSnapshot(s => {
        const d = s.exists ? s.data() : { day: 0, c: 0, bonus: 0 };
        cb({ bonus: d.bonus, caught: d.day === today() ? d.c : 0 });
      }, e => console.warn(e));
    },
    catchWorm(me, target) {
      const r = worm(me, target);
      return fs.runTransaction(async tx => {
        const s = await tx.get(r), day = today(), o = s.exists ? s.data() : null;
        const c = o && o.day === day ? o.c + 1 : 1;
        tx.set(r, { day, c, bonus: (o ? o.bonus : 0) + 3, n: o ? o.n : 0, last: o ? o.last : '' });
      });
    },
    watchStats(cb) {
      return fs.collection('ss_stats').onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => console.warn(e));
    },
    async bumpStat(me, name, kind) {   // 랭킹용 기록. 실패해도 응원 자체엔 영향 없음
      try {
        await fs.collection('ss_stats').doc(me).set({
          name, heart: firebase.firestore.FieldValue.increment(kind === 'heart' ? 1 : 0),
          whip: firebase.firestore.FieldValue.increment(kind === 'whip' ? 1 : 0) }, { merge: true });
      } catch (e) { console.warn(e); }
    },
    addComment(target, me, name, text) {
      return trees().doc(target).collection('comments').add({ by: me, name, text, at: TS() });
    },
  };
})();
