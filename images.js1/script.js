'use strict';

/* ══ פרטי קשר תקשו״ב ══
   הכפתור "פנה לתקשו״ב לטיפול" שבתחתית הסעיף משתמש ב-mailto.
   כך Windows / הדפדפן יכולים לפתוח חלון בחירת אפליקציה (Outlook / Chrome / אפליקציית מייל אחרת),
   בלי להוסיף כפתורים נוספים באתר.
   אם מוגדרת כבר אפליקציית ברירת מחדל למייל - המחשב עשוי לפתוח אותה ישר. */
const TIKSHOV_PHONE = '03-1234567'; // נשאר לטקסטים קיימים אם יש שימוש במספר
const TIKSHOV_EMAIL = ''; // אפשר לשים כאן כתובת מייל של תקשו״ב. אם ריק - המשתמש יבחר אפליקציה וימלא יעד
const TIKSHOV_MAIL_SUBJECT = 'פנייה לתקשו״ב לטיפול';

/* ══ Force correct initial state ══
   בעיה שתוקנה: קופסאות "תיקון" (fix-box), קופסאות "הצלחה" (done-box),
   וקופסאות יצירת קשר היו נפתחות אוטומטית בטעינת העמוד כי חלק מהן
   לא סומנו כ-hidden ב-HTML. הפונקציה הזו מבטיחה שהן יהיו סגורות
   בהתחלה תמיד, ללא תלות ב-HTML, ותיפתחנה רק בתגובה ללחיצה בפועל. */
function forceInitialHiddenState() {
  document.querySelectorAll('.fix-box, .done-box, .contact-inline').forEach(el => {
    el.hidden = true;
  });
  document.querySelectorAll('[id^="contact-"]').forEach(el => {
    el.hidden = true;
  });
  ['p_usb', 'p_net', 'p_hasip', 'p_noip'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  });
  document.querySelectorAll('.contact-box').forEach(el => {
    el.hidden = true;
  });
}
/* ══ הפיכת כפתור "פנה לתקשו״ב" לקישור פנייה שמפעיל את בחירת האפליקציה במחשב ══ */
function buildTikshovMailto(message) {
  const body = [
    'שלום צוות תקשו״ב,',
    '',
    message || 'הבעיה לא טופלה – יש ליצור קשר עם צוות התקשו״ב',
    '',
    'נא לטפל בפנייה.',
    ''
  ].join('\n');

  return 'mailto:' + encodeURIComponent(TIKSHOV_EMAIL) +
    '?subject=' + encodeURIComponent(TIKSHOV_MAIL_SUBJECT) +
    '&body=' + encodeURIComponent(body);
}

function applyTikshovPhone() {
  document.querySelectorAll('.tikshov-phone-text').forEach(el => {
    el.textContent = TIKSHOV_PHONE;
  });

  document.querySelectorAll('.tikshov-call').forEach(a => {
    a.href = buildTikshovMailto();

    a.addEventListener('click', () => {
      const box = a.closest('.contact-box');
      const msg = box ? box.querySelector('.contact-box-sub') : null;
      a.href = buildTikshovMailto(msg ? msg.textContent.trim() : '');
    });
  });
}
document.addEventListener('DOMContentLoaded', applyTikshovPhone);

document.addEventListener('DOMContentLoaded', forceInitialHiddenState);

/* ══ Step expand/collapse ══
   כל שלב (wstep) סגור כברירת מחדל, כולל שלב 1. הלחיצה על כותרת
   השלב היא הדרך היחידה לפתוח אותו - שום שלב לא נפתח אוטומטית. */
function toggleWstepBody(header) {
  const step = header.closest('.wstep');
  if (!step || step.classList.contains('locked')) return;
  const body = step.querySelector('.wstep-body');
  const chev = header.querySelector('.wstep-chevron');
  if (!body) return;
  const isOpen = step.classList.contains('expanded');
  if (isOpen) {
    slideUp(body);
    step.classList.remove('expanded');
    if (chev) chev.classList.remove('open');
  } else {
    slideDown(body);
    step.classList.add('expanded');
    if (chev) chev.classList.add('open');
  }
}

function initWstepToggles() {
  document.querySelectorAll('.wstep-header').forEach(header => {
    if (header.querySelector('.wstep-chevron')) return;
    const chev = document.createElement('i');
    chev.className = 'ti ti-chevron-down wstep-chevron';
    header.appendChild(chev);
    header.addEventListener('click', () => toggleWstepBody(header));
  });
}
document.addEventListener('DOMContentLoaded', initWstepToggles);

