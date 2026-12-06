// copy email button, only shown if the clipboard api is there
const btn = document.getElementById('copy-email');

if (navigator.clipboard) {
  btn.hidden = false;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('hello@devmatei.com');
      btn.textContent = 'copied!';
    } catch {
      btn.textContent = 'couldn\'t copy';
    }
    setTimeout(() => { btn.textContent = 'copy'; }, 1500);
  });
}
