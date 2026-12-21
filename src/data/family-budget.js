(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.ChimFamilyBudget = factory();
})(globalThis, function() {
  function estimate(university, includeRoom, extra, award) {
    const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0;
    const range = (min, max) => valid(min) && valid(max) && max >= min ? [min, max] : null;
    const tuition = range(university?.tuition?.min, university?.tuition?.max);
    const room = includeRoom ? range(university?.dorm?.minAnnual, university?.dorm?.maxAnnual) : [0, 0];
    if (!tuition || !room || !valid(extra) || !valid(award)) return null;
    const total = tuition.map((n, i) => Math.max(0, n + room[i] + extra - award));
    return { tuition, room, total };
  }
  return { estimate };
});
