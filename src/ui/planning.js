(() => {
  const host = document.getElementById('comparison-cards');
  if (host) {
    const checks = [...document.querySelectorAll('.compare-check')];
    const make = (tag, text, className) => {
      const el = document.createElement(tag);
      if (text) el.textContent = text;
      if (className) el.className = className;
      return el;
    };
    const money = n => n == null ? 'Not published' : '¥' + n.toLocaleString('en-US');
    const range = r => !r || r.min == null ? 'Not published' : r.min === r.max ? money(r.min) : money(r.min) + '–' + money(r.max);
    const languages = { en: 'English', zh: 'Chinese', both: 'English & Chinese', unknown: 'Confirm with university' };
    const syncAll = () => {
      for (const c of host.querySelectorAll('input[data-key]')) {
        const source = checks.find(x => x.closest('[data-offer-row]')?.dataset.id === c.dataset.key);
        if (source) {
          c.checked = source.checked;
          c.disabled = source.disabled;
          c.closest('label')?.classList.toggle('is-disabled', source.disabled);
        }
      }
    };
    for (const u of ChimwemweData.universities) {
      const card = make('article', '', 'comparison-card');

      const media = make('a', '', 'comparison-card-media');
      media.href = '/universities/' + u.id;
      const img = make('img');
      img.src = '/assets/campuses/' + u.key + '/1.jpg';
      img.alt = u.name + ' campus';
      img.loading = 'lazy';
      img.decoding = 'async';
      media.append(img, make('span', u.city, 'comparison-city-pill'));
      card.append(media);

      const body = make('div', '', 'comparison-card-body');
      body.append(make('h3', u.name));
      const sub = make('p', u.field + ' · ', 'comparison-card-sub');
      sub.append(make('strong', languages[u.teachingLanguage]));
      body.append(sub);

      const dl = make('dl', '', 'comparison-dl');
      const addRow = (label, r, highlight = false) => {
        const row = make('div', '', highlight ? 'is-highlight' : '');
        row.append(make('dt', label));
        const dd = make('dd');
        if (!r || r.min == null) {
          dd.textContent = 'Not published';
        } else {
          const span = make('span', range(r));
          span.dataset.cny = r.min === r.max ? String(r.min) : r.min + ',' + r.max;
          dd.append(span);
        }
        row.append(dd);
        dl.append(row);
      };
      addRow('Tuition / year', u.tuition);
      addRow('Room / year', { min: u.dorm.minAnnual, max: u.dorm.maxAnnual });
      addRow('Year 1 with award', u.year1.after, true);
      body.append(dl);

      const footer = make('div', '', 'comparison-card-footer');
      const link = make('a', 'University details →');
      link.href = '/universities/' + u.id;
      footer.append(link);

      const check = checks.find(c => c.closest('[data-offer-row]')?.dataset.id === u.key);
      if (check) {
        const label = make('label', '', 'comparison-check-label');
        const input = make('input');
        input.type = 'checkbox';
        input.dataset.key = u.key;
        input.checked = check.checked;
        input.disabled = check.disabled;
        label.classList.toggle('is-disabled', check.disabled);
        label.append(input, document.createTextNode('Compare'));
        footer.append(label);
        input.addEventListener('change', () => {
          check.checked = input.checked;
          check.dispatchEvent(new Event('change', { bubbles: true }));
          syncAll();
        });
        check.addEventListener('change', syncAll);
      } else {
        footer.append(make('span', 'Confirm costs', 'comparison-confirm-note'));
      }
      body.append(footer);
      card.append(body);
      host.append(card);
    }
    if (globalThis.ChimwemweCurrency?.update) globalThis.ChimwemweCurrency.update();
  }
  const form = document.getElementById('reminder-form');
  if (!form) return;
  const date = document.getElementById('reminder-date');
  const message = document.getElementById('reminder-message');
  const now = new Date();
  date.min = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!date.value || !date.reportValidity()) return;
    const day = date.value.replaceAll('-', '');
    const next = new Date(date.value + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate() + 1);
    const end = next.toISOString().slice(0, 10).replaceAll('-', '');
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const source = ChimwemweData.universities.find(u => u.key === 'seu')?.sourceUrl || 'https://cis.seu.edu.cn/';
    const body = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Chimwemwe Connect//Planning//EN', 'BEGIN:VEVENT',
      'UID:seu-check-' + day + '@chimwemwe-connect', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + day,
      'DTEND;VALUE=DATE:' + end, 'SUMMARY:Check Southeast University application window',
      'DESCRIPTION:Personal reminder. Confirm dates with the university. ' + source,
      'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const url = URL.createObjectURL(new Blob([body], { type: 'text/calendar;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'application-reminder.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    message.textContent = 'Calendar file downloaded. Open it to add your reminder.';
  });
})();
