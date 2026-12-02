const params = new URLSearchParams(location.search);
const preview = false;
const key = preview ? 'winter-post-2026-preview-v1' : 'winter-post-2026-v1';
let state = {};
try { state = JSON.parse(localStorage.getItem(key)) || {}; } catch {}
state.collected ||= {};
const $ = selector => document.querySelector(selector);
const safe = value => String(value || '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const save = () => localStorage.setItem(key, JSON.stringify(state));
const count = Array.from({length:24}, (_, i) => i + 1).filter(day => state.collected[day]).length;

const rows = [
  [180, [350]], [250, [290, 350, 410]], [320, [260, 350, 440]],
  [390, [230, 310, 390, 470]], [460, [190, 285, 415, 510]],
  [530, [170, 280, 420, 530]], [600, [145, 245, 350, 455, 555]]
];
const svgNS = 'http://www.w3.org/2000/svg';
function svg(tag, attributes) {
  const el = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  return el;
}
let day = 0;
for (const [y, positions] of rows) {
  for (const x of positions) {
    day++;
    const earned = preview || !!state.collected[day];
    const group = svg('g', {transform:`translate(${x} ${y})`});
    group.append(svg('path', {d:'M0 -37V-24',stroke:'#d6c18c','stroke-width':'2'}));
    group.append(svg('rect', {x:-23,y:-24,width:46,height:49,rx:9,fill:earned ? '#fff8e6' : '#bcc9b9'}));
    if (earned) {
      const clip = svg('clipPath', {id:`stamp-${day}`});
      clip.append(svg('rect', {x:-21,y:-22,width:42,height:45,rx:7}));
      group.append(clip);
      group.append(svg('image', {x:-21,y:-22,width:42,height:45,href:`assets/${String(day).padStart(2,'0')}.webp`,'preserveAspectRatio':'xMidYMid slice','clip-path':`url(#stamp-${day})`}));
    }
    group.append(svg('rect', {x:-23,y:-24,width:46,height:49,rx:9,fill:'none',stroke:earned ? '#d9bc79' : '#9daea1','stroke-width':'2.5','stroke-dasharray':'4 2'}));
    group.append(svg('circle', {cx:0,cy:10,r:12,fill:'#fff8e6',opacity:earned ? '.95' : '.7'}));
    const number = svg('text', {x:0,y:15,'text-anchor':'middle','font-family':'Georgia, serif','font-size':'13','font-weight':'bold',fill:earned ? '#375849' : '#718576'});
    number.textContent = day;
    group.append(number);
    $('#ornaments').append(group);
  }
}

if (preview) {
  $('#previewNote').hidden = false;
  $('#backLink').href = 'index.html?preview=1';
}
if (!preview && count !== 24) {
  $('.intro p').textContent = 'Каждая собранная марка становится украшением на ёлке. Когда появятся все 24, откройте конверт с ответным письмом под ней.';
  $('#locked').hidden = false;
  $('#progress').textContent = `Собрано марок: ${count} / 24`;
  $('#locked .button').href = 'index.html';
} else {
  $('#unlocked').hidden = false;
  $('#skip').onclick = reveal;
  document.querySelectorAll('[data-reply]').forEach(button => button.onclick = () => showReply(Number(button.dataset.reply)));
  makeScratch();
}

function showReply(index) {
  const letter = replyLetters[index];
  if (!letter) return;
  state.replyLetter = index;
  save();
  document.querySelectorAll('[data-reply]').forEach((button, i) => {
    button.classList.toggle('active', i === index);
    button.setAttribute('aria-pressed', String(i === index));
  });
  $('#replyLetter').innerHTML = `<span class="eyebrow">Ответное письмо · ${safe(letter.audience)}</span><h3>${safe(letter.title)}</h3><p>${safe(letter.lead)}</p><h4>Что спросить</h4><ul>${letter.ask.map(q => `<li>${safe(q)}</li>`).join('')}</ul><h4>Чего не делать сгоряча</h4><p>${safe(letter.avoid)}</p><h4>Первый шаг</h4><p>${safe(letter.step)}</p><div class="words"><strong>Можно сказать так</strong><p>${safe(letter.words)}</p></div>`;
  $('#replyLetter').hidden = false;
  $('#replyLetter').scrollIntoView({behavior:'smooth',block:'start'});
}
function reveal() {
  $('#scratch canvas')?.remove();
  $('#skip').hidden = true;
  $('#replyArea').hidden = false;
  $('#consult').hidden = false;
  if (!preview) { state.giftOpened = true; save(); }
  if (state.replyLetter !== undefined) showReply(state.replyLetter);
  else $('#replyArea').scrollIntoView({behavior:'smooth',block:'start'});
}
function makeScratch() {
  const canvas = $('#scratch canvas');
  if (state.giftOpened && !preview) { reveal(); return; }
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0,0,860,264);
  grad.addColorStop(0,'#a5a8a2'); grad.addColorStop(.55,'#c4c5bc'); grad.addColorStop(1,'#929d97');
  ctx.fillStyle = grad; ctx.fillRect(0,0,860,264);
  ctx.fillStyle = '#fffaf0'; ctx.font = 'bold 43px Georgia'; ctx.textAlign = 'center';
  ctx.fillText('Сотрите защитный слой',430,148);
  let drawing = false;
  function erase(event) {
    if (!drawing) return;
    const rect = canvas.getBoundingClientRect();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc((event.clientX - rect.left)*860/rect.width,(event.clientY - rect.top)*264/rect.height,47,0,Math.PI*2);
    ctx.fill();
  }
  canvas.onpointerdown = event => { drawing = true; canvas.setPointerCapture(event.pointerId); erase(event); };
  canvas.onpointermove = erase;
  canvas.onpointerup = () => {
    drawing = false;
    const pixels = ctx.getImageData(0,0,860,264).data;
    let erased = 0;
    for (let i=3;i<pixels.length;i+=4) if (pixels[i]<40) erased++;
    if (erased/(860*264)>.30) reveal();
  };
  canvas.onpointercancel = () => { drawing = false; };
}
