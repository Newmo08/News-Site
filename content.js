const NEWS_STORAGE_KEY = 'balldrop-news-content';

const defaultContent = {
  hero: {
    category: 'Latest',
    title: 'Trade rumours surge between rival clubs',
    snippet: 'Tigers star eyeing off Eagles position after retirement',
    meta: 'Updated today',
    link: 'banner1.html'
  },
  articles: [
    {
      category: 'Injury Update',
      title: 'Star Midfielder Cleared for Finals Return',
      excerpt: "Scans confirm no structural damage following Saturday's heavy collision late in the fourth quarter.",
      body: ["Medical scans have confirmed there is no structural damage to the midfielder's knee after a heavy collision late in the fourth quarter. The playing group and coaching staff agreed the player will return to the lineup for the upcoming finals match.", "The athlete has been working through a specialised rehabilitation program and will take part in light training sessions ahead of the final selection decision. Supporters are optimistic as the squad prepares for a critical finals campaign."],
      meta: '2 Hours Ago',
      image: 'Harley.jpeg',
      link: 'article1.html'
    },
    {
      category: 'Trade Whispers',
      title: 'Blockbuster Trade Deal Inches Closer Before Deadline',
      excerpt: 'Multiple key draft picks are on the table as negotiations enter their final crucial stage.',
      body: ['The latest negotiations show movement on a high-profile trade involving multiple draft picks and star talent. Clubs are said to be making last-minute adjustments as the deadline approaches.', 'Sources indicate that both teams are focused on securing the best long-term outcome, with salary cap considerations playing a major role in the final deal structure. Fans are watching closely as the rumor mill heats up.'],
      meta: '4 Hours Ago',
      image: 'Merret.jpeg',
      link: 'article2.html'
    },
    {
      category: 'Tactics & Analysis',
      title: 'How Pressure Football Transformed the Top Four',
      excerpt: 'A breakdown of the tactical shifts that reshaped the ladder contenders this season.',
      body: ["This season's leaders have embraced pressure-based strategies, forcing more turnovers and dictating the pace of the game. Teams at the top have shifted to a relentless style that targets opposition ball carriers and forces mistakes.", 'Coaches credit the tactical evolution to improved fitness, discipline, and structure across the midfield. The result has been a more intense contest through the center and fewer easy entries into scoring zones.'],
      meta: '6 Hours Ago',
      image: 'Voss.jpeg',
      link: 'article3.html'
    },
    {
      category: 'Breaking News',
      title: 'Grand Final Miracle: Last-Second Goal Seals Unbelievable Victory',
      excerpt: 'A brilliant set shot from the boundary delivers one of the most dramatic finishes in AFL history.',
      body: ['With the final siren already sounded, a brilliant set shot from the boundary carved its way through the posts to deliver one of the most dramatic finishes in AFL history.', 'The crowd erupted as the home side clinched the premiership in a moment that will be replayed for years. Coaches, players and supporters alike described it as the stuff of legends.', 'Analysts say the winning play was built on discipline, composure and a touch of courage under pressure, with the young star stepping up when it mattered most.'],
      meta: '20 Minutes Ago',
      image: 'afl.jpg',
      link: 'banner1.html'
    }
  ]
};

const cloneDefaults = () => JSON.parse(JSON.stringify(defaultContent));

function normalizeContent(content) {
  const normalized = JSON.parse(JSON.stringify(content));
  const pageLinks = ['article1.html', 'article2.html', 'article3.html', 'banner1.html'];
  const renamedLinks = {
    'grand-final-miracle.html': 'banner1.html',
    'injury-return.html': 'article1.html',
    'trade-deal.html': 'article2.html',
    'pressure-analysis.html': 'article3.html'
  };

  normalized.hero.link = renamedLinks[normalized.hero.link] || normalized.hero.link;
  normalized.articles.forEach((article, index) => {
    article.link = renamedLinks[article.link] || article.link;
    if (pageLinks[index]) article.link = pageLinks[index];
  });

  defaultContent.articles.forEach(defaultArticle => {
    if (!normalized.articles.some(article => article.link === defaultArticle.link)) {
      normalized.articles.push(JSON.parse(JSON.stringify(defaultArticle)));
    }
  });

  return normalized;
}

function getLocalNewsContent() {
  try {
    const saved = JSON.parse(localStorage.getItem(NEWS_STORAGE_KEY));
    if (saved && saved.hero && Array.isArray(saved.articles)) return normalizeContent(saved);
  } catch (error) {
    localStorage.removeItem(NEWS_STORAGE_KEY);
  }
  return cloneDefaults();
}

async function getNewsContent() {
  if (window.SUPABASE_URL && window.SUPABASE_ANON_KEY && window.supabase) {
    const client = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
    const { data } = await client.from('site_content').select('content').eq('id', 1).single();
    if (data && data.content) return normalizeContent(data.content);
  }
  return getLocalNewsContent();
}

function saveNewsContent(content) {
  localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(content));
}

function renderHomepage(content) {
  const hero = content.hero;
  const heroBanner = document.getElementById('hero-banner');
  const heroBadge = document.getElementById('hero-badge');
  const heroTitle = document.getElementById('hero-title');
  const heroSnippet = document.getElementById('hero-snippet');
  const heroMeta = document.getElementById('hero-meta');
  const articlesGrid = document.getElementById('articles-grid');

  if (!heroBanner || !articlesGrid) return;
  heroBanner.href = 'banner1.html';
  heroBadge.textContent = hero.category;
  heroTitle.textContent = hero.title;
  heroSnippet.textContent = hero.snippet;
  heroMeta.textContent = hero.meta;

  const pageLinks = ['article1.html', 'article2.html', 'article3.html', 'banner1.html'];
  articlesGrid.innerHTML = content.articles.map((article, index) => `
    <a class="card" href="${pageLinks[index] || '#'}">
      <div class="card-image" style="background-image: url('${escapeAttribute(article.image)}');"></div>
      <div class="card-content">
        <span class="card-category">${escapeHtml(article.category)}</span>
        <h3 class="card-title">${escapeHtml(article.title)}</h3>
        <p class="card-excerpt">${escapeHtml(article.excerpt)}</p>
        <span class="card-meta">${escapeHtml(article.meta)}</span>
      </div>
    </a>`).join('');
}

function renderArticle(content) {
  const slug = document.body.dataset.article;
  const article = content.articles.find(item => item.link === `${slug}.html`);
  if (!article) return;
  const image = document.getElementById('article-image');
  const title = document.getElementById('article-title');
  const meta = document.getElementById('article-meta');
  const body = document.getElementById('article-body');
  if (!image || !title || !meta || !body) return;
  image.style.backgroundImage = `url('${escapeAttribute(article.image)}')`;
  title.textContent = article.title;
  meta.textContent = `${article.category} • ${article.meta}`;
  body.innerHTML = (article.body || [article.excerpt]).map(paragraph => `<p>${escapeHtml(paragraph)}</p>`).join('');
}

function escapeHtml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function escapeAttribute(value) {
  return escapeHtml(value).replace(/`/g, '&#96;');
}

getNewsContent().then(content => {
  renderHomepage(content);
  renderArticle(content);
}).catch(() => {
  const content = getLocalNewsContent();
  renderHomepage(content);
  renderArticle(content);
});
