// Discord 초대 링크는 이 한 줄만 바꾸면 모든 커뮤니티 페이지의 참여 버튼이 켜진다.
// 예: const DISCORD_INVITE = 'https://discord.gg/xxxxxxx';
const DISCORD_INVITE = 'https://discord.gg/nZ5fT333vr';

const T = window.COMMUNITY_T;
const LANGS = Object.keys(T);
const sel = document.getElementById('lang');
let lang = 'en';

function pick() {
  const q = new URLSearchParams(location.search).get('lang');
  if (LANGS.includes(q)) return q;
  try { const s = localStorage.getItem('lang'); if (LANGS.includes(s)) return s; } catch (e) {}
  for (const l of navigator.languages || [navigator.language || 'en']) {
    const c = String(l).toLowerCase(), b = c.split('-')[0];
    if (c === 'zh-tw' || c === 'zh-hk' || c === 'zh-mo' || c.includes('hant')) return 'zh-TW';
    if (b === 'zh') return 'zh-CN';
    if (b === 'pt') return 'pt-BR';
    if (b === 'in') return 'id';
    if (['ko','ja','es','th','fr','de','it','ru','id','vi','tr','hi','pl','nl','ar'].includes(b)) return b;
    if (b === 'en') return 'en';
  }
  return 'en';
}
// 한국어: 괄호·가운뎃점·% 뒤에서 단어가 끊기지 않게 붙인다
const glue = s => lang === 'ko' ? s.replace(/(\S)\(/g, '$1⁠(').replace(/([%)])(?=[가-힣])/g, '$1⁠').replace(/·/g, '⁠·⁠') : s;
const tr = k => T[lang][k] || T.en[k];

function apply(l) {
  lang = l;
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  sel.value = l;
  for (const n of document.querySelectorAll('[data-i18n]')) n.textContent = glue(tr(n.dataset.i18n));
  for (const n of document.querySelectorAll('[data-ph]')) n.placeholder = tr(n.dataset.ph);
  for (const im of document.querySelectorAll('img[data-name]')) {
    const src = '/images/' + im.dataset.name + (im.dataset.langs.split(' ').includes(l) ? '-' + l : '') + '.webp';
    if (!im.src.endsWith(src)) im.src = src;
  }
}
sel.onchange = () => { try { localStorage.setItem('lang', sel.value); } catch (e) {} apply(sel.value); };

if (/^https:\/\//.test(DISCORD_INVITE)) {
  for (const b of document.querySelectorAll('button.discord')) {
    const a = document.createElement('a');
    a.className = 'btn fill discord'; a.href = DISCORD_INVITE; a.target = '_blank'; a.rel = 'noopener';
    a.dataset.i18n = b.dataset.i18n;
    b.replaceWith(a);
  }
  for (const n of document.querySelectorAll('.soonline')) n.remove();
}

// 의견 양식: 아무것도 저장하거나 전송하지 않고 방문자의 메일 앱에 내용을 담아 연다.
const form = document.querySelector('form[data-app]');
if (form) {
  const compose = () => {
    const f = form.elements;
    const subject = '[' + form.dataset.app + '] ' + T.en[f.type.value];
    const body = [tr('f_device') + ': ' + f.device.value, tr('f_ver') + ': ' + f.ver.value, '', tr('f_msg'), f.msg.value].join('\r\n');
    return {subject, body};
  };
  form.onsubmit = e => {
    e.preventDefault();
    const m = compose();
    location.href = 'mailto:dirtywayonly@gmail.com?subject=' + encodeURIComponent(m.subject) + '&body=' + encodeURIComponent(m.body);
  };
  const copy = form.querySelector('.copy');
  copy.onclick = async () => {
    const m = compose();
    try { await navigator.clipboard.writeText(m.subject + '\r\n\r\n' + m.body); } catch (e) { return; }
    copy.textContent = tr('f_copied');
    setTimeout(() => { copy.textContent = tr('f_copy'); }, 1800);
  };
}
apply(pick());
