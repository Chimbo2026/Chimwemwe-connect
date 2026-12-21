(() => {
  const $ = id => document.getElementById(id);
  const select = $('budget-university');
  if (!select) return;
  const universities = globalThis.ChimwemweData.universities;
  universities.forEach(u => select.add(new Option(u.name, u.id)));
  const amount = id => $(id).value === '' ? 0 : Number($(id).value);
  function render() {
    const output = $('budget-result');
    output.replaceChildren();
    const university = universities.find(u => u.id === select.value);
    if (!university) { output.textContent = 'Choose a university to see an estimate.'; return; }
    const includeRoom = $('budget-room').checked;
    const extra = amount('budget-extra'), award = amount('budget-award');
    const result = ChimFamilyBudget.estimate(university, includeRoom, extra, award);
    if (!result) { output.textContent = 'Estimate unavailable. Check the entered amounts or confirm unpublished fees with the university.'; return; }
    const currency = globalThis.ChimwemweCurrency;
    const format = n => currency ? currency.format(n) : '¥' + Math.round(n).toLocaleString('en-US');
    const range = r => r[0] === r[1] ? format(r[0]) : format(r[0]) + '–' + format(r[1]);
    const title = document.createElement('h3');
    title.textContent = 'Estimated annual total · ' + range(result.total);
    output.append(title);
    const list = document.createElement('ul');
    const rows = [['Tuition', range(result.tuition)], ...(includeRoom ? [['Accommodation', range(result.room)]] : []), ['Other costs', format(extra)], ['Scholarship deducted', format(award)]];
    rows.forEach(([label, value]) => { const li = document.createElement('li'); li.textContent = label + ' · ' + value; list.append(li); });
    output.append(list);
    if (award > result.tuition[0] + result.room[0] + extra) {
      const note = document.createElement('p'); note.textContent = 'Scholarship exceeds the lower estimate. Total is capped at zero.'; output.append(note);
    }
  }
  ['budget-university','budget-room','budget-extra','budget-award'].forEach(id => $(id).addEventListener('input', render));
  document.addEventListener('chim-currency-change', render);
  render();
})();