/* ══ Sidebar ══ */
function toggleSidebar() {
  const sb  = document.getElementById('sidebar');
  const ov  = document.getElementById('sidebarOverlay');
  const tog = document.getElementById('sidebarToggle');
  const isOpen = sb.classList.toggle('open');
  ov.classList.toggle('show', isOpen);
  tog.style.display = isOpen ? 'none' : '';
}

function sbToggleGroup(id) {
  const items = document.getElementById(id);
  const chev  = document.getElementById('chev-' + id);
  const willOpen = !items.classList.contains('open');

  // סגור את כל הנושאים האחרים בסיידבר (אקורדיון - נושא אחד פתוח בכל רגע)
  document.querySelectorAll('.sb-items.open').forEach(el => {
    if (el !== items) {
      el.classList.remove('open');
      const otherChev = document.getElementById('chev-' + el.id);
      if (otherChev) otherChev.classList.remove('open');
    }
  });

  items.classList.toggle('open', willOpen);
  if (chev) chev.classList.toggle('open', willOpen);
}

/* jump from sidebar straight to a step */
function jumpToStep(sectionName, stepId) {
  toggleSidebar();
  // open correct section
  ['power','display','network'].forEach(n => {
    document.getElementById('sec-' + n).hidden = (n !== sectionName);
  });
  document.getElementById('main-menu').hidden = true;

  // unlock & activate target step
  const target = document.getElementById(stepId);
  if (target) {
    target.classList.remove('locked');
    target.classList.add('active');
    setTimeout(() => smoothScrollTo(target, 90), 200);
  }
}

/* ══ Catalog jump ══ */
function toggleCatSection(id) {
  const items = document.getElementById(id);
  const chev  = document.getElementById("chev-" + id);
  const willOpen = !items.classList.contains("open");

  // סגור את כל הקטגוריות האחרות בעמוד הראשי (אקורדיון - קטגוריה אחת פתוחה בכל רגע)
  document.querySelectorAll('.cat-section-items.open').forEach(el => {
    if (el !== items) {
      el.classList.remove('open');
      const otherChev = document.getElementById('chev-' + el.id);
      if (otherChev) otherChev.classList.remove('open');
    }
  });

  items.classList.toggle("open", willOpen);
  if (chev) chev.classList.toggle("open", willOpen);
}

function jumpTo(name) {
  ['power','display','network'].forEach(n => {
    document.getElementById('sec-' + n).hidden = (n !== name);
  });
  document.getElementById('main-menu').hidden = true;
  smoothScrollTo(document.getElementById('sec-' + name), 60);
}

/* ══ Section nav ══ */
function openSection(name) {
  document.getElementById('main-menu').hidden = true;
  document.getElementById('sec-' + name).hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function closeSection(name) {
  resetSection(name);
  document.getElementById('sec-' + name).hidden = true;
  document.getElementById('main-menu').hidden = false;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function resetSection(name) {
  const tikshovBox = document.getElementById('tikshov-box-' + name);
  if (tikshovBox) tikshovBox.hidden = true;

  const sec = document.getElementById('sec-' + name);
  sec.querySelectorAll('.wstep').forEach((s, i) => {
    s.classList.remove('done','active','locked');
    if (i === 0) s.classList.add('active');
    else         s.classList.add('locked');
    const lbl = s.querySelector('.step-label');
    if (lbl && lbl.dataset.orig) lbl.textContent = lbl.dataset.orig;
  });
  sec.querySelectorAll('.fix-box').forEach(f => slideUp(f));
  sec.querySelectorAll('.wstep-badge').forEach(b => { b.innerHTML = ''; });
  sec.querySelectorAll('.done-box').forEach(d => { d.hidden = true; });
  ['net-cable','net-wifi'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.hidden = true;
    el.querySelectorAll('.wstep').forEach(s => { s.classList.remove('done','active'); s.classList.add('locked'); });
    el.querySelectorAll('.fix-box').forEach(f => slideUp(f));
    el.querySelectorAll('.wstep-badge').forEach(b => { b.innerHTML = ''; });
  });
}

/* ══ Scroll ══ */
function smoothScrollTo(el, offset) {
  if (!el) return;
  setTimeout(() => {
    const top = el.getBoundingClientRect().top + window.scrollY - (offset || 80);
    window.scrollTo({ top, behavior: 'smooth' });
  }, 60);
}

/* ══ Slide animation ══ */
function slideDown(el) {
  if (!el) return;
  el.hidden = false;
  el.style.maxHeight = '0';
  el.style.opacity   = '0';
  el.style.overflow  = 'hidden';
  el.style.transition = 'max-height 0.38s ease, opacity 0.28s ease';
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.style.maxHeight = (el.scrollHeight + 80) + 'px';
    el.style.opacity   = '1';
  }));
}

