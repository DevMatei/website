// make-a-wrapped stats (metrics endpoint has no cors so it goes through shields)
const WRAPS = 'https://img.shields.io/badge/dynamic/json.json?url=https%3A%2F%2Fwrapped.devmatei.com%2Fmetrics%2Fwrapped&query=%24.count&label=wraps';
const REPO = 'https://api.github.com/repos/DevMatei/make-a-wrapped';

Promise.allSettled([
  fetch(WRAPS).then(r => r.json()).then(d => Number(d.value)),
  fetch(REPO).then(r => r.json()).then(d => d.stargazers_count),
]).then(([wraps, stars]) => {
  const bits = [];
  if (wraps.value > 0) bits.push(`${wraps.value.toLocaleString()} wraps made since Oct 2025`);
  if (stars.value > 0) bits.push(`${stars.value.toLocaleString()} stars on GitHub`);
  if (!bits.length) return;
  const el = document.getElementById('mw-stats');
  el.textContent = bits.join(' · ');
  el.hidden = false;
});
