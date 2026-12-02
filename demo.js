'use strict';

(() => {
  const form = document.getElementById('form');
  const date = document.getElementById('date');
  const chips = document.getElementById('chips');
  const done = document.getElementById('done');
  const name = document.getElementById('name');
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const label = iso => Number(iso.slice(5, 7)) + '月' + Number(iso.slice(8, 10)) +
    '日（' + weekdays[Reservation.weekday(iso)] + '）';
  // サンプルの想定日（品書きが十一月のため固定）。実店舗では () => new Date() にする。
  // テスト時は読み込み前に window.reservationNow を関数として設定する。
  const clock = typeof window.reservationNow === 'function' ? window.reservationNow
    : () => new Date('2026-11-12T10:00:00+09:00');

  function showError(input, message) {
    input.closest('.field').classList.toggle('invalid', Boolean(message));
    input.setAttribute('aria-invalid', String(Boolean(message)));
    document.getElementById('e-' + input.id).textContent = message;
  }

  let displayedPeriod;
  function refresh() {
    const period = Reservation.windowFor(clock());
    const key = period.today + ':' + period.min + ':' + period.max;
    if (displayedPeriod === key) return period;
    displayedPeriod = key;
    date.min = period.min;
    date.max = period.max;
    const daysToWednesday = (3 - Reservation.weekday(period.today) + 7) % 7;
    document.getElementById('t-today').textContent = label(period.today) +
      (daysToWednesday ? 'の店頭' : 'は定休日です');
    document.getElementById('t-off').textContent = daysToWednesday
      ? label(Reservation.addDays(period.today, daysToWednesday)) : '本日（水）';
    document.getElementById('t-open').textContent = label(period.max) + '受取分まで';
    document.getElementById('h-date').textContent = label(period.min) + 'から' +
      label(period.max) + 'まで（水曜を除く）。締切は前日17時（日本時間）です。';

    chips.replaceChildren();
    for (let day = period.min; day <= period.max && chips.children.length < 5; day = Reservation.addDays(day, 1)) {
      if (Reservation.validate(day, period)) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chip';
      button.textContent = label(day);
      button.dataset.date = day;
      button.setAttribute('aria-pressed', String(date.value === day));
      button.addEventListener('click', () => {
        date.value = day;
        date.dispatchEvent(new Event('input'));
      });
      chips.append(button);
    }
    return period;
  }

  date.addEventListener('input', () => {
    showError(date, Reservation.validate(date.value, refresh()));
    chips.querySelectorAll('.chip').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.date === date.value));
    });
    done.classList.remove('show');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    const dateError = Reservation.validate(date.value, refresh());
    const nameError = name.value.trim() ? '' : 'お名前を入力してください。';
    showError(name, nameError);
    showError(date, dateError);
    done.classList.remove('show');
    if (nameError || dateError) {
      (nameError ? name : date).focus();
      return;
    }
    const plan = form.querySelector('input[name=plan]:checked').parentElement;
    document.getElementById('sum').textContent = '受け取り：' + label(date.value) +
      document.getElementById('time').value + '／内容：' + plan.querySelector('span').textContent +
      ' ' + plan.querySelector('em').textContent + '／お名前：' + name.value.trim() + ' 様';
    done.classList.add('show');
    done.scrollIntoView({ block: 'center' });
  });

  refresh();
  document.getElementById('preview').disabled = false;
  if ('IntersectionObserver' in window) {
    const visible = { top: true, reserve: false };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) visible[entry.target.id] = entry.isIntersecting;
      document.getElementById('cta-bar').classList.toggle('show', !visible.top && !visible.reserve);
    });
    observer.observe(document.getElementById('top'));
    observer.observe(document.getElementById('reserve'));
  }
})();
