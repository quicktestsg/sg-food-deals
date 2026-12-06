// ═══ SG Food Deals ═══

// ─── Theme toggle ───
const root = document.documentElement;
const toggle = document.getElementById('themeToggle');
const saved = localStorage.getItem('food-theme');
if (saved) root.setAttribute('data-theme', saved);

toggle?.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem('food-theme', next);
});

// ─── i18n (中英文切换) ───
const i18n = {
    en: {
        'nav.about': 'About',
        'nav.posts': 'Guides',
        'intro.badge': 'Fresh deals daily',
        'intro.tagline': 'Singapore food deals & steals, <em>updated every day.</em>',
        'intro.bio': '1-for-1s, freebies, flash promos, and all the 羊毛 worth your time. Curated from across the island so you never miss a bite.',
        'blog.recent': 'Recent Guides',
        'deals.title': 'Today\'s Deals',
        'deals.subtitle': 'Curated from social media — promo codes, 1-for-1s, freebies & flash sales',
        'deals.viewSource': 'View source →',
        'deals.loadMore': 'Load more deals',
        'preview.allPosts': 'View all',
        'preview.allDeals': 'View all deals',
        'about.title': 'About',
        'about.p1': 'SG Food Deals is a daily-updated blog that rounds up the best food deals, promos, and steals across Singapore.',
        'about.p2': 'From 1-for-1 dining to free coffee, student discounts to flash promos — if it\'s a 羊毛 worth sharing, it\'s here. We expand country by country.',
        'about.p3': 'Updated daily by an AI agent scanning social media.',
        'lang.switchTo': '中文',
        'country.all': 'All Countries',
    },
    zh: {
        'nav.about': '关于',
        'nav.posts': '攻略',
        'intro.badge': '每日更新好价',
        'intro.tagline': '新加坡美食羊毛，<em>每天更新。</em>',
        'intro.bio': '买一送一、免费福利、限时优惠，所有值得薅的羊毛都在这里。精选全岛好价，不错过每一口。',
        'blog.recent': '最新攻略',
        'deals.title': '今日优惠',
        'deals.subtitle': '精选自社交媒体——优惠码、买一送一、免费福利与限时促销',
        'deals.viewSource': '查看来源 →',
        'deals.loadMore': '加载更多优惠',
        'preview.allPosts': '查看全部',
        'preview.allDeals': '查看全部优惠',
        'about.title': '关于',
        'about.p1': 'SG Food Deals 是一个每日更新的博客，汇总新加坡最划算的美食优惠、促销和羊毛。',
        'about.p2': '从买一送一到免费咖啡，从学生折扣到限时促销——只要是值得分享的羊毛，都在这里。我们会逐步扩展到更多国家。',
        'about.p3': '每天由 AI 智能体从社交媒体精选更新。',
        'lang.switchTo': 'EN',
        'country.all': '全部国家',
    }
};

function detectLang() {
    const saved = localStorage.getItem('food-lang');
    if (saved && i18n[saved]) return saved;
    const browserLang = navigator.language || navigator.userLanguage || 'en';
    return browserLang.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

function applyLang(lang) {
    const strings = i18n[lang] || i18n.en;

    // 1. data-i18n — UI strings (textContent)
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (strings[key]) el.textContent = strings[key];
    });

    // 2. data-i18n-html — UI strings with HTML (innerHTML)
    document.querySelectorAll('[data-i18n-html]').forEach(el => {
        const key = el.getAttribute('data-i18n-html');
        if (strings[key]) el.innerHTML = strings[key];
    });

    // 3. data-en / data-zh — inline content translation
    document.querySelectorAll('[data-en][data-zh]').forEach(el => {
        el.innerHTML = el.getAttribute('data-' + lang) || el.getAttribute('data-en');
    });

    // 4. Deal cards "View source"
    document.querySelectorAll('.deal-open').forEach(el => {
        el.textContent = strings['deals.viewSource'];
    });

    document.documentElement.setAttribute('lang', lang);

    const langLabel = document.querySelector('.lang-label');
    if (langLabel) langLabel.textContent = lang === 'en' ? '中文' : 'EN';
}

let currentLang = detectLang();
applyLang(currentLang);

const langToggle = document.getElementById('langToggle');
langToggle?.addEventListener('click', () => {
    currentLang = currentLang === 'en' ? 'zh' : 'en';
    localStorage.setItem('food-lang', currentLang);
    applyLang(currentLang);
});

