'use strict';

/* עדכוני תוכן: IP תקין, DisplayPort ופרטי מוקד מחשו״ב. */
(function () {
  const PHONE = '518-1519';

  function setButtonText(button, text) {
    if (!button) return;
    const icon = button.querySelector('i');
    button.textContent = '';
    if (icon) button.appendChild(icon);
    button.appendChild(document.createTextNode(' ' + text));
  }

  function buildMachshuvMailto(message) {
    const body = [
      'שלום צוות מחשו״ב,',
      '',
      message || 'הבעיה לא טופלה – יש ליצור קשר עם צוות המחשו״ב',
      '',
      'נא לטפל בפנייה.',
      ''
    ].join('\n');

    return 'mailto:?subject=' + encodeURIComponent('פנייה למחשו״ב') +
      '&body=' + encodeURIComponent(body);
  }

  function applyRequestedUpdates() {
    document.querySelectorAll('.contact-box').forEach(box => {
      const title = box.querySelector('.contact-box-title');
      const sub = box.querySelector('.contact-box-sub');
      const link = box.querySelector('.tikshov-call');

      if (title) title.textContent = 'פנייה למחשו״ב';
      if (sub) sub.textContent = 'הבעיה לא טופלה – יש ליצור קשר עם צוות המחשו״ב';

      let phone = box.querySelector('.contact-box-phone');
      if (!phone) {
        phone = document.createElement('div');
        phone.className = 'contact-box-phone';
        if (link) box.insertBefore(phone, link);
        else box.appendChild(phone);
      }
      phone.innerHTML = 'מוקד מחשו״ב: <span dir="ltr">' + PHONE + '</span>';
      phone.style.cssText = 'color:#F59E0B;font-size:18px;font-weight:700;margin:.45rem 0 1rem;text-align:center;';

      if (link) {
        setButtonText(link, 'פתח פנייה למחשו״ב');
        link.href = buildMachshuvMailto(sub ? sub.textContent.trim() : '');
        link.addEventListener('click', () => {
          link.href = buildMachshuvMailto(sub ? sub.textContent.trim() : '');
        });
      }
    });

    document.querySelectorAll('.contact-inline-title').forEach(el => {
      const icon = el.querySelector('i');
      el.textContent = '';
      if (icon) el.appendChild(icon);
      el.appendChild(document.createTextNode(' פנייה למחשו״ב'));
    });

    document.querySelectorAll('.contact-inline .btn-contact').forEach(btn => {
      setButtonText(btn, 'פתח פנייה למחשו״ב');
    });

    const n2 = document.getElementById('n2');
    if (n2) {
      const labels = n2.querySelectorAll('.ip-label');
      const values = n2.querySelectorAll('.ip-value');
      if (labels[0]) labels[0].textContent = '✅ ה־IP התקין הוא:';
      if (values[0]) values[0].textContent = '10.54.217.38';
      setButtonText(n2.querySelector('.btn-yes'), 'יש IP תקין (10.54.217.38)');
    }

    const d2 = document.getElementById('d2');
    if (d2) {
      const title = d2.querySelector('.wstep-title');
      const sub = d2.querySelector('.wstep-sub');
      const hint = d2.querySelector('.hint-box');
      const fixList = d2.querySelector('.fix-box ul');

      if (title) title.textContent = 'כבל תמונה (DisplayPort / HDMI / VGA)';
      if (sub) sub.textContent = 'האם אחד משלושת הכבלים מחובר מהמחשב למסך?';
      if (hint) {
        hint.innerHTML =
          '<i class="ti ti-hdmi"></i>' +
          '<strong>DisplayPort (DP)</strong> – כבל שחור עם פינה אחת משופעת · ' +
          '<strong>HDMI</strong> – כבל שטוח שחור · ' +
          '<strong>VGA</strong> – כבל כחול עם 15 סיכות ו־2 ברגים';
      }
      if (fixList) {
        fixList.innerHTML =
          '<li>חבר DisplayPort, HDMI או VGA מגב המחשב לכניסה המתאימה בגב המסך</li>' +
          '<li>אם VGA – הדק את הברגים משני הצדדים</li>' +
          '<li>לחץ "Input / Source" במסך ובחר DP, HDMI או VGA</li>';
      }
    }

    document.querySelectorAll('[onclick]').forEach(el => {
      const action = el.getAttribute('onclick') || '';
      if (!action.includes("jumpToStep('display','d2')")) return;

      if (el.classList.contains('sb-item')) {
        el.textContent = 'שלב 2 – כבל DisplayPort / HDMI / VGA';
      }
      const text = el.querySelector('.cat-item-text');
      if (text) text.textContent = 'כבל תמונה – DisplayPort / HDMI / VGA';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyRequestedUpdates);
  } else {
    applyRequestedUpdates();
  }
})();