function slideUp(el) {
  if (!el || el.hidden) return;
  el.style.transition = 'max-height 0.28s ease, opacity 0.2s ease';
  el.style.maxHeight  = '0';
  el.style.opacity    = '0';
  setTimeout(() => { el.hidden = true; el.style.maxHeight = ''; el.style.opacity = ''; }, 300);
}

/* ══ Steps ══ */
function stepOk(prefix, n) {
  const step  = document.getElementById(prefix + n);
  const badge = document.getElementById(prefix + n + '-badge');
  const fix   = document.getElementById(prefix + n + '-fix');
  if (!step) return;
  step.classList.remove('active'); step.classList.add('done');
  const lbl = step.querySelector('.step-label');
  if (lbl) { lbl.dataset.orig = lbl.textContent; lbl.textContent = '✓'; }
  if (badge) badge.innerHTML = '<span class="badge-ok">תקין ✓</span>';
  if (fix && !fix.hidden) slideUp(fix);
  const next = document.getElementById(prefix + (n + 1));
  if (next) setTimeout(() => { next.classList.remove('locked'); next.classList.add('active'); smoothScrollTo(next, 100); }, 300);
}

function stepFail(prefix, n) {
  const step  = document.getElementById(prefix + n);
  const badge = document.getElementById(prefix + n + '-badge');
  const fix   = document.getElementById(prefix + n + '-fix');
  if (step)  step.classList.add('active');
  if (badge) badge.innerHTML = '<span class="badge-fail">נדרשת בדיקה</span>';
  if (fix && fix.hidden) { slideDown(fix); setTimeout(() => smoothScrollTo(fix, 120), 120); }
}

function retryStep(prefix, n) {
  const badge = document.getElementById(prefix + n + '-badge');
  const fix   = document.getElementById(prefix + n + '-fix');
  if (badge) badge.innerHTML = '';
  slideUp(fix);
}

/* ══ Network ══ */
function netChoice(type) {
  stepOk('n', 1);
  if (type === 'cable') {
    document.getElementById('net-cable').hidden = false;
    setTimeout(() => { const el = document.getElementById('n2'); if (el) { el.classList.remove('locked'); el.classList.add('active'); smoothScrollTo(el, 100); } }, 320);
  } else {
    document.getElementById('net-wifi').hidden = false;
    setTimeout(() => { const el = document.getElementById('w2'); if (el) { el.classList.remove('locked'); el.classList.add('active'); smoothScrollTo(el, 100); } }, 320);
  }
}

function wifiStep(n, ok) { if (ok) stepOk('w', n); else stepFail('w', n); }
function wifiRetry(n)    { retryStep('w', n); }

function sectionDone(name) {
  const done = document.getElementById(name + '-done');
  if (done) { done.hidden = false; smoothScrollTo(done, 80); }
}

/* ══ Broken image fallback ══ */
document.querySelectorAll('.step-img').forEach(img => {
  img.addEventListener('error', () => { img.style.display = 'none'; });
});

/* ══ Printer wizard ══ */
function printerChoice(type) {
  // mark n3 done
  const n3 = document.getElementById('n3');
  n3.classList.remove('active'); n3.classList.add('done');
  const lbl = n3.querySelector('.step-label');
  if (lbl) { lbl.dataset.orig = lbl.textContent; lbl.textContent = '✓'; }

  if (type === 'usb') {
    showPrinterStep('p_usb');
  } else {
    showPrinterStep('p_net');
  }
}

function showPrinterStep(id) {
  ['p_usb','p_net','p_hasip','p_noip'].forEach(s => {
    const el = document.getElementById(s);
    if (el) el.style.display = 'none';
  });
  const el = document.getElementById(id);
  if (el) {
    el.style.display = '';
    el.classList.remove('locked');
    el.classList.add('active');
    smoothScrollTo(el, 100);
  }
}

function printerHasIP() {
  const el = document.getElementById('p_net');
  if (el) { el.classList.remove('active'); el.classList.add('done'); }
  showPrinterStep('p_hasip');
}

function printerNoIP() {
  const el = document.getElementById('p_net');
  if (el) { el.classList.remove('active'); el.classList.add('done'); }
  showPrinterStep('p_noip');
}

