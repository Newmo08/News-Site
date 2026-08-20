const configured = window.SUPABASE_URL && window.SUPABASE_ANON_KEY;
const client = configured ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;
const status = document.getElementById('admin-status');
const loginPanel = document.getElementById('login-panel');
const editorPanel = document.getElementById('editor-panel');

const grandFinalArticle = {
  category: 'Breaking News',
  title: 'Grand Final Miracle: Last-Second Goal Seals Unbelievable Victory',
  excerpt: 'A brilliant set shot from the boundary delivers one of the most dramatic finishes in AFL history.',
  body: ['With the final siren already sounded, a brilliant set shot from the boundary carved its way through the posts to deliver one of the most dramatic finishes in AFL history.', 'The crowd erupted as the home side clinched the premiership in a moment that will be replayed for years. Coaches, players and supporters alike described it as the stuff of legends.', 'Analysts say the winning play was built on discipline, composure and a touch of courage under pressure, with the young star stepping up when it mattered most.'],
  meta: '20 Minutes Ago',
  image: 'afl.jpg',
  link: 'banner1.html'
};

const injuryReturnArticle = {
  category: 'Injury Update',
  title: 'Star Midfielder Cleared for Finals Return',
  excerpt: "Scans confirm no structural damage following Saturday's heavy collision late in the fourth quarter.",
  body: ["Medical scans have confirmed there is no structural damage to the midfielder's knee after a heavy collision late in the fourth quarter. The playing group and coaching staff agreed the player will return to the lineup for the upcoming finals match.", 'The athlete has been working through a specialised rehabilitation program and will take part in light training sessions ahead of the final selection decision. Supporters are optimistic as the squad prepares for a critical finals campaign.'],
  meta: '2 Hours Ago',
  image: 'Harley.jpeg',
  link: 'article1.html'
};

function showStatus(message, isError = false) {
  status.textContent = message;
  status.style.color = isError ? '#b91c1c' : '#166534';
}

function setField(id, value) {
  document.getElementById(id).value = value || '';
}

function renderEditor(content) {
  setField('hero-category', content.hero.category);
  setField('hero-title', content.hero.title);
  setField('hero-snippet', content.hero.snippet);
  setField('hero-meta', content.hero.meta);
  setField('hero-link', content.hero.link);

  document.getElementById('articles').innerHTML = content.articles.map((article, index) => `
    <details class="editor-dropdown">
      <summary>${escapeHtml(article.title || `Article ${index + 1}`)}</summary>
      <div class="editor-dropdown-content article-editor">
        <label for="article-${index}-category">Category</label><input id="article-${index}-category" value="${escapeHtml(article.category)}" required>
        <label for="article-${index}-title">Headline</label><input id="article-${index}-title" value="${escapeHtml(article.title)}" required>
        <label for="article-${index}-excerpt">Summary</label><textarea id="article-${index}-excerpt" required>${escapeHtml(article.excerpt)}</textarea>
        <label for="article-${index}-body">Article text (separate paragraphs with a blank line)</label><textarea id="article-${index}-body" required>${escapeHtml((article.body || [article.excerpt]).join('\n\n'))}</textarea>
        <label for="article-${index}-meta">Meta text</label><input id="article-${index}-meta" value="${escapeHtml(article.meta)}" required>
        <label for="article-${index}-image">Image filename or URL</label><input id="article-${index}-image" value="${escapeHtml(article.image)}" required>
        <label for="article-${index}-link">Article link</label><input id="article-${index}-link" value="${escapeHtml(article.link)}" required>
      </div>
    </details>`).join('');
}

function escapeHtml(value) {
  return String(value || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

async function loadContent() {
  const { data, error } = await client.from('site_content').select('content').eq('id', 1).single();
  if (error) throw error;
  const renamedLinks = {
    'grand-final-miracle.html': 'banner1.html',
    'injury-return.html': 'article1.html',
    'trade-deal.html': 'article2.html',
    'pressure-analysis.html': 'article3.html'
  };
  data.content.hero.link = renamedLinks[data.content.hero.link] || data.content.hero.link;
  data.content.articles.forEach(article => {
    article.link = renamedLinks[article.link] || article.link;
  });
  [injuryReturnArticle, grandFinalArticle].forEach(requiredArticle => {
    if (!data.content.articles.some(article => article.link === requiredArticle.link)) {
      data.content.articles.push(requiredArticle);
    }
  });
  renderEditor(data.content);
  loginPanel.hidden = true;
  editorPanel.hidden = false;
}

document.getElementById('login-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!client) return showStatus('Add your Supabase URL and anon key to supabase-config.js first.', true);
  const { error } = await client.auth.signInWithPassword({
    email: document.getElementById('email').value,
    password: document.getElementById('password').value
  });
  if (error) return showStatus(error.message, true);
  try { await loadContent(); showStatus('Signed in.'); } catch (loadError) { showStatus(loadError.message, true); }
});

document.getElementById('content-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const articles = [...document.querySelectorAll('.article-editor')].map((_, index) => ({
    category: document.getElementById(`article-${index}-category`).value,
    title: document.getElementById(`article-${index}-title`).value,
    excerpt: document.getElementById(`article-${index}-excerpt`).value,
    body: document.getElementById(`article-${index}-body`).value.split(/\n\s*\n/).filter(Boolean),
    meta: document.getElementById(`article-${index}-meta`).value,
    image: document.getElementById(`article-${index}-image`).value,
    link: document.getElementById(`article-${index}-link`).value
  }));
  const content = { hero: {
    category: document.getElementById('hero-category').value,
    title: document.getElementById('hero-title').value,
    snippet: document.getElementById('hero-snippet').value,
    meta: document.getElementById('hero-meta').value,
    link: document.getElementById('hero-link').value
  }, articles };
  const { error } = await client.from('site_content').upsert({ id: 1, content });
  showStatus(error ? error.message : 'Changes published. Refresh the homepage to see them.', Boolean(error));
});

document.getElementById('sign-out').addEventListener('click', async () => {
  await client.auth.signOut();
  editorPanel.hidden = true;
  loginPanel.hidden = false;
  showStatus('Signed out.');
});

if (!configured) showStatus('Supabase is not configured yet.', true);