'use strict';

const Reservation = (() => {
  const tokyo = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  });
  const addDays = (iso, days) => {
    const day = new Date(iso + 'T00:00:00Z');
    day.setUTCDate(day.getUTCDate() + days);
    return day.toISOString().slice(0, 10);
  };
  const weekday = iso => new Date(iso + 'T00:00:00Z').getUTCDay();

  function windowFor(now = new Date()) {
    const values = Object.fromEntries(tokyo.formatToParts(now).map(part => [part.type, part.value]));
    const today = [values.year, values.month, values.day].join('-');
    const afterCutoff = Number(values.hour) >= 17;
    const end = addDays(today, 6);
    return {
      today,
      tomorrow: addDays(today, 1),
      min: addDays(today, afterCutoff ? 2 : 1),
      max: weekday(end) === 3 ? addDays(end, 1) : end,
    };
  }

  function validate(value, period) {
    if (!value) return '受け取り日を入力してください。';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return '受け取り日を正しい形式で入力してください。';
    const date = new Date(value + 'T00:00:00Z');
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value)
      return '受け取り日を正しい形式で入力してください。';
    if (value < period.tomorrow) return '受け取り日は明日以降を選んでください。';
    if (value > period.max) return '受付期間内の受け取り日を選んでください。';
    if (weekday(value) === 3) return '水曜は定休日です。別の日を選んでください。';
    if (value < period.min) return '前日17時を過ぎたため、翌日の受け取りは選べません。';
    return '';
  }

  return { addDays, weekday, windowFor, validate };
})();

if (typeof module !== 'undefined') module.exports = Reservation;
