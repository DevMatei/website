// make-a-wrapped numbers and prs i reviewed on is-a.dev / is-a.bot
const REPO = 'https://api.github.com/repos/DevMatei/make-a-wrapped';
const REVIEWS = 'https://api.github.com/search/issues?per_page=1&q=' +
  encodeURIComponent('type:pr reviewed-by:DevMatei -author:DevMatei repo:is-a-dev/register repo:free-domains/is-a.bot');

function show(id, text) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.hidden = false;
}

// wraps count goes through shields since the metrics endpoint has no cors
const WRAPS = 'https://img.shields.io/badge/dynamic/json.json?url=https%3A%2F%2Fwrapped.devmatei.com%2Fmetrics%2Fwrapped&query=%24.count&label=wraps';

Promise.allSettled([
  fetch(WRAPS).then(r => r.json()).then(d => Number(d.value)),
  fetch(REPO).then(r => r.json()).then(d => d.stargazers_count),
]).then(([wraps, stars]) => {
  const bits = [];
  if (wraps.value > 0) bits.push(`${wraps.value.toLocaleString()} wraps made`);
  if (stars.value > 0) bits.push(`${stars.value.toLocaleString()} stars on GitHub`);
  if (bits.length) show('mw-stats', ` · ${bits.join(' · ')}`);
});

fetch(REVIEWS).then(r => r.json()).then(d => {
  if (!(d.total_count > 0)) return;
  const b = document.createElement('b');
  b.textContent = d.total_count.toLocaleString();
  const el = document.getElementById('pr-stats');
  el.append(' ', b, ' reviewed so far.');
  el.hidden = false;
}).catch(() => {});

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

  const { track_name, artist_name, mbid_mapping } = listen.track_metadata;
  const el = document.getElementById('listening');
  el.querySelector('a').textContent = `${track_name} by ${artist_name}`;
  el.querySelector('small').textContent = ` · ${text}`;

  const mbid = mbid_mapping?.caa_release_mbid;
  const id = mbid_mapping?.caa_id;
  if (/^[0-9a-f-]{36}$/.test(mbid) && /^\d+$/.test(id)) {
    el.querySelector('.cover').style.backgroundImage =
      `url("https://coverartarchive.org/release/${mbid}/${id}-250.jpg")`;
  }
  el.hidden = false;
}

listening().catch(() => {});
