// 💎 보석 채광장: 쿠키노동자(채찍 생산) · 쿠키아이돌(하트 생산)
(() => {
  const $ = s => document.querySelector(s);
  const G = 'M50 6c-15 0-23 11-21 22 1 5 3 8 6 11H17c-13 0-13 19 0 19h15L22 80c-6 13 12 21 18 8l10-19 10 19c6 13 24 5 18-8L68 58h15c13 0 13-19 0-19H65c3-3 5-6 6-11C73 17 65 6 50 6z';
  const IMG = {
    worker: wrap(`<path d="${G}" fill="#c9854f"/><path d="M41 27v2M59 27v2" stroke-width="5"/><path d="M42 35q8 6 16 0" fill="none"/>
      <path d="M37 40h26l4 22H33z" fill="#ffeb3b"/><path d="M42 41l2 20M58 41l-2 20" stroke="#fff" stroke-width="3" fill="none"/>
      <path d="M28 20C28 -3 72 -3 72 20z" fill="#ffd54f"/><path d="M23 21h54" stroke-width="5"/><path d="M50 4v10" stroke-width="3" fill="none"/>`),
    idol: wrap(`<path d="${G}" fill="#c9854f"/>
      <path d="M32 14l3-10 7 6 8-9 8 9 7-6 3 10z" fill="#ffd54f"/>
      <circle cx="41" cy="27" r="6" fill="#f8bbd0"/><circle cx="59" cy="27" r="6" fill="#f8bbd0"/><path d="M47 27h6" fill="none"/>
      <path d="M43 36q7 5 14 0" fill="none"/><circle cx="31" cy="30" r="3" fill="#f06292" stroke-width="2"/><circle cx="69" cy="30" r="3" fill="#f06292" stroke-width="2"/>
      <path d="M50 42l-12-7v14zM50 42l12-7v14z" fill="#f06292"/>
      <path d="M35 46q15 14 30 0" fill="none" stroke="#ffd54f" stroke-width="4"/><circle cx="43" cy="56" r="2.5" fill="#fff" stroke-width="1.5"/><circle cx="50" cy="58" r="2.5" fill="#fff" stroke-width="1.5"/><circle cx="57" cy="56" r="2.5" fill="#fff" stroke-width="1.5"/>
      <path d="M13 42v14M87 42v14" stroke="#ffd54f" stroke-width="5" fill="none"/>
      <path d="M12 12l3 6 6 3-6 3-3 6-3-6-6-3 6-3zM86 70l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#fff59d" stroke-width="2"/>`),
    broken: wrap(`<path d="M10 64c-3-12 8-20 18-14l4 16-16 10z" fill="#c9854f"/>
      <path d="M36 30c4-12 18-14 28-6l-8 16z" fill="#c9854f"/><path d="M42 24l5 5M47 24l-5 5" stroke-width="3.5" fill="none"/>
      <path d="M58 44l22-4c10 0 12 14 2 16l-20 4z" fill="#c9854f"/>
      <path d="M48 66l8 10-4 16c-6 8-16 2-14-6z" fill="#c9854f"/><path d="M70 78l12 4c4 6-4 14-12 8z" fill="#c9854f"/>
      <path d="M20 8C20 -5 44 -4 44 8z" fill="#ffd54f" transform="rotate(-25 30 10)"/>
      <circle cx="30" cy="82" r="3" fill="#c9854f" stroke-width="2"/><circle cx="22" cy="90" r="2" fill="#c9854f" stroke-width="2"/><circle cx="84" cy="30" r="2.5" fill="#c9854f" stroke-width="2"/><circle cx="90" cy="64" r="2" fill="#c9854f" stroke-width="2"/>
      <path d="M44 56l-6 4 6 3-5 5" fill="none" stroke-width="2.5"/>`),
    leave: wrap(`<circle cx="14" cy="82" r="8" fill="#fff" stroke-width="2.5"/><circle cx="24" cy="88" r="6" fill="#fff" stroke-width="2.5"/>
      <g transform="translate(10 12) scale(.8)"><path d="${G}" fill="#c9854f"/><path d="M41 22v2M59 22v2" stroke-width="5"/><path d="M42 32q8 8 16 0" fill="none"/></g>
      <path d="M62 34L88 12" stroke="#8d6e63" stroke-width="5" fill="none"/><path d="M80 4c8-4 18 2 14 12-6 6-16 4-17-4z" fill="#e57373"/><path d="M88 16l-2 6" stroke-width="3" fill="none"/>`),
  };
  // 가게가 아닌 진로: [이름, 서술어, 한 줄 코멘트, 마지막 줄]
  const TUBE = {
    '먹방유튜버': ['가 되기로 결심했습니다.', '오늘도 한 그릇 더 먹겠대요.', '구독과 좋아요는 알아서...'],
    '브이로그유튜버': ['가 되기로 결심했습니다.', '하루하루를 영상으로 남기겠대요.', '구독과 좋아요는 알아서...'],
    'ASMR유튜버': ['가 되기로 결심했습니다.', '속삭이는 목소리로 구독자를 재워주겠대요.', '구독과 좋아요는 알아서...'],
    '게임유튜버': ['가 되기로 결심했습니다.', '실력은 보장 못 하지만 열정은 만렙이래요.', '구독과 좋아요는 알아서...'],
    '배뮌라이더': ['가 되기로 결심했습니다.', '비 오는 날이 대목이래요. 안전운전하세요.', '별점 5점 부탁드립니다...'],
    '밀가루농사': ['를 짓기로 결심했습니다.', '귀농해서 밀가루를 직접 키우겠대요. 반죽은 덤.', '풍년을 기원합니다...'],
    '헬스트레이너': ['가 되기로 결심했습니다.', '"오늘 하체 하는 날이죠?"가 입에 붙었대요.', '첫 상담은 무료입니다...'],
    '공무원준비': ['를 시작하기로 결심했습니다.', '고시촌에 자리를 잡았대요. 이번엔 진짜래요.', '합격을 기원합니다...'],
    '편의점알바': ['를 시작하기로 결심했습니다.', '1+1 행사는 절대 놓치지 않겠대요.', '어서오세요, 안녕히 가세요...'],
    '쏘맥포차 사장님': ['이 되기로 결심했습니다.', '오늘도 말아드립니다. 비율은 사장님 마음.', '첫 잔은 서비스입니다...'],
  };
  const SHOPS = ['국밥집', '김밥집', '분식집', '붕어빵집', '타코야키집', '카페', '빵집', '먹방유튜버', '브이로그유튜버', 'ASMR유튜버', '게임유튜버', '배뮌라이더', '밀가루농사', '쏘맥포차 사장님', '헬스트레이너', '공무원준비', '편의점알바', '치킨집', '고기집', '빙수집', '뽑기방'];
  // 🔥 버닝 이벤트: 12/24 00:00 ~ 12/25 24:00 (KST) 동안 생산 속도 2배 (이 구간에 속한 시간은 2배로 계산)
  const EV_S = 1798038000000, EV_E = 1798210800000;
  const MS6 = 360000, DAY3 = 2 * 864e5, STEP = 200;   // DAY3: 아이돌 계약기간(이름은 예전 그대로, 지금은 2일)
  const GUIDE = `💎 보석 채광장에 오신 걸 환영해요!

🍪 쿠키노동자
· 내가 보낸 하트 200개마다 1마리가 태어나요 (최대 10마리)
· 1시간에 채찍 10개를 만들고, 100개까지 모아둬요. '수확'을 눌러야 지갑에 들어와요
· 쿠키를 눌러 구박하면 바로 채찍 3개! 대신 누를수록 금이 가서 부서질 수 있어요 (한 번 쌓인 금은 사라지지 않아요)

🎤 쿠키아이돌
· 내가 보낸 채찍 200개마다 1마리가 태어나요
· 1시간에 하트 10개를 만들고, 100개까지 모아둬요
· 계약은 2일뿐! 끝나면 65%는 다른 사람 채광장으로 이적하고, 35%는 은퇴해요. 다른 사람의 아이돌이 내게 올 수도 있어요

👛 공용 지갑
· 쿠키가 만든 하트와 채찍은 어느 나무에서나 쓸 수 있어요
· 그날 기본 20개를 다 쓴 뒤에 (채찍은 지렁이 보너스 다음에) 지갑에서 나가요
· 공용 지갑은 하트·채찍 각각 2027개까지만 담겨요. 넘치면 버려져요!\n· 지갑으로 보낸 응원도 '내가 보낸 개수'에 포함돼요`;

  let mine = null, cookies = null, un = [], claiming = false, processed = false, timer = null, busy = false, trimming = false, seen = new Set(), failedOnce = false;

  // 구박 폭발 확률: k번째 구박에서 k×d. 10번 안에 부서질 확률이 60%가 되도록 d를 계산
  const D = (() => { let lo = 0, hi = .1; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; let s = 1; for (let k = 1; k <= 10; k++) s *= 1 - m * k; s > .4 ? lo = m : hi = m; } return lo; })();

  // ── 팝업 (차례대로 하나씩) ──
  let pq = Promise.resolve();
  function popup({ img, text, input, ok = '확인', cls = '' }) {
    const run = () => new Promise(res => {
      const d = $('#mpop'), inp = $('#mpopInput'), btn = $('#mpopOk');
      $('#mpopImg').innerHTML = img || ''; $('#mpopText').textContent = text;
      $('#mpop .sheet').className = 'sheet box ' + cls;
      inp.hidden = !input; inp.value = ''; btn.textContent = ok; btn.disabled = !!input;
      inp.oninput = () => { btn.disabled = !inp.value.trim(); };
      d.oncancel = e => e.preventDefault();
      btn.onclick = () => { const v = inp.value.trim(); if (input && !v) return; d.close(); res(v); };
      d.showModal(); if (input) inp.focus();
    });
    const p = pq.then(run); pq = p.catch(() => {}); return p;
  }

  const myStat = () => stats.find(s => s.id === me) || { heart: 0, whip: 0 };
  const avail = (c, now = Date.now()) => {
    const end = c.kind === 'idol' ? c.term + DAY3 : now;
    const to = Math.min(now, end), e = to - c.last;
    if (e <= 0) return 0;
    const ov = Math.max(0, Math.min(to, EV_E) - Math.max(c.last, EV_S));   // 이벤트 시간만큼 한 번 더 셈 = 2배
    return Math.max(0, Math.min(100, Math.floor((e + ov) / MS6)));
  };

  async function ensureGuide() {
    if (!mine || mine.guide) return;
    mine.guide = true;
    await popup({ img: IMG.worker, text: GUIDE, ok: '알겠어요!', cls: 'guide' });
    Store.setGuide(me).catch(console.warn);
  }

  async function claimFlow(kind) {
    await ensureGuide();
    const w = kind === 'worker', img = w ? IMG.worker : IMG.idol;
    const name = await popup({ img, input: true, ok: '확인', text: w
      ? '내가 보낸 사랑으로 태어난\n[쿠키노동자] 획득!\n이 쿠키의 이름을 지어주세요'
      : '내가 보낸 구박으로 태어난\n[쿠키아이돌] 획득!\n이 쿠키의 이름을 지어주세요' });
    try { Object.assign(mine, await Store.claim(me, kind, name)); }
    catch (e) { console.error(e); toast('쿠키 등록에 실패했어요. 잠시 후 다시 해주세요'); throw e; }
    await popup({ img, text: `${name}\n채광장에서 뵙겠습니다 💎`, ok: '닫기' });
  }

  async function check() {
    if (!mine || !cookies || claiming) return;
    claiming = true;
    try {
      for (let guard = 0; guard < 50; guard++) {
        const st = myStat();
        if (Math.floor(st.heart / STEP) > mine.wDone && mine.wLive < 10) await claimFlow('worker');
        else if (Math.floor(st.whip / STEP) > mine.iDone) await claimFlow('idol');
        else break;
      }
    } catch (e) { /* 실패하면 다음 기회에 다시 */ }
    claiming = false;
    renderMine(); maybeProcess();
  }

  // ── 아이돌 계약 만료 처리 (접속할 때) ──
  async function maybeProcess() {
    if (processed || !cookies || !trees || !mine) return;
    processed = true;
    for (const c of cookies.filter(c => c.kind === 'idol' && Date.now() >= c.term + DAY3)) {
      try {
        if (Math.random() < .35) {
          await Store.retire(c.id);
          await popup({ img: IMG.leave, ok: '그동안 고마웠어요', text: (j => TUBE[j] ? `${c.name}은(는) 은퇴후\n[${j}]${TUBE[j][0]}\n${TUBE[j][1]}\n${TUBE[j][2]}\n그동안 감사했습니다.` : `${c.name}은(는) 은퇴후\n[${j}]을(를) 차리기로 결심했습니다.\n그동안 감사했습니다.`)(SHOPS[Math.floor(Math.random() * SHOPS.length)]) });
        } else {
          const others = trees.filter(t => t.id !== me);
          if (!others.length) { await Store.renew(c.id); continue; }
          const t = others[Math.floor(Math.random() * others.length)];
          await Store.transfer(me, c, t.id, nameOf(me) || name);
          await popup({ img: IMG.idol, ok: '잘 가요!', text: `${c.name}은(는) 전속계약 해지로\n이웃 소속사 [${t.name}]로 이적했습니다.` });
        }
      } catch (e) { console.error(e); }
    }
  }

  function onInbox(list) {
    for (const m of list) {
      if (seen.has(m.id)) continue; seen.add(m.id);
      popup({ img: IMG.idol, ok: '잘 부탁드려요!', cls: 'resume', text: `📄 이력서\n쿠키아이돌 [${m.name}]\n이전 소속: [${m.from}]\n\n[${m.name}]이(가) [${m.from}]로부터\n이적하였습니다. 앞으로 잘부탁드립니다!\n2일동안 전속계약을 체결합니다.` })
        .then(() => Store.delInbox(me, m.id)).catch(console.warn);
    }
  }

  // ── 채광장 화면 ──
  function card(c) {
    const b = document.createElement('div'), w = c.kind === 'worker', a = avail(c);
    b.className = 'ck box'; b.dataset.id = c.id;
    const left = Math.max(0, c.term + DAY3 - Date.now());
    b.innerHTML = `<button class="ckimg" type="button" ${w ? '' : 'disabled'} aria-label="${w ? '구박하기' : ''}"></button><b class="nm"></b><span class="sub"></span><span class="bar"><i style="width:${a}%"></i></span><span class="amt"></span>`;
    b.querySelector('.ckimg').innerHTML = w ? IMG.worker : IMG.idol;
    b.querySelector('.nm').textContent = c.name;
    b.querySelector('.sub').textContent = w ? `구박 ${c.clicks}회 · 금 ${'🔸'.repeat(Math.min(5, Math.ceil(c.clicks / 2)))}` : `계약 ${Math.floor(left / 864e5)}일 ${Math.floor(left % 864e5 / 36e5)}시간 남음${c.from ? ' · ' + c.from + ' 출신' : ''}`;
    b.querySelector('.amt').textContent = w ? `채찍 ${a}/100` : `하트 ${a}/100`;
    if (w) b.querySelector('.ckimg').onclick = () => bully(c.id);
    return b;
  }
  function renderMine() {
    if (!mine || !cookies) return;
    $('#wH').textContent = mine.heart; $('#wW').textContent = mine.whip;
    const st = myStat(), ws = cookies.filter(c => c.kind === 'worker'), is = cookies.filter(c => c.kind === 'idol');
    const full = mine.wLive >= 10 && Math.floor(st.heart / STEP) > mine.wDone;
    $('#prog').textContent = `다음 쿠키노동자까지 하트 ${st.heart % STEP}/${STEP}\n다음 쿠키아이돌까지 채찍 ${st.whip % STEP}/${STEP}` + (full ? '\n(노동자 자리가 가득 차서 기다리는 중이에요)' : '');
    const nowT = Date.now(), bn = $('#burn');
    bn.hidden = nowT >= EV_E;
    bn.textContent = nowT < EV_S ? '🔥 12/24~12/25 버닝 이벤트 예정! 채광장 생산량 2배' : '🔥 버닝 이벤트 진행 중! 생산량 2배 (12/25 24시까지)';
    $('#wCount').textContent = `(${ws.length}/10)`;
    $('#workers').replaceChildren(...ws.map(card)); $('#idols').replaceChildren(...is.map(card));
    $('#workers').dataset.empty = ws.length ? '' : '아직 없어요. 하트를 200개 보내보세요!';
    $('#idols').dataset.empty = is.length ? '' : '아직 없어요. 채찍을 200개 보내보세요!';
    const tw = ws.reduce((s, c) => s + avail(c), 0), th = is.reduce((s, c) => s + avail(c), 0);
    $('#collectAll').disabled = !(tw + th);
    $('#collectAll').textContent = tw + th ? `⛏ 전부 수확 (채찍 ${tw} · 하트 ${th})` : '⛏ 수확할 게 아직 없어요';
  }
  async function collectAll() {
    if (busy) return; busy = true; let w = 0, h = 0, lost = 0;
    const CAP = Store.CAP; let curW = Math.min(CAP, mine.whip), curH = Math.min(CAP, mine.heart);   // 상한을 넘는 만큼은 버려짐
    try {
      if (mine.whip > CAP || mine.heart > CAP) { await Store.trim(me); curW = Math.min(CAP, mine.whip); curH = Math.min(CAP, mine.heart); }   // 넘친 재화를 먼저 정리
      for (const c of cookies.filter(c => avail(c) > 0)) {
        const a = avail(c); await Store.collect(me, c, a);
        if (c.kind === 'worker') { const g = Math.min(a, CAP - curW); curW += g; w += g; lost += a - g; }
        else { const g = Math.min(a, CAP - curH); curH += g; h += g; lost += a - g; }
      }
      toast(`💎 수확 완료! 채찍 ${w}개 · 하트 ${h}개` + (lost ? `\n(지갑이 가득 차서 ${lost}개는 버려졌어요)` : ''));
    } catch (e) { oops(e); }
    busy = false;
  }
  async function bully(id) {
    if (busy) return; const c = cookies.find(x => x.id === id); if (!c) return;
    busy = true;
    const broke = Math.random() < Math.min(1, (c.clicks + 1) * D);
    try {
      await Store.bully(me, c, broke);
      const el = document.querySelector(`.ck[data-id="${id}"]`); if (el) { el.classList.remove('ouch'); void el.offsetWidth; el.classList.add('ouch'); }
      toast(mine && mine.whip >= Store.CAP ? '구박 성공! (지갑이 가득 차서 채찍은 버려졌어요)' : '채찍 +3 구박 성공!');
      if (broke) popup({ img: IMG.broken, ok: '흑흑…', text: `무수한 구박으로 인해\n${c.name}가 부서졌습니다` });
    } catch (e) { oops(e); }
    busy = false;
  }

  function start() {
    stop();
    Store.ensureMine(me).then(() => {
      un.push(Store.watchMine(me, m => {
        mine = m; renderMine(); check();
        if ((m.heart > Store.CAP || m.whip > Store.CAP) && !trimming) {   // 상한 넘친 재화는 버림
          trimming = true;
          Store.trim(me).then(done => { if (done) toast(`💎 지갑 상한(${Store.CAP}개)을 넘은 재화는 버려졌어요`); }).catch(console.warn).finally(() => { trimming = false; });
        }
      }));
      un.push(Store.watchCookies(me, l => { cookies = l; renderMine(); check(); }));
      un.push(Store.watchInbox(me, onInbox));
    }).catch(e => { console.warn(e); });
    timer = setInterval(() => { if ($('#s-mine').classList.contains('on')) renderMine(); }, 15000);
  }
  function stop() {
    un.forEach(f => f && f()); un = []; clearInterval(timer);
    mine = cookies = null; processed = false; claiming = false; seen = new Set();
  }

  $('#gem').onclick = () => {
    if (!mine || !cookies) return toast('채광장을 준비하는 중이에요. 잠시 뒤에 눌러주세요');
    show('mine'); renderMine(); ensureGuide();
  };
  $('#mineBack').onclick = () => show('forest');
  $('#mineHelp').onclick = () => popup({ img: IMG.worker, text: GUIDE, ok: '닫기', cls: 'guide' });
  $('#collectAll').onclick = collectAll;

  window.Mine = { start, stop, check, wallet: () => mine && { h: mine.heart, w: mine.whip } };
})();