function printerNotFixed(type) {
  const messages = {
    usb:  'המדפסת לא טופלה (חיבור USB) – יש ליצור קשר עם צוות התקשו״ב',
    net:  'המדפסת לא טופלה – יש ליצור קשר עם צוות התקשו״ב',
    noip: 'המדפסת לא מקבלת IP ולא טופלה – יש ליצור קשר עם צוות התקשו״ב'
  };
  contactTikshov('network', messages[type] || 'המדפסת לא טופלה – יש ליצור קשר עם צוות התקשו״ב');
}

function printerDone() {
  ['p_usb','p_net','p_hasip','p_noip'].forEach(s => {
    const el = document.getElementById(s);
    if (el && el.style.display !== 'none') {
      el.classList.remove('active'); el.classList.add('done');
    }
  });
  const n4 = document.getElementById('n4');
  if (n4) {
    n4.classList.remove('locked'); n4.classList.add('active');
    smoothScrollTo(n4, 100);
  } else {
    sectionDone('network');
  }
}

/* ══ פנייה לתקשו״ב ══
   הפונקציה הזו היא הבסיס לפיצ'ר "פתרון לא עבד": בכל מקום באתר שבו
   המשתמש מדווח שפתרון מסוים לא עזר, אנחנו מפנים אותו למטה, לתיבת
   "פנה לתקשו״ב לטיפול" הגדולה שבתחתית הסעיף (אותה תיבה שמופיעה
   גם בסוף שלבי המדפסת), עם הודעה שמתארת את הבעיה הספציפית שלא נפתרה. */
function contactTikshov() {
  ['p_usb','p_net','p_hasip','p_noip'].forEach(s => {
    const el = document.getElementById(s);
    if (el) el.style.display = 'none';
  });

  let section = 'network';
  ['power','display','network'].forEach(name => {
    const sec = document.getElementById('sec-' + name);
    if (sec && !sec.hidden) section = name;
  });

  const box = document.getElementById('tikshov-box-' + section);
  if (box) {
    box.hidden = false;
    box.style.display = '';
    smoothScrollTo(box, 80);
  }
}

/* ══ התחל מחדש מתוך תיבת הפנייה לתקשו״ב ══
   סוגר את תיבת "פנה לתקשו״ב" ומאפס את כל הסעיף (חוזר לשלב 1),
   בדיוק כמו כפתור "בדיקה נוספת" שבתיבת ההצלחה. */
function tikshovRestart(section) {
  section = section || 'network';
  const box = document.getElementById('tikshov-box-' + section);
  if (box) box.hidden = true;
  resetSection(section);
}

/* ══ קביעת הסעיף לפי מזהה השלב (p1..p4 / d1..d3 / n1,n2,n4) ══ */
function sectionForStepId(id) {
  if (!id) return 'network';
  if (id[0] === 'p') return 'power';
  if (id[0] === 'd') return 'display';
  return 'network';
}

function resetPrinter() {
  ['p_usb','p_net','p_hasip','p_noip'].forEach(s => {
    const el = document.getElementById(s);
    if (el) { el.style.display = 'none'; el.classList.remove('done','active'); el.classList.add('locked'); }
  });
  document.querySelectorAll('#pusb-fix,#phasip-fix,#pnoip-fix').forEach(f => slideUp(f));
  const box = document.getElementById('tikshov-box-network');
  if (box) box.hidden = true;
  const n3 = document.getElementById('n3');
  if (n3) {
    n3.classList.remove('done'); n3.classList.add('active');
    const lbl = n3.querySelector('.step-label');
    if (lbl && lbl.dataset.orig) lbl.textContent = lbl.dataset.orig;
  }
}

/* ══ כפתור "לא עובד" בתוך שלב ══
   במקום לפתוח תיבת קשר קטנה בתוך השלב עצמו, מפנים את המשתמש למטה,
   לתיבת "פנה לתקשו״ב לטיפול" של הסעיף (ראו contactTikshov). */
function showContactBox(id) {
  const box = document.getElementById('contact-' + id);
  if (box) {
    box.hidden = false;
    smoothScrollTo(box, 100);
  }
}

/* ══ Lightbox ══ */
document.addEventListener('click', e => {
  if (e.target.classList.contains('step-img')) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.onclick = () => lb.remove();
    const img = document.createElement('img');
    img.src = e.target.src;
    const btn = document.createElement('button');
    btn.className = 'lightbox-close';
    btn.innerHTML = '✕';
    btn.onclick = ev => { ev.stopPropagation(); lb.remove(); };
    lb.appendChild(img);
    lb.appendChild(btn);
    document.body.appendChild(lb);
  }
});

