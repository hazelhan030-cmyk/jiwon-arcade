// 데이터 저장/불러오기 (Firebase). 오락실과 같은 프로젝트를 쓰되, 로그인과 저장 칸은 따로예요.
(() => {
  const DOMAIN = '@ssomaek.jiwon-arcade.app';
  const app = firebase.initializeApp(window.FIREBASE_CONFIG, 'ssomaek'); // 이름을 줘서 오락실 로그인과 안 섞임
  const auth = app.auth(), fs = app.firestore();
  const TS = () => firebase.firestore.FieldValue.serverTimestamp();
  const CAP = 2027;   // 공용 지갑 상한 (하트·채찍 각각)
  const INC = (n = 1) => firebase.firestore.FieldValue.increment(n);
  const trees = () => fs.collection('ss_trees');
  const today = () => Math.floor((Date.now() + 9 * 3600e3) / 86400e3); // 한국시간 기준 날짜 번호
  const bird = (me, target) => fs.collection('ss_bird').doc(me + '_' + target);
  const worm = (me, target) => fs.collection('ss_worm').doc(me + '_' + target);
  const mineRef = id => fs.collection('ss_mine').doc(id);
  const cookieRef = id => fs.collection('ss_cookies').doc(id);
  const inbox = id => fs.collection('ss_inbox').doc(id).collection('msgs');
  const ms = t => (t && t.toMillis ? t.toMillis() : t);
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
    // 한 번의 거래에는 "한 군데"에서만 차감합니다 (오늘 기본 횟수 → 지렁이/새 보너스 → 공용 지갑 순서).
    // k개를 누르면 가능한 만큼 가져오고, 가져온 개수를 돌려줍니다.
    async react(me, target, slot, kind, k = 1) {
      const q = fs.collection('ss_quota').doc(me + '_' + target);
      const w = trees().doc(target).collection('wishes').doc(slot);
      let took = 0;
      await fs.runTransaction(async tx => {
        const s = await tx.get(q), day = today();
        let d = s.exists && s.data().day === day ? { ...s.data() } : { day, heart: 0, whip: 0 };
        if (d[kind] >= 20) {   // 오늘 기본 횟수를 다 썼으면: (채찍) 지렁이 보너스 → 공용 지갑 순서로 차감
          const wr = kind === 'whip' ? worm(me, target) : bird(me, target), f = kind === 'whip' ? 'bonus' : 'hb';
          const ws = await tx.get(wr).catch(() => null);
          if (ws && ws.exists && ws.data()[f] >= 1) {
            took = Math.min(k, ws.data()[f]);
            tx.update(wr, { [f]: ws.data()[f] - took, n: ws.data().n + took, last: slot });
          } else {
            const mr = mineRef(me), mss = await tx.get(mr).catch(() => null), m = mss && mss.exists ? mss.data() : null;
            if (!m || m[kind] < 1) fail('limit');
            took = Math.min(k, m[kind]);
            tx.update(mr, { [kind]: m[kind] - took, n: m.n + took, last: slot, act: 'spend' });
          }
        } else {
          took = Math.min(k, 20 - d[kind]);
          d[kind] += took; d.last = slot; d.n = (s.exists ? s.data().n : 0) + took;
          tx.set(q, d);
        }
        tx.update(w, { [kind]: INC(took) });
      });
      return took;
    },
    // k개(최대 10)를 한꺼번에: 한 군데가 모자라면 다음 군데에서 이어서 가져옵니다.
    async reactN(me, target, slot, kind, k) {
      let total = 0;
      while (total < k) {
        try { total += await this.react(me, target, slot, kind, k - total); }
        catch (e) { if (e.code === 'limit' && total > 0) break; throw e; }
      }
      return total;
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
    watchBird(me, target, cb) {
      return bird(me, target).onSnapshot(s => cb({ bonus: s.exists ? s.data().hb : 0 }), e => console.warn(e));
    },
    catchBird(me, target) {
      const r = bird(me, target);
      return fs.runTransaction(async tx => {
        const s = await tx.get(r), o = s.exists ? s.data() : null;
        tx.set(r, { hb: (o ? o.hb : 0) + 3, n: o ? o.n : 0, last: o ? o.last : '' });
      });
    },
    watchStats(cb) {
      return fs.collection('ss_stats').onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => console.warn(e));
    },
    async bumpStat(me, name, kind, k = 1) {   // 랭킹용 기록. 실패해도 응원 자체엔 영향 없음
      try {
        await fs.collection('ss_stats').doc(me).set({
          name, heart: firebase.firestore.FieldValue.increment(kind === 'heart' ? k : 0),
          whip: firebase.firestore.FieldValue.increment(kind === 'whip' ? k : 0) }, { merge: true });
      } catch (e) { console.warn(e); }
    },
    // ── 💎 채광장 ──
    async ensureMine(me) {
      const r = mineRef(me);
      if (!(await r.get()).exists) await r.set({ wDone: 0, iDone: 0, wLive: 0, heart: 0, whip: 0, n: 0, last: '', cid: '', guide: false, act: 'init' });
    },
    watchMine(me, cb) { return mineRef(me).onSnapshot(s => s.exists && cb(s.data()), e => console.warn(e)); },
    watchCookies(me, cb) {
      return fs.collection('ss_cookies').where('owner', '==', me).onSnapshot(s => cb(s.docs.map(d => {
        const o = d.data({ serverTimestamps: 'estimate' });
        return { id: d.id, ...o, born: ms(o.born), last: ms(o.last), term: ms(o.term) };
      })), e => console.warn(e));
    },
    setGuide(me) { return mineRef(me).update({ guide: true, act: 'guide' }); },
    claim(me, kind, name) {
      return fs.runTransaction(async tx => {
        const mr = mineRef(me), m = (await tx.get(mr)).data();
        let up;
        if (kind === 'worker') { if (m.wLive >= 10) fail('full'); up = { wDone: m.wDone + 1, wLive: m.wLive + 1, act: 'claimW' }; }
        else up = { iDone: m.iDone + 1, act: 'claimI' };
        tx.update(mr, up);
        tx.set(fs.collection('ss_cookies').doc(), { owner: me, kind, name, from: '', born: TS(), last: TS(), term: TS(), clicks: 0 });
        return { wDone: m.wDone, wLive: m.wLive, iDone: m.iDone, ...up };
      });
    },
    collect(me, c, amount) {
      const key = c.kind === 'worker' ? 'whip' : 'heart';
      return fs.runTransaction(async tx => {
        const mr = mineRef(me), m = (await tx.get(mr)).data();
        tx.update(mr, { [key]: Math.min(CAP, m[key] + amount), cid: c.id, act: 'collect' });
        tx.update(cookieRef(c.id), { last: TS() });
      });
    },
    bully(me, c, broke) {
      return fs.runTransaction(async tx => {
        const mr = mineRef(me), cr = cookieRef(c.id), [m, k] = [(await tx.get(mr)).data(), (await tx.get(cr)).data()];
        if (broke) { tx.update(mr, { whip: Math.min(CAP, m.whip + 3), wLive: m.wLive - 1, cid: c.id, act: 'bullydie' }); tx.delete(cr); }
        else { tx.update(mr, { whip: Math.min(CAP, m.whip + 3), cid: c.id, act: 'bully' }); tx.update(cr, { clicks: k.clicks + 1 }); }
      });
    },
    CAP,
    trim(me) {   // 지갑이 상한을 넘었으면 넘친 만큼 버림
      return fs.runTransaction(async tx => {
        const mr = mineRef(me), m = (await tx.get(mr)).data();
        if (m.heart <= CAP && m.whip <= CAP) return false;
        tx.update(mr, { heart: Math.min(CAP, m.heart), whip: Math.min(CAP, m.whip), act: 'trim' });
        return true;
      });
    },
    retire(cid) { return cookieRef(cid).delete(); },
    renew(cid) { return cookieRef(cid).update({ term: TS(), last: TS() }); },
    transfer(me, c, target, myName) {
      const b = fs.batch();
      b.update(cookieRef(c.id), { owner: target, from: myName, term: TS(), last: TS() });
      b.set(inbox(target).doc(), { type: 'transfer', cid: c.id, name: c.name, from: myName, at: TS() });
      return b.commit();
    },
    watchInbox(me, cb) { return inbox(me).onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => console.warn(e)); },
    delInbox(me, id) { return inbox(me).doc(id).delete(); },
    addComment(target, me, name, text) {
      return trees().doc(target).collection('comments').add({ by: me, name, text, at: TS() });
    },
  };
})();
