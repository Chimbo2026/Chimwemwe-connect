(() => {
  const host = document.getElementById('comparison-cards');
  if (host) {
    const checks = [...document.querySelectorAll('.compare-check')];
    const make = (tag, text) => { const el = document.createElement(tag); if (text) el.textContent = text; return el; };
    const money = n => n == null ? 'Not published' : '¥' + n.toLocaleString('en-US');
    const range = r => !r || r.min == null ? 'Not published' : r.min === r.max ? money(r.min) : money(r.min) + '–' + money(r.max);
    const languages = {en:'English', zh:'Chinese', both:'English and Chinese', unknown:'Confirm with university'};
    for (const u of ChimwemweData.universities) {
      const amount = (label, r) => {
        const p = make('p', label + ' · ');
        if (!r || r.min == null) { p.append('Not published'); return p; }
        const span = make('span', range(r));
        span.dataset.cny = r.min === r.max ? String(r.min) : r.min + ',' + r.max;
        p.append(span); return p;
      };
      const card = make('article'); card.className = 'comparison-card';
      card.append(make('h3', u.name), make('p', u.city + ' · ' + u.field));
      card.append(make('p', 'Teaching language · ' + languages[u.teachingLanguage]));
      card.append(amount('Tuition / year', u.tuition));
      card.append(amount('Room / year', {min:u.dorm.minAnnual,max:u.dorm.maxAnnual}));
      card.append(amount('Year 1 with listed award', u.year1.after));
      const link = make('a', 'University details and sources →'); link.href = '/universities/' + u.id; card.append(link);
      const check = checks.find(c => c.closest('[data-offer-row]')?.dataset.id === u.key);
      if (check) {
        const label = make('label'); label.style.display = 'block'; label.style.marginTop = '12px';
        const input = make('input'); input.type = 'checkbox'; input.checked = check.checked; input.disabled = check.disabled;
        label.append(input, document.createTextNode(' Add to comparison')); card.append(label);
        input.addEventListener('change', () => { check.checked = input.checked; check.dispatchEvent(new Event('change', {bubbles:true})); sync(); });
        check.addEventListener('change', sync);
        function sync() { for (const c of host.querySelectorAll('input')) { const source = checks.find(x => x.closest('[data-offer-row]')?.dataset.id === c.dataset.key); if (source) { c.checked = source.checked; c.disabled = source.disabled; } } }
        input.dataset.key = u.key;
      }
      host.append(card);
    }
  }
  const form = document.getElementById('reminder-form');
  if (!form) return;
  const date = document.getElementById('reminder-date');
  const message = document.getElementById('reminder-message');
  const now = new Date();
  date.min = [now.getFullYear(), String(now.getMonth()+1).padStart(2,'0'), String(now.getDate()).padStart(2,'0')].join('-');
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!date.value || !date.reportValidity()) return;
    const day = date.value.replaceAll('-', '');
    const next = new Date(date.value + 'T00:00:00Z'); next.setUTCDate(next.getUTCDate()+1);
    const end = next.toISOString().slice(0,10).replaceAll('-', '');
    const stamp = new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
    const source = ChimwemweData.universities.find(u => u.key === 'seu')?.sourceUrl || 'https://cis.seu.edu.cn/';
    const body = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Chimwemwe Connect//Planning//EN','BEGIN:VEVENT',
      'UID:seu-check-' + day + '@chimwemwe-connect','DTSTAMP:' + stamp,'DTSTART;VALUE=DATE:' + day,
      'DTEND;VALUE=DATE:' + end,'SUMMARY:Check Southeast University application window',
      'DESCRIPTION:Personal reminder. Confirm dates with the university. ' + source,
      'END:VEVENT','END:VCALENDAR',''].join('\r\n');
    const url = URL.createObjectURL(new Blob([body], {type:'text/calendar;charset=utf-8'}));
    const a = document.createElement('a'); a.href = url; a.download = 'application-reminder.ics'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    message.textContent = 'Calendar file downloaded. Open it to add your reminder.';
  });
})();