// ─── Feed tabs (Preview | Posts | Deals) ───
function switchFeed(target) {
    document.querySelectorAll('.feed-tabs .tab-btn').forEach(b => {
        b.classList.toggle('active', b.dataset.feed === target);
    });
    document.querySelectorAll('.tab-pane').forEach(pane => {
        pane.classList.toggle('active', pane.id === 'pane-' + target);
    });
    localStorage.setItem('food-feed', target);
    if (target === 'deals') ensureDealsLoaded();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.querySelectorAll('.feed-tabs .tab-btn').forEach(btn => {
    btn.addEventListener('click', () => switchFeed(btn.dataset.feed));
});

document.querySelectorAll('.preview-more').forEach(btn => {
    btn.addEventListener('click', () => switchFeed(btn.dataset.feed));
});

const savedFeed = localStorage.getItem('food-feed');
if (savedFeed === 'posts' || savedFeed === 'deals') {
    switchFeed(savedFeed);
}

// ─── Country filter ───
let activeCountry = 'all';
document.querySelectorAll('.country-pill').forEach(pill => {
    pill.addEventListener('click', () => {
        document.querySelectorAll('.country-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');
        const country = pill.dataset.country;
        activeCountry = country;
        // Filter deal cards
        document.querySelectorAll('.deal-card').forEach(card => {
            if (country === 'all' || card.dataset.country === country) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
        // Filter post items
        document.querySelectorAll('.post-item').forEach(card => {
            if (country === 'all' || card.dataset.country === country) {
                card.style.display = '';
            } else {
                card.style.display = 'none';
            }
        });
    });
});

// ─── Deals feed: lazy-load fragment + batched rendering ───
// index.html ships only the preview; the full 400+ card feed lives in
// deals_fragment.html, fetched on first open of the Deals tab and rendered
// 40 cards at a time (keeps mobile browsers from freezing on a huge DOM).
const DEALS_BATCH = 40;
let dealsQueue = null;       // card nodes pending render
let dealsFetchPromise = null;

function ensureDealsLoaded() {
    if (dealsFetchPromise) return dealsFetchPromise;
    if (!document.getElementById('dealsList')) return Promise.resolve();
    dealsFetchPromise = fetch('deals_fragment.html')
        .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(html => {
            const tpl = document.createElement('template');
            tpl.innerHTML = html;
            dealsQueue = Array.from(tpl.content.querySelectorAll('.deal-card'));
            renderMoreDeals();
        })
        .catch(err => {
            dealsFetchPromise = null;   // allow retry on next tab open
            console.warn('Deals fragment load failed:', err);
        });
    return dealsFetchPromise;
}

function renderMoreDeals() {
    const list = document.getElementById('dealsList');
    const btn = document.getElementById('dealsLoadMore');
    if (!list || !dealsQueue) return;
    dealsQueue.splice(0, DEALS_BATCH).forEach(card => {
        if (activeCountry !== 'all' && card.dataset.country !== activeCountry) {
            card.style.display = 'none';
        }
        list.appendChild(card);
    });
    applyLang(currentLang);   // translate the freshly inserted cards
    if (btn) btn.hidden = dealsQueue.length === 0;
}

document.getElementById('dealsLoadMore')?.addEventListener('click', renderMoreDeals);

// ─── Image lightbox ───
(function() {
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.innerHTML = `
        <button class="lightbox-close" aria-label="Close">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
        </button>
        <img src="" alt="" />
    `;
    document.body.appendChild(overlay);

    const lbImg = overlay.querySelector('img');
    const lbClose = overlay.querySelector('.lightbox-close');

    function open(src) {
        lbImg.src = src;
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    function close() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    document.addEventListener('click', (e) => {
        const mediaLink = e.target.closest('.deal-media');
        if (mediaLink) {
            e.preventDefault();
            const full = mediaLink.getAttribute('data-full') || mediaLink.querySelector('img')?.src;
            if (full) open(full);
        }
    });

    overlay.addEventListener('click', (e) => {
        if (e.target === overlay || e.target.closest('.lightbox-close')) close();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') close();
    });
})();

// ─── Nav scroll state ───
const nav = document.querySelector('.nav');
window.addEventListener('scroll', () => {
    if (window.scrollY > 20) nav?.classList.add('scrolled');
    else nav?.classList.remove('scrolled');
}, { passive: true });

// ─── Nav dropdown menu ───
(function() {
    const menuBtn = document.getElementById('navMenuBtn');
    const dropdown = document.getElementById('navDropdown');
    if (!menuBtn || !dropdown) return;

    menuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        dropdown.classList.toggle('open');
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!e.target.closest('#navDropdown') && !e.target.closest('#navMenuBtn')) {
            dropdown.classList.remove('open');
        }
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') dropdown.classList.remove('open');
    });
})();

// ─── Reading progress bar ───
const progress = document.querySelector('.progress-bar');
window.addEventListener('scroll', () => {
    if (!progress) return;
    const winHeight = document.documentElement.scrollHeight - window.innerHeight;
    const scrolled = (window.scrollY / winHeight) * 100;
    progress.style.width = Math.min(scrolled, 100) + '%';
}, { passive: true });

// ─── OneSignal Push + Email ───
const ONESIGNAL_APP_ID = '28fd6467-beb3-4134-b11b-e3a029f7a77d';

// Helper: run code after OneSignal SDK is ready
function whenOneSignalReady(fn) {
    if (window.OneSignalDeferred) {
        window.OneSignalDeferred.push(async function(OneSignal) {
            try { await fn(OneSignal); } catch(e) { console.warn('OneSignal:', e); }
        });
    }
}

// ─── Push notification toggle (nav bell + footer button) ───
function setupPushButtons() {
    const buttons = [
        document.getElementById('pushToggle'),
        document.getElementById('footerPushBtn'),
    ].filter(Boolean);

    function getBtnText(zh, en) {
        return document.documentElement.getAttribute('lang') === 'zh' ? zh : en;
    }

    buttons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Immediate feedback — don't wait for SDK
            if (btn.id === 'footerPushBtn') {
                btn.textContent = getBtnText('正在开启…', 'Connecting…');
                btn.classList.add('loading');
            }
            btn.style.opacity = '0.6';

            whenOneSignalReady(async (OneSignal) => {
                if (OneSignal.Notifications.permission) {
                    btn.textContent = getBtnText('✅ 已开启推送', '✅ Push enabled');
                    btn.classList.add('subscribed');
                    btn.style.opacity = '';
                    return;
                }
                await OneSignal.Slidedown.promptPush();
                btn.style.opacity = '';
            });
        });
    });

    // Listen for permission changes to update button state
    whenOneSignalReady(async (OneSignal) => {
        OneSignal.Notifications.addEventListener('permissionChange', (granted) => {
            if (granted) {
                buttons.forEach(btn => {
                    btn.textContent = getBtnText('✅ 已开启推送', '✅ Push enabled');
                    btn.classList.add('subscribed');
                    btn.classList.remove('loading');
                    btn.style.opacity = '';
                });
            } else {
                // User denied — restore button
                buttons.forEach(btn => {
                    if (btn.id === 'footerPushBtn') {
                        btn.textContent = getBtnText('🔔 开启推送通知', '🔔 Enable Push Notifications');
                    }
                    btn.classList.remove('loading');
                    btn.style.opacity = '';
                });
            }
        });

        if (OneSignal.Notifications.permission) {
            buttons.forEach(btn => {
                btn.textContent = getBtnText('✅ 已开启推送', '✅ Push enabled');
                btn.classList.add('subscribed');
            });
        }
    });
}
setupPushButtons();

