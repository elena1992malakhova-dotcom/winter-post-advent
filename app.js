const ageNames = { child: 'дети', teen: 'подростки', adult: 'взрослые' };
const params = new URLSearchParams(location.search);
const preview = false;
const giftPreview = preview && params.get('gift') === '1';
if (giftPreview) location.replace('gift.html?preview=1');
const storageKey = preview ? 'winter-post-2026-preview-v1' : 'winter-post-2026-v1';
let state = {};
try { state = JSON.parse(localStorage.getItem(storageKey)) || {}; } catch {}
state.collected ||= {};
state.notes ||= {};
state.choices ||= {};
let filter = 'all';
const $ = s => document.querySelector(s);
const safe = s => String(s || '').replace(/[&<>"']/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const save = () => localStorage.setItem(storageKey, JSON.stringify(state));
const imagePath = d => `assets/${String(d.day).padStart(2, '0')}.webp`;

function moscowNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Europe/Moscow', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  }).formatToParts(date);
  return Object.fromEntries(parts.filter(p => p.type !== 'literal').map(p => [p.type, Number(p.value)]));
}
function isUnlocked(day, date = new Date()) {
  if (preview) return true;
  const t = moscowNow(date);
  if (t.year !== 2026) return t.year > 2026;
  if (t.month !== 12) return t.month > 12;
  return t.day > day || (t.day === day && (t.hour > 0 || t.minute >= 1));
}
function render() {
  const days = POST.filter(d => filter === 'all' || d.age === filter);
  $('#grid').innerHTML = days.map(d => {
    const open = isUnlocked(d.day);
    return `<button class="tile ${open ? '' : 'locked'} ${state.collected[d.day] ? 'done' : ''}" data-day="${d.day}" aria-label="${open ? `Открыть письмо ${d.day} декабря, ${safe(d.who)}` : `Письмо ${d.day} декабря откроется в 00:01 по московскому времени`}">
      <span class="n">${d.day}</span>
      ${open ? `<img class="thumb" src="${imagePath(d)}" alt="">` : '<div class="thumb blank" aria-hidden="true"><span class="lockIcon">✉</span></div>'}
      <span class="who">${open ? safe(d.who) : 'Запечатанное письмо'}</span>
      <span class="age">${open ? `${ageNames[d.age]} · ${safe(d.topic)}` : `Откроется ${d.day} декабря · 00:01 МСК`}</span>
    </button>`;
  }).join('');
  const count = POST.filter(d => state.collected[d.day]).length;
  $('#progress').textContent = `Собрано марок: ${count} / 24`;
  $('#rewardText').textContent = count === 24
    ? 'Все 24 марки собраны! Они украсят ёлку на странице подарка. Под ней вас ждёт конверт: сотрите защитный слой и выберите ответное письмо.'
    : 'Открывайте письма и собирайте марки. Все 24 марки украсят ёлку на странице подарка, а под ней вас будет ждать конверт с ответным письмом.';
  $('#giftLink').href = preview ? 'gift.html?preview=1' : 'gift.html';
  $('#giftLink').textContent = count === 24 || preview ? 'Открыть подарок' : 'Посмотреть коллекцию и подарок';
  document.querySelectorAll('.tile').forEach(b => b.onclick = () => openDay(Number(b.dataset.day)));
}
function openDay(n) {
  if (!isUnlocked(n)) {
    $('#letter').innerHTML = `<button class="close" aria-label="Закрыть">×</button><div class="lockMessage"><div class="eyebrow">Письмо ${n} / 24</div><h2>Конверт ещё закрыт</h2><p>Он откроется ${n} декабря 2026 года в 00:01 по московскому времени.</p></div>`;
    $('#overlay').classList.add('open');
    $('.close').onclick = closeDay;
    return;
  }
  const d = POST[n - 1];
  $('#letter').innerHTML = `<button class="close" aria-label="Закрыть">×</button><div class="letterTop"><div class="letterArt"><img src="${imagePath(d)}" alt="Акварельная марка: ${safe(d.who)}"></div><div class="letterCopy"><span class="eyebrow">Письмо ${d.day} / 24 · ${ageNames[d.age]}</span><h2>${safe(d.who)}</h2><div class="hint">${safe(d.source)} · ${safe(d.topic)}</div><p class="case">${safe(d.case)}</p></div></div><div class="body"><h3>Как бы вы поступили?</h3><p class="hint">Здесь нет варианта «угадай правильный ответ». Представьте, что это ваш ученик, и выберите, с чего вы бы начали.</p><div class="choices">${d.options.map((o, i) => `<button class="choice ${state.choices[n] === i ? 'selected' : ''}" data-choice="${i}">${safe(o)}</button>`).join('')}</div><div class="choiceFeedback" id="choiceFeedback" ${state.choices[n] === undefined ? 'hidden' : ''}><strong>Если выбрать этот вариант</strong><br>${safe(d.feedback?.[state.choices[n]] || '')}</div><div class="insight" id="insight" ${state.choices[n] === undefined ? 'hidden' : ''}><strong>Как я бы на это посмотрела</strong><br>${safe(d.insight)}</div><div class="task"><strong>Попробуйте сами</strong><br>${safe(d.task)}<textarea id="note" placeholder="Запишите своё решение — оно сохранится в этом браузере">${safe(state.notes[n] || '')}</textarea></div><button class="collect" id="collect">${state.collected[n] ? '✓ Марка в коллекции' : 'Сохранить марку в коллекцию'}</button><p class="hint">Для скретч-подарка соберите все 24 марки.</p></div>`;
  $('#overlay').classList.add('open');
  $('.close').onclick = closeDay;
  $('#collect').onclick = () => {
    state.collected[n] = true; save(); render();
    $('#collect').textContent = '✓ Марка в коллекции';
  };
  $('#note').oninput = e => { state.notes[n] = e.target.value; save(); };
  document.querySelectorAll('.choice').forEach(b => b.onclick = () => {
    state.choices[n] = Number(b.dataset.choice); save();
    document.querySelectorAll('.choice').forEach(x => x.classList.toggle('selected', x === b));
    $('#choiceFeedback').innerHTML = `<strong>Если выбрать этот вариант</strong><br>${safe(d.feedback?.[state.choices[n]] || '')}`;
    $('#choiceFeedback').hidden = false;
    $('#insight').hidden = false;
  });
}
function closeDay() { $('#overlay').classList.remove('open'); }
$('#overlay').onclick = e => { if (e.target.id === 'overlay') closeDay(); };
document.onkeydown = e => { if (e.key === 'Escape') closeDay(); };
document.querySelectorAll('[data-filter]').forEach(b => b.onclick = () => {
  filter = b.dataset.filter;
  document.querySelectorAll('[data-filter]').forEach(x => x.classList.toggle('active', x === b));
  render();
});

if (preview) {
  $('#previewNote').hidden = false;
  $('#previewNote').innerHTML = giftPreview
    ? 'Предпросмотр подарка. <a href="gift.html?preview=1">Открыть страницу подарка</a> или <a href="?preview=1">вернуться ко всем письмам</a>.'
    : 'Это предпросмотр: здесь можно открыть все 24 письма. <a href="gift.html?preview=1">Посмотреть подарок</a>. Марки и заметки здесь не влияют на обычный календарь.';
}
render();
function unlockSignature() {
  const t = moscowNow();
  return `${t.year}-${t.month}-${t.day}-${t.hour === 0 && t.minute === 0 ? 'before' : 'after'}`;
}
let lastUnlockSignature = unlockSignature();
setInterval(() => {
  const current = unlockSignature();
  if (current !== lastUnlockSignature) {
    lastUnlockSignature = current;
    render();
  }
}, 1000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) {
    lastUnlockSignature = unlockSignature();
    render();
  }
});
