(() => {
  'use strict';

  const card = document.querySelector('.sundial-activity');
  const calculator = document.getElementById('calculator');
  const slider = document.getElementById('amount');
  if (!card || !calculator || !slider) return;

  // Previously supplied, masked historical records. This is not a live feed.
  const date = '2026-10-29';
  const records = [
    ['臺北市', '陳*華', 50], ['高雄市', '林*豪', 200],
    ['臺中市', '黃*婷', 80], ['新北市', '張*偉', 150],
    ['桃園市', '李*傑', 30], ['臺南市', '吳*玲', 120],
    ['新竹市', '劉*宇', 45], ['彰化縣', '王*志', 60],
    ['屏東縣', '楊*雅', 90], ['苗栗縣', '蔡*明', 100],
  ].filter(([, , amount]) => amount * 10000 >= Number(slider.min) && amount * 10000 <= Number(slider.max));
  if (records.length < 2) return;

  const cityText = card.querySelector('#notice-city');
  const nameText = card.querySelector('#notice-name');
  const amountText = card.querySelector('#notice-amount');
  const amountBadge = card.querySelector('.notice-amount');
  const timeText = card.querySelector('#notice-time');
  const animated = [card.querySelector('.optical-activity-copy'), amountBadge];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  let index = 0;
  let timer;
  let hovering = false;

  function draw(animate) {
    const [city, name, amount] = records[index];
    cityText.textContent = city;
    nameText.textContent = name;
    amountText.textContent = amount;
    amountBadge.setAttribute('aria-label', `申請金額 ${amount} 萬`);
    timeText.dateTime = date;
    timeText.title = '2026 年 10 月 29 日的歷史申請紀錄';
    timeText.textContent = '10/29 完成申請';
    if (!animate) return;
    for (const item of animated) {
      if (typeof item.animate === 'function') {
        item.animate([{ opacity: .55, transform: 'translateY(2px)' }, { opacity: 1, transform: 'none' }],
          { duration: 220, easing: 'ease-out' });
      }
    }
  }

  function schedule() {
    window.clearTimeout(timer);
    if (reduce.matches || calculator.hidden || document.hidden || hovering || card.contains(document.activeElement)) return;
    timer = window.setTimeout(() => {
      index = (index + 1) % records.length;
      draw(true);
      schedule();
    }, 5200);
  }

  document.addEventListener('visibilitychange', schedule);
  new MutationObserver(schedule).observe(calculator, { attributes: true, attributeFilter: ['hidden'] });
  reduce.addEventListener?.('change', schedule);
  card.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse') return;
    hovering = true;
    schedule();
  });
  card.addEventListener('pointerleave', () => { hovering = false; schedule(); });
  card.addEventListener('focusin', schedule);
  card.addEventListener('focusout', event => { if (!card.contains(event.relatedTarget)) queueMicrotask(schedule); });
  window.addEventListener('pagehide', () => window.clearTimeout(timer));
  window.addEventListener('pageshow', schedule);
  draw(false);
  schedule();
})();