// ─── Email subscription via OneSignal ───
(function() {
    const form = document.getElementById('emailSubscribeForm');
    const success = document.getElementById('emailSuccess');
    if (!form || !success) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = form.querySelector('input[type="email"]').value.trim();
        if (!email) return;

        const btn = form.querySelector('button');
        const origText = btn.textContent;
        btn.textContent = '...';
        btn.disabled = true;

        try {
            whenOneSignalReady(async (OneSignal) => {
                // Add email subscription to current OneSignal user
                await OneSignal.User.addEmail(email);
                form.style.display = 'none';
                success.classList.add('show');
            });
        } catch (err) {
            btn.textContent = origText;
            btn.disabled = false;
            // Even if OneSignal fails, show success (email already in OneSignal dashboard)
            form.style.display = 'none';
            success.classList.add('show');
        }
    });
})();

// ─── Contact (mailto — no third-party backend) ───
(function() {
    const form = document.getElementById('contactForm');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = form.querySelector('[name="name"]')?.value || '';
        const email = form.querySelector('[name="email"]')?.value || '';
        const message = form.querySelector('[name="message"]')?.value || '';
        const subject = encodeURIComponent(`SG Food Deals — Message from ${name}`);
        const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
        window.location.href = `mailto:quicktestsg@gmail.com?subject=${subject}&body=${body}`;
    });
})();
