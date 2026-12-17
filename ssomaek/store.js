// 데이터 저장/불러오기 (Firebase). 오락실과 같은 프로젝트를 쓰되, 로그인과 저장 칸은 따로예요.
(() => {
  const DOMAIN = '@ssomaek.jiwon-arcade.app';
  const app = firebase.initializeApp(window.FIREBASE_CONFIG, 'ssomaek'); // 이름을 줘서 오락실 로그인과 안 섞임
  const auth = app.auth(), fs = app.firestore();
  const TS = () => firebase.firestore.FieldValue.serverTimestamp();
  const INC = () => firebase.firestore.FieldValue.increment(1);
  const trees = () => fs.collection('ss_trees');
  const today = () => Math.floor((Date.now() + 9 * 3600e3) / 86400e3); // 한국시간 기준 날짜 번호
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
      return isNew ? ref.set({ icon, text, heart: 0, whip: 0 }) : ref.update({ icon, text });
    },
    deleteWish(id, slot) { return trees().doc(id).collection('wishes').doc(slot).delete(); },
    async react(me, target, slot, kind) {
      const q = fs.collection('ss_quota').doc(me + '_' + target);
      const w = trees().doc(target).collection('wishes').doc(slot);
      await fs.runTransaction(async tx => {
        const s = await tx.get(q), day = today();
        let d = s.exists && s.data().day === day ? { ...s.data() } : { day, heart: 0, whip: 0 };
        if (d[kind] >= 20) fail('limit');
        d[kind]++; d.last = slot; d.n = (s.exists ? s.data().n : 0) + 1;
        tx.set(q, d);
        tx.update(w, { [kind]: INC() });
      });
    },
    addComment(target, me, name, text) {
      return trees().doc(target).collection('comments').add({ by: me, name, text, at: TS() });
    },
    deleteComment(target, cid) { return trees().doc(target).collection('comments').doc(cid).delete(); },
  };
})();
