// make-a-wrapped stats (metrics endpoint has no cors so it goes through shields)
const WRAPS = 'https://img.shields.io/badge/dynamic/json.json?url=https%3A%2F%2Fwrapped.devmatei.com%2Fmetrics%2Fwrapped&query=%24.count&label=wraps';
const REPO = 'https://api.github.com/repos/DevMatei/make-a-wrapped';

Promise.allSettled([
  fetch(WRAPS).then(r => r.json()).then(d => Number(d.value)),
  fetch(REPO).then(r => r.json()).then(d => d.stargazers_count),
]).then(([wraps, stars]) => {
  const el = document.getElementById('mw-stats');
  if (wraps.value > 0) el.append(`${wraps.value.toLocaleString()} wraps made since Oct 2025`);
  if (stars.value > 0) {
    if (el.childNodes.length) el.append(' · ');
    const a = document.createElement('a');
    a.href = 'https://github.com/devmatei/make-a-wrapped';
    a.textContent = `${stars.value.toLocaleString()} stars on GitHub`;
    el.append(a);
  }
  el.hidden = !el.childNodes.length;
});

// what im listening to, from listenbrainz
const LB = 'https://api.listenbrainz.org/1/user/devmatei';

function ago(ts) {
  const s = Date.now() / 1000 - ts;
  if (s < 3600) return `${Math.max(1, Math.round(s / 60))}m ago`;
  if (s < 86400) return `${Math.round(s / 3600)}h ago`;
  return `${Math.round(s / 86400)}d ago`;
}

async function listening() {
  const now = await fetch(`${LB}/playing-now`).then(r => r.json());
  let listen = now.payload.listens[0];
  let text;
  if (listen) {
    text = 'now playing';
  } else {
    const last = await fetch(`${LB}/listens?count=1`).then(r => r.json());
    listen = last.payload.listens[0];
    if (!listen) return;
    text = `last played ${ago(listen.listened_at)}`;
  }
  const { track_name, artist_name } = listen.track_metadata;
  const el = document.getElementById('listening');
  el.querySelector('a').textContent = `${track_name} by ${artist_name}`;
  el.querySelector('span').textContent = ` · ${text}`;
  el.hidden = false;
}

listening().catch(() => {});
