
const theme = document.querySelector('#theme');
if (theme) {
  theme.value = document.documentElement.dataset.theme || 'system';
  theme.addEventListener('change', () => {
    if (theme.value === 'system') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme.value;
    try { localStorage.setItem('journal-theme', theme.value); } catch (e) {}
  });
}
for (const video of document.querySelectorAll('[data-video]')) {
  video.querySelector('button').addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    iframe.src = `https://www.youtube-nocookie.com/embed/${video.dataset.video}?autoplay=1`;
    iframe.title = 'YouTube video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture';
    iframe.allowFullscreen = true;
    video.replaceChildren(iframe);
  });
}
const form = document.querySelector('#search-form');
if (form) {
  let pages;
  let request = 0;
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const current = ++request;
    const query = form.querySelector('input').value.trim().toLocaleLowerCase();
    const results = document.querySelector('#search-results');
    const status = document.querySelector('#search-status');
    const archive = document.querySelector('#archive-list');
    results.replaceChildren(); status.textContent = ''; archive.hidden = false;
    if (!query) return;
    try {
      if (!pages) {
        const response = await fetch(form.dataset.index);
        if (!response.ok) throw new Error('Search index unavailable');
        pages = await response.json();
      }
      if (current !== request) return;
      const matches = pages.filter(page => `${page.title} ${page.text}`.toLocaleLowerCase().includes(query));
      archive.hidden = true;
      status.textContent = `${matches.length}`;
      for (const page of matches) {
        const article = document.createElement('article'); article.className = 'entry';
        const heading = document.createElement('h2');
        const link = document.createElement('a'); link.href = page.url; link.textContent = page.title;
        heading.append(link); article.append(heading); results.append(article);
      }
    } catch (error) { if (current === request) status.textContent = status.dataset.error; }
  });
}
