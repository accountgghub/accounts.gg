// --- 1. Database Initialization (Starts 100% Empty) ---
let activePlatformFilter = 'All';

function initDB() {
    if (!localStorage.getItem('adminCode')) {
        localStorage.setItem('adminCode', '0000');
    }
    if (!localStorage.getItem('messages')) {
        localStorage.setItem('messages', JSON.stringify([]));
    }
    if (!localStorage.getItem('orders')) {
        localStorage.setItem('orders', JSON.stringify([]));
    }
    if (!localStorage.getItem('listings')) {
        localStorage.setItem('listings', JSON.stringify([]));
    }
}
initDB();

// --- 2. Toast Notification Helper ---
function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => {
        toast.classList.remove('show');
    }, 3500);
}

// --- 3. Navigation System ---
function navigate(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    const targetView = document.getElementById(viewId);
    if (targetView) {
        targetView.classList.add('active');
    }

    if (viewId === 'home-view') {
        renderListings();
    }
    if (viewId === 'admin-dashboard-view') {
        loadDashboardData();
    }
}

// --- 4. Built-in Vector Graphics Generator for Game Key Cards ---
function getPlatformGraphicSVG(platform) {
    return `
        <svg viewBox="0 0 400 180" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <linearGradient id="bgGrad" x1="0" y1="0" x2="400" y2="180" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stop-color="#18181b"/>
                    <stop offset="50%" stop-color="#271517"/>
                    <stop offset="100%" stop-color="#2a1a12"/>
                </linearGradient>
                <linearGradient id="accentLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stop-color="#ef4444"/>
                    <stop offset="100%" stop-color="#f97316"/>
                </linearGradient>
            </defs>
            <rect width="400" height="180" fill="url(#bgGrad)"/>
            <path d="M0 35 H90 L110 55 H400" stroke="rgba(249,115,22,0.18)" stroke-width="1.5" fill="none"/>
            <path d="M0 145 H280 L305 120 H400" stroke="rgba(239,68,68,0.22)" stroke-width="1.5" fill="none"/>
            <circle cx="200" cy="82" r="38" fill="rgba(249,115,22,0.08)" stroke="url(#accentLine)" stroke-width="2"/>
            <circle cx="191" cy="82" r="9" fill="none" stroke="#f97316" stroke-width="2.5"/>
            <path d="M200 82 H218 M212 82 V89 M218 82 V88" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
            <text x="200" y="144" text-anchor="middle" fill="#f4f4f5" font-family="sans-serif" font-weight="800" font-size="13" letter-spacing="2">${platform.toUpperCase()}</text>
        </svg>
    `;
}

function escapeHTML(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

// --- 5. Real User Marketplace Rendering & Filtering ---
function setPlatformFilter(platform, btnElement) {
    activePlatformFilter = platform;
    document.querySelectorAll('.filter-chip').forEach(chip => chip.classList.remove('active'));
    if (btnElement) btnElement.classList.add('active');
    renderListings();
}

function searchListings() {
    renderListings();
}

function renderListings() {
    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const grid = document.getElementById('listings-grid');
    const countBadge = document.getElementById('listing-count');
    const searchInput = document.getElementById('search-input');
    if (!grid || !countBadge) return;

    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = listings.filter(item => {
        const matchesPlatform = activePlatformFilter === 'All' || item.platform === activePlatformFilter;
        const matchesQuery =
            item.title.toLowerCase().includes(query) ||
            item.platform.toLowerCase().includes(query) ||
            item.seller.toLowerCase().includes(query) ||
            item.desc.toLowerCase().includes(query);
        return matchesPlatform && matchesQuery;
    });

    countBadge.textContent = `${filtered.length} Active`;
    grid.innerHTML = "";

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <rect x="6" y="6" width="36" height="36" rx="8" stroke="#f97316" stroke-width="2.5" stroke-dasharray="4 4"/>
                    <path d="M24 16V32M16 24H32" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
                </svg>
                <h3><span class="interactive-enlarge">No game codes listed here yet</span></h3>
                <p>Post the first virtual video game key on accountsgg to test live listings and Stripe Checkout.</p>
                <button class="btn-primary" onclick="navigate('sell-view')">+ List First Game Code</button>
            </div>
        `;
        return;
    }

    filtered.slice().reverse().forEach(item => {
        const stripeBadge = item.stripeLink
            ? `<span class="verified-tag interactive-enlarge">✓ Stripe Checkout</span>`
            : `<span class="verified-tag interactive-enlarge">Order Reserve</span>`;

        const mediaBlock = item.img
            ? `<img src="${escapeHTML(item.img)}" alt="${escapeHTML(item.title)}" onerror="this.parentElement.innerHTML = getPlatformGraphicSVG('${escapeHTML(item.platform)}')">`
            : getPlatformGraphicSVG(item.platform);

        grid.innerHTML += `
            <div class="card">
                <div class="card-media">${mediaBlock}</div>
                <div class="card-content">
                    <div class="tag-row">
                        <span class="platform-tag interactive-enlarge">${escapeHTML(item.platform)}</span>
                        ${stripeBadge}
                    </div>
                    <div class="card-title"><span class="interactive-enlarge">${escapeHTML(item.title)}</span></div>
                    <div class="card-desc">${escapeHTML(item.desc)}</div>
                    <div class="card-footer-meta">
                        <div class="card-price interactive-enlarge">$${parseFloat(item.price).toFixed(2)}</div>
                        <div class="card-seller">Seller: ${escapeHTML(item.seller)}</div>
                    </div>
                    <button class="btn-primary w-100 mt-10" onclick="purchaseListing('${item.id}')">Buy Game Code</button>
                </div>
            </div>
        `;
    });
}

function handleCreateListing(e) {
    e.preventDefault();

    const newListing = {
        id: 'KEY-' + Date.now().toString().slice(-5),
        title: document.getElementById('sell-title').value.trim(),
        platform: document.getElementById('sell-platform').value,
        price: parseFloat(document.getElementById('sell-price').value).toFixed(2),
        seller: document.getElementById('sell-user').value.trim(),
        stripeLink: document.getElementById('sell-stripe').value.trim(),
        img: document.getElementById('sell-img').value.trim(),
        desc: document.getElementById('sell-desc').value.trim()
    };

    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    listings.push(newListing);
    localStorage.setItem('listings', JSON.stringify(listings));

    e.target.reset();
    showToast("Game code listing published to accountsgg!");
    navigate('home-view');
}

function purchaseListing(listingId) {
    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const item = listings.find(l => l.id === listingId);
    if (!item) return;

    const hasStripe = item.stripeLink && item.stripeLink.startsWith('https://');
    const orders = JSON.parse(localStorage.getItem('orders')) || [];

    orders.push({
        id: '#ORD-' + Date.now().toString().slice(-4),
        item: `${item.title} ($${item.price})`,
        seller: item.seller,
        status: hasStripe ? 'Launched Stripe Checkout' : 'Reserved (No Stripe Link)'
    });
    localStorage.setItem('orders', JSON.stringify(orders));

    if (hasStripe) {
        showToast("Redirecting to Stripe Checkout...");
        window.open(item.stripeLink, '_blank');
    } else {
        showToast(`Order logged in Admin Center for ${item.title}!`);
    }
}

renderListings();

// --- 6. User & Admin Security Flow ---
function handleUserAuth(e, msg) {
    e.preventDefault();
    e.target.reset();
    showToast(msg);
    navigate('home-view');
}

function handleAdminCode(e) {
    e.preventDefault();
    const inputCode = document.getElementById('secret-code-input').value;
    const realCode = localStorage.getItem('adminCode');

    if (inputCode === realCode) {
        document.getElementById('secret-code-input').value = "";
        navigate('admin-auth-view');
    } else {
        showToast("ACCESS DENIED: Incorrect security code.");
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    e.target.reset();
    showToast("Admin clearance granted.");
    navigate('admin-dashboard-view');
}

function changeAdminCode(e) {
    e.preventDefault();
    const newCode = document.getElementById('new-admin-code').value;
    localStorage.setItem('adminCode', newCode);
    document.getElementById('new-admin-code').value = "";
    showToast("Master admin security code updated!");
}

function logout() {
    showToast("Logged out of accountsgg Control Center.");
    navigate('home-view');
}

// --- 7. User Support / Messaging System ---
function sendMessage(e) {
    e.preventDefault();
    const username = document.getElementById('msg-user').value.trim();
    const text = document.getElementById('msg-text').value.trim();

    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    messages.push({ from: username, text: text, date: new Date().toLocaleDateString() });
    localStorage.setItem('messages', JSON.stringify(messages));

    e.target.reset();
    showToast("Support ticket sent to administrators!");
    navigate('home-view');
}

// --- 8. Admin Dashboard Loading & Moderation ---
function loadDashboardData() {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    const orderList = document.getElementById('admin-orders-list');
    if (orderList) {
        orderList.innerHTML = "";
        if (orders.length === 0) {
            orderList.innerHTML = "<li>No incoming orders yet.</li>";
        } else {
            orders.slice().reverse().forEach(order => {
                orderList.innerHTML += `
                    <li class="pending">
                        <strong>${escapeHTML(order.id)}</strong> — ${escapeHTML(order.item)} <br>
                        <small>Seller: ${escapeHTML(order.seller)} | ${escapeHTML(order.status)}</small>
                    </li>
                `;
            });
        }
    }

    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const msgList = document.getElementById('admin-messages-list');
    if (msgList) {
        msgList.innerHTML = "";
        if (messages.length === 0) {
            msgList.innerHTML = "<li>No support tickets yet.</li>";
        } else {
            messages.slice().reverse().forEach(msg => {
                msgList.innerHTML += `
                    <li>
                        <div class="msg-author">${escapeHTML(msg.from)} (${escapeHTML(msg.date)})</div>
                        <div>${escapeHTML(msg.text)}</div>
                    </li>
                `;
            });
        }
    }

    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const adminListingsList = document.getElementById('admin-listings-list');
    if (adminListingsList) {
        adminListingsList.innerHTML = "";
        if (listings.length === 0) {
            adminListingsList.innerHTML = "<li>No active listings to moderate.</li>";
        } else {
            listings.slice().reverse().forEach(item => {
                adminListingsList.innerHTML += `
                    <li>
                        <strong>${escapeHTML(item.title)}</strong> ($${escapeHTML(item.price)})<br>
                        <small>${escapeHTML(item.platform)} | Seller: ${escapeHTML(item.seller)}</small><br>
                        <button class="btn-danger btn-small" onclick="adminDeleteListing('${item.id}')">Remove Listing</button>
                    </li>
                `;
            });
        }
    }
}

function adminDeleteListing(listingId) {
    let listings = JSON.parse(localStorage.getItem('listings')) || [];
    listings = listings.filter(item => item.id !== listingId);
    localStorage.setItem('listings', JSON.stringify(listings));
    showToast("Listing removed from marketplace.");
    loadDashboardData();
}

// --- 9. NOVA DRIFT: OVERDRIVE Arcade Minigame Integration ---
const NOVA_DRIFT_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
    <title>NOVA DRIFT: OVERDRIVE // Neon Arcade Space Survivor</title>
    <script src="https://cdn.tailwindcss.com"><\/script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600;700;800&family=Orbitron:wght@600;700;800;900&display=swap" rel="stylesheet">
    <style>
        * {
            box-sizing: border-box;
            user-select: none;
            -webkit-user-select: none;
            -webkit-touch-callout: none;
        }
        html, body {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            background-color: #050711;
            font-family: 'JetBrains Mono', monospace;
            color: #f8fafc;
            touch-action: none;
        }
        .font-display { font-family: 'Orbitron', sans-serif; }
        canvas#gameCanvas {
            display: block;
            width: 100%;
            height: 100%;
            position: fixed;
            inset: 0;
            z-index: 1;
        }
        .neon-cyan { text-shadow: 0 0 12px rgba(34, 211, 238, 0.85), 0 0 28px rgba(34, 211, 238, 0.45); }
        .neon-pink { text-shadow: 0 0 12px rgba(244, 63, 94, 0.85), 0 0 28px rgba(244, 63, 94, 0.45); }
        .neon-amber { text-shadow: 0 0 12px rgba(251, 191, 36, 0.85), 0 0 28px rgba(251, 191, 36, 0.45); }
        .glass-panel {
            background: rgba(9, 14, 30, 0.82);
            backdrop-filter: blur(14px);
            -webkit-backdrop-filter: blur(14px);
            border: 1px solid rgba(56, 189, 248, 0.28);
            box-shadow: 0 14px 42px rgba(0, 0, 0, 0.7), inset 0 0 20px rgba(34, 211, 238, 0.06);
        }
        @keyframes overdrivePulse {
            0%, 100% {
                box-shadow: 0 0 25px rgba(251, 191, 36, 0.6), inset 0 0 14px rgba(236, 72, 153, 0.4);
                border-color: #fbbf24;
            }
            50% {
                box-shadow: 0 0 38px rgba(34, 211, 238, 0.8), inset 0 0 18px rgba(251, 191, 36, 0.5);
                border-color: #22d3ee;
            }
        }
        .overdrive-active { animation: overdrivePulse 0.9s infinite ease-in-out; }
        .ship-card { transition: all 0.2s cubic-bezier(0.22, 1, 0.36, 1); }
        .ship-card:hover { transform: translateY(-4px); }
        .ship-card.selected {
            border-color: #22d3ee;
            background: rgba(14, 28, 56, 0.92);
            box-shadow: 0 0 28px rgba(34, 211, 238, 0.35), inset 0 0 16px rgba(34, 211, 238, 0.14);
        }
        .upgrade-card {
            transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.2s ease, border-color 0.2s ease;
        }
        .upgrade-card:hover, .upgrade-card:focus-visible { transform: translateY(-6px) scale(1.02); }
        .rarity-common { border-color: rgba(56, 189, 248, 0.45); box-shadow: 0 0 22px rgba(56, 189, 248, 0.14); }
        .rarity-common:hover { border-color: rgba(56, 189, 248, 0.95); box-shadow: 0 0 32px rgba(56, 189, 248, 0.38); }
        .rarity-rare { border-color: rgba(192, 132, 252, 0.55); box-shadow: 0 0 24px rgba(192, 132, 252, 0.18); }
        .rarity-rare:hover { border-color: rgba(192, 132, 252, 0.95); box-shadow: 0 0 34px rgba(192, 132, 252, 0.45); }
        .rarity-epic { border-color: rgba(251, 191, 36, 0.65); box-shadow: 0 0 28px rgba(251, 191, 36, 0.22); }
        .rarity-epic:hover { border-color: rgba(251, 191, 36, 1); box-shadow: 0 0 40px rgba(251, 191, 36, 0.55); }
        .rarity-overdrive {
            border-color: #f43f5e;
            background: linear-gradient(145deg, rgba(35, 12, 42, 0.94), rgba(15, 23, 42, 0.94));
            box-shadow: 0 0 35px rgba(244, 63, 94, 0.45), inset 0 0 20px rgba(251, 191, 36, 0.2);
        }
        .rarity-overdrive:hover { border-color: #fbbf24; box-shadow: 0 0 48px rgba(251, 191, 36, 0.75); }
        .arcade-btn {
            background: linear-gradient(135deg, #06b6d4 0%, #3b82f6 55%, #8b5cf6 100%);
            box-shadow: 0 0 24px rgba(6, 182, 212, 0.55), inset 0 1px 1px rgba(255, 255, 255, 0.5);
            transition: all 0.18s ease;
        }
        .arcade-btn:hover {
            transform: translateY(-2px) scale(1.02);
            box-shadow: 0 0 34px rgba(34, 211, 238, 0.85), inset 0 1px 2px rgba(255, 255, 255, 0.75);
        }
        .arcade-btn:active { transform: translateY(1px) scale(0.98); }
    </style>
</head>
<body>
    <canvas id="gameCanvas"></canvas>

    <div id="hudContainer" class="fixed top-0 left-0 right-0 z-10 pointer-events-none p-2.5 sm:p-4 flex flex-col gap-2 hidden">
        <div class="w-full max-w-4xl mx-auto">
            <div class="flex justify-between items-center text-[11px] sm:text-xs font-bold tracking-wider mb-1 px-1">
                <span class="text-cyan-300 flex items-center gap-1.5">
                    <span class="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                    LVL <span id="hudLevel" class="text-white text-sm">1</span>
                    <span id="hudShipBadge" class="ml-1.5 px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-400/30 text-[10px] text-cyan-200">VIPER MK-IV</span>
                </span>
                <span id="hudXpText" class="text-cyan-200/80 tabular-nums">0 / 100 XP</span>
            </div>
            <div class="w-full h-2.5 bg-slate-900/90 rounded-full overflow-hidden border border-cyan-500/30 p-0.5">
                <div id="hudXpBar" class="h-full rounded-full bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 transition-all duration-150" style="width: 0%;"></div>
            </div>
        </div>

        <div class="w-full max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div class="glass-panel rounded-xl px-3 py-1.5 flex items-center gap-2.5 min-w-[160px] sm:min-w-[215px]">
                <span class="text-xs font-bold text-rose-400 tracking-wider">HULL</span>
                <div class="flex-1 h-2.5 bg-slate-950 rounded-full overflow-hidden border border-rose-500/30 relative">
                    <div id="hudHpBar" class="h-full bg-gradient-to-r from-rose-500 to-emerald-400 transition-all duration-150" style="width: 100%;"></div>
                </div>
                <span id="hudHpText" class="text-xs font-bold text-white tabular-nums">100/100</span>
            </div>

            <div class="flex items-center gap-2">
                <div class="glass-panel rounded-xl px-3 py-1.5 text-center">
                    <div id="hudTimer" class="font-display text-sm sm:text-base font-extrabold text-white tracking-widest tabular-nums">00:00</div>
                </div>
                <div id="comboBadge" class="glass-panel rounded-xl px-3 py-1.5 border-amber-400/40 transition-all duration-150 flex flex-col items-center min-w-[92px]">
                    <div class="flex items-center gap-1.5 leading-none">
                        <span id="overdriveLabel" class="text-[10px] text-amber-300/90 uppercase font-extrabold">COMBO</span>
                        <span id="hudCombo" class="font-display text-sm sm:text-base font-black text-amber-400 tabular-nums">x1</span>
                    </div>
                    <div class="w-full h-1 bg-slate-900 rounded-full overflow-hidden mt-1">
                        <div id="hudComboBar" class="h-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all duration-75" style="width: 0%;"></div>
                    </div>
                </div>
            </div>

            <div class="flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
                <div class="glass-panel rounded-xl px-3 py-1.5 text-right">
                    <div class="text-[10px] text-slate-400 uppercase leading-none">Score</div>
                    <div id="hudScore" class="font-display text-sm sm:text-base font-bold text-cyan-300 tabular-nums leading-tight">0</div>
                </div>
                <button id="btnMusicToggle" title="Toggle Synthwave Music" class="glass-panel hover:border-fuchsia-400/70 active:scale-95 rounded-xl p-2 sm:p-2.5 text-fuchsia-300 transition cursor-pointer flex items-center gap-1">
                    <span class="text-xs font-bold">♫</span>
                </button>
                <button id="btnMute" title="Toggle SFX (M)" class="glass-panel hover:border-cyan-400/70 active:scale-95 rounded-xl p-2 sm:p-2.5 text-cyan-300 transition cursor-pointer">
                    <svg id="iconSoundOn" class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM15.54 8.46a5 5 0 010 7.07M19.07 4.93a10 10 0 010 14.14"/>
                    </svg>
                    <svg id="iconSoundOff" class="w-4 h-4 sm:w-5 sm:h-5 hidden text-rose-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M11 5L6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6"/>
                    </svg>
                </button>
                <button id="btnPause" title="Pause & Arsenal (P / Esc)" class="glass-panel hover:border-cyan-400/70 active:scale-95 rounded-xl p-2 sm:p-2.5 text-slate-200 transition cursor-pointer">
                    <svg class="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M10 9v6m4-6v6"/>
                    </svg>
                </button>
            </div>
        </div>

        <div id="bossHud" class="w-full max-w-2xl mx-auto mt-1 hidden transition-all duration-300">
            <div class="glass-panel border-rose-500/70 rounded-xl px-4 py-2 shadow-[0_0_28px_rgba(244,63,94,0.35)]">
                <div class="flex justify-between items-center text-xs font-display font-bold tracking-wider text-rose-400 mb-1">
                    <span id="bossName">OMEGA HYDRA</span>
                    <span id="bossHpText" class="tabular-nums">2500 / 2500</span>
                </div>
                <div class="w-full h-3 bg-slate-950 rounded-full overflow-hidden border border-rose-500/40 p-0.5">
                    <div id="bossHpBar" class="h-full rounded-full bg-gradient-to-r from-rose-600 via-fuchsia-500 to-amber-400 transition-all duration-100" style="width: 100%;"></div>
                </div>
            </div>
        </div>
    </div>

    <div id="dashHudContainer" class="fixed bottom-5 right-5 z-10 hidden flex flex-col items-center gap-1.5">
        <div class="flex gap-1.5">
            <span id="dashPip1" class="w-3.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span>
            <span id="dashPip2" class="w-3.5 h-1.5 rounded-full bg-cyan-400 shadow-[0_0_8px_#22d3ee]"></span>
        </div>
        <button id="btnDashAction" class="glass-panel border-cyan-400/60 active:scale-90 rounded-full w-16 h-16 sm:w-20 sm:h-20 flex flex-col items-center justify-center shadow-[0_0_25px_rgba(34,211,238,0.38)] cursor-pointer relative overflow-hidden">
            <div id="dashBtnCooldownOverlay" class="absolute inset-0 bg-slate-950/75 origin-bottom transition-transform duration-75" style="transform: scaleY(0);"></div>
            <span class="relative z-10 font-display text-xs sm:text-sm font-black text-cyan-300 tracking-wider">DASH</span>
            <span id="dashSubLabel" class="relative z-10 text-[9px] text-slate-300 font-bold">2 CHARGES</span>
        </button>
    </div>

    <div id="titleOverlay" class="fixed inset-0 z-20 flex items-center justify-center p-3 sm:p-5 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
        <div class="glass-panel rounded-3xl max-w-4xl w-full p-5 sm:p-8 text-center relative overflow-hidden border-cyan-400/40 my-auto">
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-cyan-400 via-fuchsia-500 to-amber-400"></div>

            <div class="flex flex-col sm:flex-row items-center justify-between gap-2 mb-4">
                <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-400/30 text-cyan-300 text-[11px] font-bold tracking-widest uppercase">
                    <span>Sector 09 // Overdrive Protocol</span>
                </div>
                <div class="inline-flex items-center gap-2.5 bg-slate-900/85 border border-amber-400/35 rounded-full px-4 py-1">
                    <span class="text-[11px] uppercase tracking-wider text-amber-300/85 font-bold">High Score</span>
                    <span id="titleHighScore" class="font-display text-sm sm:text-base font-extrabold text-amber-400 neon-amber tabular-nums">0</span>
                </div>
            </div>

            <h1 class="font-display text-3xl sm:text-5xl font-black tracking-wider text-white neon-cyan mb-1">
                NOVA DRIFT: <span class="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-fuchsia-400 to-amber-300">OVERDRIVE</span>
            </h1>
            <p class="text-slate-300 text-xs sm:text-sm max-w-2xl mx-auto mb-5">
                Choose your starfighter frame, evolve weapons into Overdrive ultimates, and trigger <span class="text-amber-300 font-bold">x25 OVERDRIVE FEVER</span>.
            </p>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-6 text-left">
                <div data-ship="viper" class="ship-card selected glass-panel rounded-2xl p-4 cursor-pointer flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/40">INTERCEPTOR</span>
                            <span class="text-[11px] text-cyan-300 font-bold">SPD ★★★★★</span>
                        </div>
                        <div class="h-20 w-full rounded-xl bg-slate-950/75 border border-slate-800 mb-3 flex items-center justify-center overflow-hidden">
                            <canvas id="previewViper" width="160" height="80"></canvas>
                        </div>
                        <h3 class="font-display text-base font-extrabold text-white">VIPER MK-IV</h3>
                        <p class="text-[11px] text-slate-300 mt-1 leading-relaxed">
                            Rapid twin-plasma cannons. <span class="text-cyan-300 font-semibold">Phase Dash</span> leaves a searing plasma wake that ignites enemies.
                        </p>
                    </div>
                </div>

                <div data-ship="titan" class="ship-card glass-panel rounded-2xl p-4 cursor-pointer flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-400/40">JUGGERNAUT</span>
                            <span class="text-[11px] text-amber-300 font-bold">HULL ★★★★★</span>
                        </div>
                        <div class="h-20 w-full rounded-xl bg-slate-950/75 border border-slate-800 mb-3 flex items-center justify-center overflow-hidden">
                            <canvas id="previewTitan" width="160" height="80"></canvas>
                        </div>
                        <h3 class="font-display text-base font-extrabold text-white">AEGIS TITAN</h3>
                        <p class="text-[11px] text-slate-300 mt-1 leading-relaxed">
                            +50% Max Hull & 5-pellet flak cannon. <span class="text-amber-300 font-semibold">Phase Dash</span> creates a gravity implosion that crushes foes together.
                        </p>
                    </div>
                </div>

                <div data-ship="spectre" class="ship-card glass-panel rounded-2xl p-4 cursor-pointer flex flex-col justify-between">
                    <div>
                        <div class="flex items-center justify-between mb-2">
                            <span class="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-fuchsia-500/20 text-fuchsia-300 border border-fuchsia-400/40">TESLA PHANTOM</span>
                            <span class="text-[11px] text-fuchsia-300 font-bold">TECH ★★★★★</span>
                        </div>
                        <div class="h-20 w-full rounded-xl bg-slate-950/75 border border-slate-800 mb-3 flex items-center justify-center overflow-hidden">
                            <canvas id="previewSpectre" width="160" height="80"></canvas>
                        </div>
                        <h3 class="font-display text-base font-extrabold text-white">SPECTRE ARC</h3>
                        <p class="text-[11px] text-slate-300 mt-1 leading-relaxed">
                            Fires homing arc-lightning bolts. <span class="text-fuchsia-300 font-semibold">Phase Dash</span> is an instant zero-travel blink teleport unleashing an EMP storm.
                        </p>
                    </div>
                </div>
            </div>

            <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-800/80">
                <div class="text-left text-[11px] text-slate-300 space-y-0.5">
                    <div><span class="text-cyan-400 font-bold">MOVE:</span> WASD / Arrows or Mouse / Touch Drag</div>
                    <div><span class="text-amber-400 font-bold">DASH (2 CHARGES):</span> Space / Shift / Right-Click / Double-Tap</div>
                </div>

                <button id="btnStartGame" class="arcade-btn rounded-2xl px-9 py-3.5 font-display text-base sm:text-lg font-black text-slate-950 tracking-widest uppercase cursor-pointer w-full sm:w-auto">
                    LAUNCH OVERDRIVE
                </button>
            </div>
        </div>
    </div>

    <div id="upgradeOverlay" class="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/78 backdrop-blur-md hidden">
        <div class="max-w-4xl w-full">
            <div class="text-center mb-5">
                <div id="upgradeBannerTag" class="inline-block px-3.5 py-1 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-300 text-xs font-bold tracking-widest uppercase mb-2">
                    SYSTEM EVOLUTION READY
                </div>
                <h2 class="font-display text-2xl sm:text-4xl font-black text-white neon-cyan tracking-wide">
                    SELECT COMBAT AUGMENTATION
                </h2>
                <p class="text-slate-400 text-xs sm:text-sm mt-1">Click a card or press <span class="text-cyan-300 font-bold">[1]</span>, <span class="text-cyan-300 font-bold">[2]</span>, or <span class="text-cyan-300 font-bold">[3]</span></p>
            </div>
            <div id="upgradeCardsContainer" class="grid grid-cols-1 md:grid-cols-3 gap-4"></div>
        </div>
    </div>

    <div id="pauseOverlay" class="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md hidden">
        <div class="glass-panel rounded-3xl max-w-lg w-full p-6 sm:p-7 text-center border-cyan-400/40">
            <h2 class="font-display text-2xl sm:text-3xl font-black text-white neon-cyan mb-1">SYSTEM PAUSED</h2>
            <p class="text-slate-400 text-xs mb-4">Active Ship Modules & Overdrive Evolutions</p>
            <div id="pauseInventoryGrid" class="grid grid-cols-2 gap-2 mb-6 text-left max-h-56 overflow-y-auto pr-1"></div>
            <div class="flex flex-col sm:flex-row gap-3">
                <button id="btnResume" class="flex-1 arcade-btn rounded-xl py-3 font-display text-sm font-bold text-slate-950 tracking-wider uppercase cursor-pointer">
                    RESUME FLIGHT
                </button>
                <button id="btnRestartFromPause" class="glass-panel hover:border-rose-400/60 rounded-xl px-5 py-3 font-display text-xs font-bold text-rose-300 tracking-wider uppercase cursor-pointer transition">
                    HANGAR / RESTART
                </button>
            </div>
        </div>
    </div>

    <div id="gameOverOverlay" class="fixed inset-0 z-30 flex items-center justify-center p-4 bg-slate-950/82 backdrop-blur-md hidden">
        <div class="glass-panel rounded-3xl max-w-md w-full p-6 sm:p-8 text-center border-rose-500/40 relative overflow-hidden">
            <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-fuchsia-500 to-amber-400"></div>
            <div class="text-xs font-bold tracking-widest text-rose-400 uppercase mb-1">HULL INTEGRITY CRITICAL</div>
            <h2 class="font-display text-3xl sm:text-4xl font-black text-white neon-pink mb-3">SIGNAL LOST</h2>

            <div id="newRecordBadge" class="hidden mb-4 inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400 text-amber-300 text-xs font-bold tracking-wider uppercase">
                ★ NEW SECTOR HIGH SCORE ★
            </div>

            <div class="grid grid-cols-2 gap-2.5 mb-6 text-left">
                <div class="bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
                    <div class="text-[10px] text-slate-400 uppercase">Final Score</div>
                    <div id="overScore" class="font-display text-lg sm:text-xl font-extrabold text-cyan-300 tabular-nums">0</div>
                </div>
                <div class="bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
                    <div class="text-[10px] text-slate-400 uppercase">Best Score</div>
                    <div id="overHighScore" class="font-display text-lg sm:text-xl font-extrabold text-amber-400 tabular-nums">0</div>
                </div>
                <div class="bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
                    <div class="text-[10px] text-slate-400 uppercase">Time Survived</div>
                    <div id="overTime" class="font-display text-base font-bold text-white tabular-nums">00:00</div>
                </div>
                <div class="bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
                    <div class="text-[10px] text-slate-400 uppercase">Hostiles Cleared</div>
                    <div id="overKills" class="font-display text-base font-bold text-rose-400 tabular-nums">0</div>
                </div>
                <div class="bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
                    <div class="text-[10px] text-slate-400 uppercase">Peak Combo</div>
                    <div id="overMaxCombo" class="font-display text-base font-bold text-amber-300 tabular-nums">x1</div>
                </div>
                <div class="bg-slate-900/75 border border-slate-800 rounded-2xl p-3">
                    <div class="text-[10px] text-slate-400 uppercase">Ship Frame</div>
                    <div id="overShipUsed" class="font-display text-xs font-bold text-cyan-200 mt-1">VIPER MK-IV</div>
                </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-3">
                <button id="btnPlayAgain" class="flex-1 arcade-btn rounded-2xl py-3.5 font-display text-sm sm:text-base font-black text-slate-950 tracking-widest uppercase cursor-pointer">
                    PLAY AGAIN
                </button>
                <button id="btnChangeShip" class="glass-panel hover:border-cyan-400/60 rounded-2xl px-5 py-3.5 font-display text-xs font-bold text-cyan-300 tracking-wider uppercase cursor-pointer transition">
                    CHANGE SHIP
                </button>
            </div>
        </div>
    </div>

    <script>
        class OverdriveAudioEngine {
            constructor() {
                this.ctx = null;
                this.sfxMuted = false;
                this.musicMuted = false;
                this.xpPitchStep = 0;
                this.lastXpTime = 0;
                this.stepIndex = 0;
                this.nextNoteTime = 0;
                this.isOverdriveTempo = false;
                this.isPlayingMusic = false;
            }
            init() {
                if (!this.ctx) {
                    const AudioCtx = window.AudioContext || window.webkitAudioContext;
                    if (AudioCtx) this.ctx = new AudioCtx();
                }
                if (this.ctx && this.ctx.state === 'suspended') {
                    this.ctx.resume().catch(() => {});
                }
                if (!this.isPlayingMusic && this.ctx) {
                    this.isPlayingMusic = true;
                    this.nextNoteTime = this.ctx.currentTime + 0.05;
                }
            }
            updateSequencer(isPlayingState, isOverdriveFever) {
                if (!this.ctx || !this.isPlayingMusic || this.musicMuted || !isPlayingState) {
                    if (this.ctx) this.nextNoteTime = this.ctx.currentTime + 0.05;
                    return;
                }
                this.isOverdriveTempo = isOverdriveFever;
                const bpm = isOverdriveFever ? 142 : 122;
                const sixteenthDur = (60 / bpm) / 4;
                while (this.nextNoteTime < this.ctx.currentTime + 0.12) {
                    this.scheduleSynthStep(this.stepIndex, this.nextNoteTime, sixteenthDur, isOverdriveFever);
                    this.nextNoteTime += sixteenthDur;
                    this.stepIndex = (this.stepIndex + 1) % 32;
                }
            }
            scheduleSynthStep(step, time, dur, fever) {
                try {
                    const bassProgression = [
                        73.42, 73.42, 146.83, 73.42, 73.42, 73.42, 146.83, 73.42,
                        87.31, 87.31, 174.61, 87.31, 98.00, 98.00, 196.00, 98.00,
                        73.42, 73.42, 146.83, 73.42, 73.42, 73.42, 146.83, 73.42,
                        110.00, 110.00, 220.00, 110.00, 98.00, 98.00, 87.31, 82.41
                    ];
                    const bassFreq = bassProgression[step];
                    const osc = this.ctx.createOscillator();
                    const filter = this.ctx.createBiquadFilter();
                    const gain = this.ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(bassFreq, time);
                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(fever ? 880 : 480, time);
                    filter.frequency.exponentialRampToValueAtTime(140, time + dur * 0.9);
                    gain.gain.setValueAtTime(fever ? 0.055 : 0.04, time);
                    gain.gain.exponentialRampToValueAtTime(0.001, time + dur * 0.92);
                    osc.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(time);
                    osc.stop(time + dur * 0.95);

                    if (fever || step % 2 === 0) {
                        const arpNotes = [587.33, 698.46, 880.00, 1046.50, 1174.66, 880.00, 698.46, 587.33];
                        const arpFreq = arpNotes[step % arpNotes.length] * (fever && step % 4 === 0 ? 1.5 : 1);
                        const arpOsc = this.ctx.createOscillator();
                        const arpGain = this.ctx.createGain();
                        arpOsc.type = fever ? 'square' : 'triangle';
                        arpOsc.frequency.setValueAtTime(arpFreq, time);
                        arpGain.gain.setValueAtTime(fever ? 0.024 : 0.014, time);
                        arpGain.gain.exponentialRampToValueAtTime(0.0008, time + dur * 0.85);
                        arpOsc.connect(arpGain);
                        arpGain.connect(this.ctx.destination);
                        arpOsc.start(time);
                        arpOsc.stop(time + dur * 0.88);
                    }
                } catch (e) {}
            }
            playLaser(shipId = 'viper', overclock = 0) {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    if (shipId === 'titan') {
                        osc.type = 'triangle';
                        osc.frequency.setValueAtTime(320 + Math.random() * 50, now);
                        osc.frequency.exponentialRampToValueAtTime(75, now + 0.11);
                        gain.gain.setValueAtTime(0.075, now);
                    } else if (shipId === 'spectre') {
                        osc.type = 'square';
                        osc.frequency.setValueAtTime(1120 + overclock * 40, now);
                        osc.frequency.exponentialRampToValueAtTime(340, now + 0.075);
                        gain.gain.setValueAtTime(0.04, now);
                    } else {
                        osc.type = 'sawtooth';
                        osc.frequency.setValueAtTime(780 + overclock * 45 + (Math.random() * 60 - 30), now);
                        osc.frequency.exponentialRampToValueAtTime(170, now + 0.08);
                        gain.gain.setValueAtTime(0.05, now);
                    }
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.115);
                } catch (e) {}
            }
            playXpPickup() {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    if (now - this.lastXpTime < 0.45) {
                        this.xpPitchStep = Math.min(this.xpPitchStep + 1, 14);
                    } else {
                        this.xpPitchStep = 0;
                    }
                    this.lastXpTime = now;
                    const scale = [587.33, 659.25, 698.46, 880.00, 1046.50, 1174.66, 1318.51, 1396.91, 1760.00];
                    const freq = scale[this.xpPitchStep % scale.length];
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(freq, now);
                    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.1);
                    gain.gain.setValueAtTime(0.065, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.12);
                } catch (e) {}
            }
            playExplosion(size = 1) {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const duration = 0.2 + size * 0.14;
                    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.34));
                    }
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = buffer;
                    const filter = this.ctx.createBiquadFilter();
                    filter.type = 'lowpass';
                    filter.frequency.setValueAtTime(440 + size * 180, now);
                    filter.frequency.exponentialRampToValueAtTime(50, now + duration);
                    const gain = this.ctx.createGain();
                    gain.gain.setValueAtTime(Math.min(0.22, 0.11 * size), now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
                    noise.connect(filter);
                    filter.connect(gain);
                    gain.connect(this.ctx.destination);
                    noise.start(now);
                    noise.stop(now + duration);
                } catch (e) {}
            }
            playDash() {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'triangle';
                    osc.frequency.setValueAtTime(150, now);
                    osc.frequency.exponentialRampToValueAtTime(680, now + 0.11);
                    osc.frequency.exponentialRampToValueAtTime(95, now + 0.3);
                    gain.gain.setValueAtTime(0.17, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.31);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.32);
                } catch (e) {}
            }
            playGraze() {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sine';
                    osc.frequency.setValueAtTime(880, now);
                    osc.frequency.exponentialRampToValueAtTime(1760, now + 0.16);
                    gain.gain.setValueAtTime(0.1, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.19);
                } catch (e) {}
            }
            playZap() {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'square';
                    osc.frequency.setValueAtTime(1020, now);
                    osc.frequency.exponentialRampToValueAtTime(240, now + 0.085);
                    gain.gain.setValueAtTime(0.038, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.09);
                } catch (e) {}
            }
            playLevelUp(isOverdrive = false) {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const notes = isOverdrive
                        ? [587.33, 739.99, 880.00, 1174.66, 1479.98]
                        : [587.33, 698.46, 880.00, 1174.66];
                    notes.forEach((freq, idx) => {
                        const osc = this.ctx.createOscillator();
                        const gain = this.ctx.createGain();
                        const start = now + idx * 0.06;
                        osc.type = isOverdrive ? 'sawtooth' : 'triangle';
                        osc.frequency.setValueAtTime(freq, start);
                        gain.gain.setValueAtTime(0.1, start);
                        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.34);
                        osc.connect(gain);
                        gain.connect(this.ctx.destination);
                        osc.start(start);
                        osc.stop(start + 0.35);
                    });
                } catch (e) {}
            }
            playHit() {
                if (this.sfxMuted || !this.ctx) return;
                try {
                    const now = this.ctx.currentTime;
                    const osc = this.ctx.createOscillator();
                    const gain = this.ctx.createGain();
                    osc.type = 'sawtooth';
                    osc.frequency.setValueAtTime(140, now);
                    osc.frequency.linearRampToValueAtTime(60, now + 0.22);
                    gain.gain.setValueAtTime(0.18, now);
                    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
                    osc.connect(gain);
                    gain.connect(this.ctx.destination);
                    osc.start(now);
                    osc.stop(now + 0.25);
                } catch (e) {}
            }
        }

        const SHIP_SPECS = {
            viper: { id: 'viper', name: 'VIPER MK-IV', color: '#22d3ee', accent: '#38bdf8', maxHp: 100, speed: 355, fireInterval: 0.23, damageMult: 1.0, dashCooldown: 2.8 },
            titan: { id: 'titan', name: 'AEGIS TITAN', color: '#fbbf24', accent: '#f59e0b', maxHp: 150, speed: 285, fireInterval: 0.38, damageMult: 0.72, dashCooldown: 3.1 },
            spectre: { id: 'spectre', name: 'SPECTRE ARC', color: '#e879f9', accent: '#c084fc', maxHp: 95, speed: 340, fireInterval: 0.28, damageMult: 1.05, dashCooldown: 2.7 }
        };

        const UPGRADE_POOL = [
            {
                id: 'multishot', name: 'Multi-Shot Array', evolvedName: 'HELIX BARRAGE', rarity: 'Rare', maxLevel: 5, icon: '🔱', evolvedIcon: '🌪️',
                desc: (lvl) => lvl >= 5
                    ? 'OVERDRIVE EVOLUTION: Unleashes a continuous spiral storm of piercing plasma bolts!'
                    : \`Fires +1 additional projectile per volley (Total spread: +\${lvl}).\`
            },
            {
                id: 'orbital', name: 'Orbital Blades', evolvedName: 'SOLAR SAWBLADES', rarity: 'Rare', maxLevel: 5, icon: '💠', evolvedIcon: '☀️',
                desc: (lvl) => lvl >= 5
                    ? 'OVERDRIVE EVOLUTION: Giant blazing solar buzzsaws shred enemies AND vaporize incoming enemy bullets!'
                    : \`Deploys +1 plasma blade orbiting your hull (Total: \${lvl} blades).\`
            },
            {
                id: 'lightning', name: 'Chain Lightning', evolvedName: 'THUNDERSTORM CORE', rarity: 'Epic', maxLevel: 5, icon: '⚡', evolvedIcon: '⛈️',
                desc: (lvl) => lvl >= 5
                    ? 'OVERDRIVE EVOLUTION: Automatically strikes nearby enemies with continuous high-voltage Tesla bolts!'
                    : \`Shots arc lightning to \${lvl + 1} nearby enemies for 70% shock damage.\`
            },
            {
                id: 'novapulse', name: 'Nova Pulse', evolvedName: 'SUPERNOVA SINGULARITY', rarity: 'Epic', maxLevel: 5, icon: '🔆', evolvedIcon: '🕳️',
                desc: (lvl) => lvl >= 5
                    ? 'OVERDRIVE EVOLUTION: Pulls enemies inward into a gravity singularity before detonating a massive shockwave!'
                    : \`Emits an expanding shockwave every \${Math.max(2.0, 4.2 - lvl * 0.4).toFixed(1)}s.\`
            },
            {
                id: 'cryo', name: 'Cryo Rounds', evolvedName: 'ABSOLUTE ZERO', rarity: 'Common', maxLevel: 5, icon: '❄️', evolvedIcon: '💎',
                desc: (lvl) => lvl >= 5
                    ? 'OVERDRIVE EVOLUTION: Freezes enemies solid; shattered frozen enemies explode into 6 piercing ice shards!'
                    : \`Chills enemies on hit, slowing movement & attacks by \${Math.min(65, 25 + lvl * 10)}%.\`
            },
            {
                id: 'overclock', name: 'Weapon Overclock', evolvedName: 'HYPER-CYCLER', rarity: 'Common', maxLevel: 6, icon: '🔥', evolvedIcon: '⚡',
                desc: () => 'Increases weapon fire rate by +24% and projectile velocity by +16%.'
            },
            {
                id: 'magnet', name: 'Gravity Magnet', evolvedName: 'WORMHOLE SIPHON', rarity: 'Common', maxLevel: 6, icon: '🧲', evolvedIcon: '🌌',
                desc: () => 'Expands shard attraction radius by +55% and grants +15% bonus XP from all shards.'
            },
            {
                id: 'hull', name: 'Nano-Hull Plating', evolvedName: 'AEGIS IMMORTALIS', rarity: 'Common', maxLevel: 8, icon: '🛡️', evolvedIcon: '💠',
                desc: () => 'Repairs 35% Hull immediately, adds +25 Max Hull, and boosts passive nano-regeneration.'
            }
        ];

        class NovaDriftOverdrive {
            constructor() {
                this.canvas = document.getElementById('gameCanvas');
                this.ctx = this.canvas.getContext('2d');
                this.audio = new OverdriveAudioEngine();

                this.highScore = parseInt(localStorage.getItem('nova_drift_overdrive_best') || '0', 10);
                document.getElementById('titleHighScore').textContent = this.highScore.toLocaleString();

                this.selectedShipId = 'viper';
                this.state = 'TITLE';
                this.lastTimestamp = 0;

                this.width = window.innerWidth;
                this.height = window.innerHeight;

                this.keys = {};
                this.pointer = { active: false, x: this.width / 2, y: this.height / 2, mouseMovedRecently: false, isTouch: false, lastTapTime: 0 };

                this.hitStopTimer = 0;
                this.timeScale = 1.0;
                this.slowMoTimer = 0;
                this.shakeTime = 0;
                this.shakeIntensity = 0;
                this.flashAlpha = 0;
                this.flashColor = '#22d3ee';

                this.initBackdrop();
                this.resetWorld();
                this.bindEvents();
                this.resizeCanvas();
                this.startHangarPreviews();
            }

            initBackdrop() {
                this.nebulae = [
                    { x: 0.25, y: 0.3, r: 340, color: 'rgba(56, 189, 248, 0.055)' },
                    { x: 0.78, y: 0.65, r: 390, color: 'rgba(217, 70, 239, 0.05)' },
                    { x: 0.5, y: 0.85, r: 310, color: 'rgba(251, 191, 36, 0.035)' }
                ];
                this.stars = [];
                const layers = [
                    { count: 80, speed: 0.1, size: 1.1, alpha: 0.35, color: '#94a3b8' },
                    { count: 50, speed: 0.25, size: 1.7, alpha: 0.62, color: '#38bdf8' },
                    { count: 24, speed: 0.48, size: 2.3, alpha: 0.88, color: '#f0abfc' }
                ];
                layers.forEach(l => {
                    for (let i = 0; i < l.count; i++) {
                        this.stars.push({ x: Math.random() * 2400, y: Math.random() * 2400, speed: l.speed, size: l.size, alpha: l.alpha, color: l.color });
                    }
                });
            }

            resetWorld() {
                const spec = SHIP_SPECS[this.selectedShipId];
                this.elapsedTime = 0;
                this.score = 0;
                this.kills = 0;
                this.combo = 1;
                this.maxCombo = 1;
                this.comboTimer = 0;
                this.comboMaxTime = 3.6;
                this.overdriveFever = false;
                this.nextBossTime = 60;
                this.bossCount = 0;
                this.activeBoss = null;
                this.spawnTimer = 0;
                this.beaconSpawnTimer = 18;
                this.goblinSpawnTimer = 28;

                this.player = {
                    shipId: spec.id, shipName: spec.name, color: spec.color, accent: spec.accent,
                    x: this.width / 2, y: this.height / 2, vx: 0, vy: 0, angle: -Math.PI / 2,
                    radius: 15, hp: spec.maxHp, maxHp: spec.maxHp, baseSpeed: spec.speed,
                    baseFireInterval: spec.fireInterval, damageMult: spec.damageMult,
                    fireTimer: 0, helixAngle: 0,
                    dashCharges: 2, maxDashCharges: 2, dashChargeTimer: 0, dashChargeDuration: spec.dashCooldown,
                    dashActiveTimer: 0, invulnTimer: 0, novaTimer: 0, teslaTimer: 0, orbitalAngle: 0,
                    trail: [], afterimages: [],
                    upgrades: { multishot: 0, orbital: 0, lightning: 0, novapulse: 0, cryo: 0, overclock: 0, magnet: 0, hull: 0 }
                };

                this.level = 1;
                this.xp = 0;
                this.xpToNext = 100;

                this.bullets = [];
                this.enemyBullets = [];
                this.enemies = [];
                this.mines = [];
                this.gravityZones = [];
                this.plasmaZones = [];
                this.beacons = [];
                this.pickups = [];
                this.particles = [];
                this.shockwaves = [];
                this.lightningArcs = [];
                this.floatingTexts = [];
            }

            resizeCanvas() {
                const dpr = Math.min(window.devicePixelRatio || 1, 2);
                this.width = window.innerWidth;
                this.height = window.innerHeight;
                this.canvas.width = Math.floor(this.width * dpr);
                this.canvas.height = Math.floor(this.height * dpr);
                this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            }

            bindEvents() {
                window.addEventListener('resize', () => this.resizeCanvas());

                document.querySelectorAll('.ship-card').forEach(card => {
                    card.addEventListener('click', () => {
                        this.audio.init();
                        document.querySelectorAll('.ship-card').forEach(c => c.classList.remove('selected'));
                        card.classList.add('selected');
                        this.selectedShipId = card.dataset.ship;
                        this.audio.playXpPickup();
                    });
                });

                window.addEventListener('keydown', (e) => {
                    const code = e.code;
                    this.keys[code] = true;

                    if ((code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') && this.state === 'PLAYING') {
                        e.preventDefault();
                        this.triggerPhaseDash();
                    }
                    if (code === 'KeyP' || code === 'Escape') {
                        if (this.state === 'PLAYING') this.pauseGame();
                        else if (this.state === 'PAUSED') this.resumeGame();
                    }
                    if (code === 'KeyM') this.toggleSfx();

                    if (this.state === 'UPGRADE') {
                        if (code === 'Digit1' || code === 'Numpad1') this.selectUpgradeByIndex(0);
                        if (code === 'Digit2' || code === 'Numpad2') this.selectUpgradeByIndex(1);
                        if (code === 'Digit3' || code === 'Numpad3') this.selectUpgradeByIndex(2);
                    }
                });

                window.addEventListener('keyup', (e) => { this.keys[e.code] = false; });

                this.canvas.addEventListener('mousemove', (e) => {
                    this.pointer.x = e.clientX;
                    this.pointer.y = e.clientY;
                    this.pointer.active = true;
                    this.pointer.mouseMovedRecently = true;
                    this.pointer.isTouch = false;
                });

                this.canvas.addEventListener('mousedown', (e) => {
                    this.audio.init();
                    if (e.button === 2 && this.state === 'PLAYING') {
                        e.preventDefault();
                        this.triggerPhaseDash();
                    } else if (e.button === 0) {
                        this.pointer.x = e.clientX;
                        this.pointer.y = e.clientY;
                        this.pointer.active = true;
                    }
                });

                window.addEventListener('contextmenu', (e) => { if (this.state === 'PLAYING') e.preventDefault(); });

                this.canvas.addEventListener('touchstart', (e) => {
                    this.audio.init();
                    if (e.touches.length > 0) {
                        const t = e.touches[0];
                        this.pointer.x = t.clientX;
                        this.pointer.y = t.clientY;
                        this.pointer.active = true;
                        this.pointer.isTouch = true;
                        const now = performance.now();
                        if (now - this.pointer.lastTapTime < 280 && this.state === 'PLAYING') {
                            this.triggerPhaseDash();
                        }
                        this.pointer.lastTapTime = now;
                    }
                }, { passive: false });

                this.canvas.addEventListener('touchmove', (e) => {
                    if (e.touches.length > 0) {
                        e.preventDefault();
                        const t = e.touches[0];
                        this.pointer.x = t.clientX;
                        this.pointer.y = t.clientY;
                        this.pointer.active = true;
                        this.pointer.isTouch = true;
                    }
                }, { passive: false });

                this.canvas.addEventListener('touchend', () => { if (this.pointer.isTouch) this.pointer.active = false; });

                document.getElementById('btnStartGame').addEventListener('click', () => { this.audio.init(); this.startNewGame(); });
                document.getElementById('btnPlayAgain').addEventListener('click', () => { this.audio.init(); this.startNewGame(); });
                document.getElementById('btnChangeShip').addEventListener('click', () => {
                    document.getElementById('gameOverOverlay').classList.add('hidden');
                    document.getElementById('titleOverlay').classList.remove('hidden');
                    this.state = 'TITLE';
                });
                document.getElementById('btnPause').addEventListener('click', () => { if (this.state === 'PLAYING') this.pauseGame(); });
                document.getElementById('btnResume').addEventListener('click', () => this.resumeGame());
                document.getElementById('btnRestartFromPause').addEventListener('click', () => {
                    document.getElementById('pauseOverlay').classList.add('hidden');
                    document.getElementById('hudContainer').classList.add('hidden');
                    document.getElementById('dashHudContainer').classList.add('hidden');
                    document.getElementById('titleOverlay').classList.remove('hidden');
                    this.state = 'TITLE';
                });
                document.getElementById('btnMute').addEventListener('click', () => { this.audio.init(); this.toggleSfx(); });
                document.getElementById('btnMusicToggle').addEventListener('click', () => {
                    this.audio.init();
                    this.audio.musicMuted = !this.audio.musicMuted;
                    document.getElementById('btnMusicToggle').classList.toggle('opacity-40', this.audio.musicMuted);
                });
                document.getElementById('btnDashAction').addEventListener('click', (e) => {
                    e.stopPropagation();
                    this.audio.init();
                    if (this.state === 'PLAYING') this.triggerPhaseDash();
                });
            }

            toggleSfx() {
                this.audio.sfxMuted = !this.audio.sfxMuted;
                document.getElementById('iconSoundOn').classList.toggle('hidden', this.audio.sfxMuted);
                document.getElementById('iconSoundOff').classList.toggle('hidden', !this.audio.sfxMuted);
            }

            startHangarPreviews() {
                const configs = [
                    { id: 'previewViper', type: 'viper', color: '#22d3ee' },
                    { id: 'previewTitan', type: 'titan', color: '#fbbf24' },
                    { id: 'previewSpectre', type: 'spectre', color: '#e879f9' }
                ];
                const animatePreviews = (ts) => {
                    if (this.state === 'TITLE') {
                        const t = ts * 0.002;
                        configs.forEach((cfg, idx) => {
                            const c = document.getElementById(cfg.id);
                            if (!c) return;
                            const ctx = c.getContext('2d');
                            ctx.clearRect(0, 0, c.width, c.height);
                            ctx.save();
                            ctx.translate(c.width / 2, c.height / 2 + Math.sin(t + idx) * 4);
                            ctx.rotate(Math.sin(t * 0.7 + idx) * 0.14);
                            ctx.fillStyle = cfg.color;
                            ctx.globalAlpha = 0.65 + Math.sin(t * 6) * 0.25;
                            ctx.beginPath();
                            ctx.arc(-18, 0, 7 + Math.sin(t * 9) * 2, 0, Math.PI * 2);
                            ctx.fill();
                            ctx.globalAlpha = 1;
                            this.drawShipGeometry(ctx, cfg.type, cfg.color);
                            ctx.restore();
                        });
                    }
                    requestAnimationFrame(animatePreviews);
                };
                requestAnimationFrame(animatePreviews);
            }

            startNewGame() {
                this.resetWorld();
                this.state = 'PLAYING';
                document.getElementById('titleOverlay').classList.add('hidden');
                document.getElementById('gameOverOverlay').classList.add('hidden');
                document.getElementById('pauseOverlay').classList.add('hidden');
                document.getElementById('upgradeOverlay').classList.add('hidden');
                document.getElementById('bossHud').classList.add('hidden');
                document.getElementById('hudContainer').classList.remove('hidden');
                document.getElementById('dashHudContainer').classList.remove('hidden');
                document.getElementById('hudShipBadge').textContent = this.player.shipName;
                this.pointer.x = this.width / 2;
                this.pointer.y = this.height / 2;
                this.pointer.active = false;
                for (let i = 0; i < 6; i++) this.spawnEnemy('swarmer');
                this.updateHud();
            }

            pauseGame() {
                if (this.state !== 'PLAYING') return;
                this.state = 'PAUSED';
                this.renderPauseInventory();
                document.getElementById('pauseOverlay').classList.remove('hidden');
            }

            renderPauseInventory() {
                const grid = document.getElementById('pauseInventoryGrid');
                grid.innerHTML = '';
                const p = this.player;
                let anyInstalled = false;
                UPGRADE_POOL.forEach(upg => {
                    const lvl = p.upgrades[upg.id];
                    if (lvl > 0) {
                        anyInstalled = true;
                        const isEvolved = lvl >= upg.maxLevel && upg.maxLevel === 5;
                        const card = document.createElement('div');
                        card.className = \`rounded-xl p-2.5 border \${isEvolved ? 'border-amber-400 bg-amber-500/15' : 'border-slate-700 bg-slate-900/80'}\`;
                        card.innerHTML = \`
                            <div class="flex items-center justify-between text-xs font-bold">
                                <span class="text-white truncate">\${isEvolved ? upg.evolvedIcon : upg.icon} \${isEvolved ? upg.evolvedName : upg.name}</span>
                                <span class="\${isEvolved ? 'text-amber-300' : 'text-cyan-300'} ml-1">\${isEvolved ? 'MAX' : 'Lv.' + lvl}</span>
                            </div>
                        \`;
                        grid.appendChild(card);
                    }
                });
                if (!anyInstalled) {
                    grid.innerHTML = \`<div class="col-span-2 text-center text-xs text-slate-400 py-4">No modules installed yet. Collect cyan XP shards to evolve!</div>\`;
                }
            }

            resumeGame() {
                if (this.state !== 'PAUSED') return;
                this.state = 'PLAYING';
                this.lastTimestamp = 0;
                document.getElementById('pauseOverlay').classList.add('hidden');
            }

            triggerPhaseDash() {
                const p = this.player;
                if (p.dashCharges <= 0) return;
                p.dashCharges--;
                p.dashActiveTimer = 0.25;
                p.invulnTimer = 0.6;

                let dirX = Math.cos(p.angle);
                let dirY = Math.sin(p.angle);
                const mag = Math.hypot(p.vx, p.vy);
                if (mag > 25) {
                    dirX = p.vx / mag;
                    dirY = p.vy / mag;
                }

                this.checkCloseCallGraze();

                if (p.shipId === 'spectre') {
                    const blinkDist = 210;
                    const startX = p.x;
                    const startY = p.y;
                    p.x = Math.max(24, Math.min(this.width - 24, p.x + dirX * blinkDist));
                    p.y = Math.max(24, Math.min(this.height - 24, p.y + dirY * blinkDist));
                    this.lightningArcs.push({ x1: startX, y1: startY, x2: p.x, y2: p.y, life: 0.26, color: '#e879f9' });
                    this.spawnParticles(startX, startY, '#e879f9', 18, 220);
                    this.spawnParticles(p.x, p.y, '#e879f9', 22, 260);
                    this.audio.playZap();
                } else {
                    p.vx = dirX * 960;
                    p.vy = dirY * 960;
                }

                const empRadius = p.shipId === 'titan' ? 240 : 195;
                this.shockwaves.push({ x: p.x, y: p.y, radius: 15, maxRadius: empRadius, color: p.color, alpha: 1, lineWidth: 5 });
                this.addScreenShake(9, 0.22);
                this.audio.playDash();

                this.enemies.forEach(enemy => {
                    const dx = enemy.x - p.x;
                    const dy = enemy.y - p.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < empRadius + enemy.radius && dist > 0.01) {
                        if (p.shipId === 'titan') {
                            const pull = enemy.isBoss ? 120 : 480;
                            enemy.vx -= (dx / dist) * pull;
                            enemy.vy -= (dy / dist) * pull;
                            this.damageEnemy(enemy, 32 + this.level * 4, '#fbbf24', true);
                        } else {
                            const push = enemy.isBoss ? 140 : 540;
                            enemy.vx += (dx / dist) * push;
                            enemy.vy += (dy / dist) * push;
                            this.damageEnemy(enemy, 20 + this.level * 3, p.color, false);
                        }
                        if (p.shipId === 'spectre') {
                            this.triggerChainLightning(enemy, 24 + this.level * 3, 2);
                        }
                    }
                });

                this.enemyBullets = this.enemyBullets.filter(b => Math.hypot(b.x - p.x, b.y - p.y) > empRadius);
            }

            checkCloseCallGraze() {
                const p = this.player;
                let grazed = false;
                for (const e of this.enemies) {
                    if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius + 52) { grazed = true; break; }
                }
                if (!grazed) {
                    for (const b of this.enemyBullets) {
                        if (Math.hypot(b.x - p.x, b.y - p.y) < b.radius + p.radius + 45) { grazed = true; break; }
                    }
                }
                if (grazed) {
                    this.slowMoTimer = 0.35;
                    this.score += 500;
                    p.dashChargeTimer += p.dashChargeDuration * 0.5;
                    this.audio.playGraze();
                    this.spawnFloatingText(p.x, p.y - 34, '⚡ CLOSE CALL! +500', '#fde047', 15);
                }
            }

            findNearestEnemy() {
                let nearest = null;
                let minDist = Infinity;
                for (const e of this.enemies) {
                    const d = Math.hypot(e.x - this.player.x, e.y - this.player.y);
                    if (d < minDist) { minDist = d; nearest = e; }
                }
                return nearest;
            }

            firePlayerWeapons() {
                const p = this.player;
                const nearest = this.findNearestEnemy();
                const usingKeyboard = this.keys['KeyW'] || this.keys['ArrowUp'] || this.keys['KeyS'] || this.keys['ArrowDown'] || this.keys['KeyA'] || this.keys['ArrowLeft'] || this.keys['KeyD'] || this.keys['ArrowRight'];
                let baseAngle;
                if (usingKeyboard && this.pointer.mouseMovedRecently) {
                    baseAngle = Math.atan2(this.pointer.y - p.y, this.pointer.x - p.x);
                } else if (nearest) {
                    baseAngle = Math.atan2(nearest.y - p.y, nearest.x - p.x);
                } else {
                    baseAngle = p.angle;
                }

                const speed = 740 * (1 + p.upgrades.overclock * 0.16);
                const baseDamage = (24 + this.level * 2.8) * p.damageMult;

                if (p.upgrades.multishot >= 5) {
                    p.helixAngle += 0.55;
                    for (let k = 0; k < 4; k++) {
                        const a = baseAngle + Math.sin(p.helixAngle + k * 1.57) * 0.42;
                        this.spawnPlayerBullet(p.x, p.y, a, speed * 1.15, baseDamage * 0.85, true, false);
                    }
                    this.audio.playLaser(p.shipId, p.upgrades.overclock);
                    return;
                }

                const extraBolts = p.upgrades.multishot;
                if (p.shipId === 'titan') {
                    const count = 5 + extraBolts;
                    const spread = 0.095;
                    for (let i = 0; i < count; i++) {
                        const a = baseAngle + (i - (count - 1) / 2) * spread + (Math.random() * 0.04 - 0.02);
                        this.spawnPlayerBullet(p.x, p.y, a, speed * 0.9, baseDamage, false, false);
                    }
                } else if (p.shipId === 'spectre') {
                    const count = 1 + extraBolts;
                    const spread = 0.14;
                    for (let i = 0; i < count; i++) {
                        const a = baseAngle + (i - (count - 1) / 2) * spread;
                        this.spawnPlayerBullet(p.x, p.y, a, speed * 0.95, baseDamage, false, true);
                    }
                } else {
                    const count = 2 + extraBolts;
                    const spread = 0.085;
                    for (let i = 0; i < count; i++) {
                        const a = baseAngle + (i - (count - 1) / 2) * spread;
                        this.spawnPlayerBullet(p.x, p.y, a, speed, baseDamage * 0.72, false, false);
                    }
                }
                this.audio.playLaser(p.shipId, p.upgrades.overclock);
            }

            spawnPlayerBullet(x, y, angle, speed, damage, piercing, homing) {
                const p = this.player;
                this.bullets.push({
                    x: x + Math.cos(angle) * 18, y: y + Math.sin(angle) * 18,
                    vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
                    speed, radius: piercing ? 5.5 : 4.5, damage, life: 1.45,
                    piercing, homing,
                    color: p.upgrades.cryo > 0 ? '#7dd3fc' : p.color,
                    cryoLevel: p.upgrades.cryo, lightningLevel: p.upgrades.lightning, hitSet: new Set()
                });
            }

            spawnEnemy(forcedType = null) {
                const margin = 48;
                const side = Math.floor(Math.random() * 4);
                let x, y;
                if (side === 0) { x = Math.random() * this.width; y = -margin; }
                else if (side === 1) { x = this.width + margin; y = Math.random() * this.height; }
                else if (side === 2) { x = Math.random() * this.width; y = this.height + margin; }
                else { x = -margin; y = Math.random() * this.height; }

                let type = forcedType;
                if (!type) {
                    const r = Math.random();
                    if (this.elapsedTime < 18) type = r < 0.84 ? 'swarmer' : 'brute';
                    else if (this.elapsedTime < 45) {
                        if (r < 0.50) type = 'swarmer';
                        else if (r < 0.74) type = 'brute';
                        else if (r < 0.90) type = 'lancer';
                        else type = 'minelayer';
                    } else {
                        if (r < 0.42) type = 'swarmer';
                        else if (r < 0.64) type = 'brute';
                        else if (r < 0.80) type = 'lancer';
                        else if (r < 0.91) type = 'minelayer';
                        else type = 'weaver';
                    }
                }

                const scale = 1 + (this.elapsedTime / 60) * 0.48;
                if (type === 'swarmer') {
                    this.enemies.push({ type: 'swarmer', x, y, vx: 0, vy: 0, angle: 0, radius: 13, hp: Math.round(28 * scale), maxHp: Math.round(28 * scale), speed: 170 + Math.min(95, this.elapsedTime * 0.7), damage: 12, xpValue: 18, scoreValue: 100, color: '#f43f5e', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0, wobblePhase: Math.random() * Math.PI * 2 });
                } else if (type === 'brute') {
                    this.enemies.push({ type: 'brute', x, y, vx: 0, vy: 0, angle: 0, radius: 23, hp: Math.round(115 * scale), maxHp: Math.round(115 * scale), speed: 84 + Math.min(40, this.elapsedTime * 0.3), damage: 22, xpValue: 50, scoreValue: 280, color: '#f59e0b', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0 });
                } else if (type === 'minihex') {
                    this.enemies.push({ type: 'minihex', x, y, vx: (Math.random() * 2 - 1) * 180, vy: (Math.random() * 2 - 1) * 180, angle: 0, radius: 11, hp: Math.round(24 * scale), maxHp: Math.round(24 * scale), speed: 195, damage: 10, xpValue: 12, scoreValue: 80, color: '#fbbf24', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0 });
                } else if (type === 'lancer') {
                    this.enemies.push({ type: 'lancer', x, y, vx: 0, vy: 0, angle: 0, radius: 16, hp: Math.round(62 * scale), maxHp: Math.round(62 * scale), speed: 135, damage: 18, xpValue: 38, scoreValue: 220, color: '#a855f7', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0, aiState: 'APPROACH', stateTimer: 1.5, dashDirX: 0, dashDirY: 0 });
                } else if (type === 'minelayer') {
                    this.enemies.push({ type: 'minelayer', x, y, vx: 0, vy: 0, angle: 0, radius: 19, hp: Math.round(80 * scale), maxHp: Math.round(80 * scale), speed: 105, damage: 15, xpValue: 44, scoreValue: 250, color: '#fb923c', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0, mineTimer: 2.2 });
                } else if (type === 'weaver') {
                    this.enemies.push({ type: 'weaver', x, y, vx: 0, vy: 0, angle: 0, radius: 18, hp: Math.round(75 * scale), maxHp: Math.round(75 * scale), speed: 95, damage: 14, xpValue: 46, scoreValue: 260, color: '#2dd4bf', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0, tetherTimer: 3.5 });
                }
            }

            spawnChronoStalker() {
                const fromLeft = Math.random() < 0.5;
                const x = fromLeft ? -35 : this.width + 35;
                const y = 100 + Math.random() * (this.height - 200);
                const vx = fromLeft ? 210 : -210;
                this.enemies.push({ type: 'goblin', x, y, vx, vy: 0, angle: fromLeft ? 0 : Math.PI, radius: 18, hp: 160 + this.level * 35, maxHp: 160 + this.level * 35, speed: 210, damage: 0, xpValue: 140, scoreValue: 1500, color: '#fde047', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0, trailDropTimer: 0.25 });
                this.spawnFloatingText(this.width / 2, 115, '✨ GOLDEN CHRONO-STALKER DETECTED!', '#fde047', 15);
                this.audio.playLevelUp(false);
            }

            spawnWarpBeacon() {
                const margin = 130;
                const x = margin + Math.random() * Math.max(100, this.width - margin * 2);
                const y = margin + Math.random() * Math.max(100, this.height - margin * 2);
                const rewards = ['MAGNET', 'ORBITAL_STRIKE', 'UPGRADE_CRATE'];
                const reward = rewards[Math.floor(Math.random() * rewards.length)];
                this.beacons.push({ x, y, radius: 75, progress: 0, maxProgress: 3.0, reward, life: 24 });
                this.spawnFloatingText(x, y - 85, '📡 WARP SUPPLY BEACON', '#38bdf8', 13);
            }

            spawnBossDreadnought() {
                this.bossCount++;
                const bossNames = ['OMEGA HYDRA', 'VOID LEVIATHAN', 'CHRONO WARDEN', 'SOLAR COLOSSUS'];
                const name = \`\${bossNames[(this.bossCount - 1) % bossNames.length]} MK-\${this.bossCount}\`;
                const bossHp = Math.round(2400 * Math.pow(1.48, this.bossCount - 1));
                const boss = {
                    type: 'boss', isBoss: true, name, x: this.width / 2, y: -80, vx: 0, vy: 0, angle: Math.PI / 2,
                    radius: 48, hp: bossHp, maxHp: bossHp, speed: 62, damage: 32, xpValue: 320, scoreValue: 3500 * this.bossCount,
                    color: '#fb7185', chillTimer: 0, frozenTimer: 0, burnTimer: 0, hitFlash: 0,
                    attackTimer: 2.0, attackPattern: 0, laserAngle: 0, laserActiveTimer: 0, shieldAngle: 0, shieldCount: Math.min(6, 2 + this.bossCount)
                };
                this.enemies.push(boss);
                this.activeBoss = boss;
                document.getElementById('bossName').textContent = boss.name;
                document.getElementById('bossHud').classList.remove('hidden');
                this.updateBossHud();
                this.addScreenShake(14, 0.5);
                this.audio.playExplosion(2.2);
                this.spawnFloatingText(this.width / 2, 135, \`⚠️ \${boss.name} INBOUND ⚠️\`, '#fb7185', 18);
            }

            updateBossHud() {
                if (!this.activeBoss || this.activeBoss.hp <= 0) {
                    document.getElementById('bossHud').classList.add('hidden');
                    this.activeBoss = null;
                    return;
                }
                const pct = Math.max(0, (this.activeBoss.hp / this.activeBoss.maxHp) * 100);
                document.getElementById('bossHpBar').style.width = \`\${pct}%\`;
                document.getElementById('bossHpText').textContent = \`\${Math.ceil(this.activeBoss.hp)} / \${this.activeBoss.maxHp}\`;
            }

            damageEnemy(enemy, amount, color = '#38bdf8', showPopup = true) {
                if (enemy.hp <= 0) return;
                enemy.hp -= amount;
                enemy.hitFlash = 0.07;
                if (showPopup) {
                    const isCrit = amount > 48;
                    this.spawnFloatingText(
                        enemy.x + (Math.random() * 16 - 8),
                        enemy.y - enemy.radius,
                        isCrit ? \`\${Math.round(amount)}!\` : Math.round(amount).toString(),
                        isCrit ? '#fde047' : color,
                        isCrit ? 15 : 12
                    );
                }
                if (enemy.isBoss) this.updateBossHud();
                if (enemy.hp <= 0) this.handleEnemyDestroyed(enemy);
            }

            triggerChainLightning(sourceEnemy, baseDamage, jumps) {
                let current = sourceEnemy;
                const visited = new Set([sourceEnemy]);
                const arcDamage = baseDamage * 0.7;
                for (let j = 0; j < jumps; j++) {
                    let nextTarget = null;
                    let closestDist = 185;
                    for (const cand of this.enemies) {
                        if (cand.hp > 0 && !visited.has(cand)) {
                            const d = Math.hypot(cand.x - current.x, cand.y - current.y);
                            if (d < closestDist) { closestDist = d; nextTarget = cand; }
                        }
                    }
                    if (!nextTarget) break;
                    visited.add(nextTarget);
                    this.lightningArcs.push({ x1: current.x, y1: current.y, x2: nextTarget.x, y2: nextTarget.y, life: 0.16, color: '#fde047' });
                    this.damageEnemy(nextTarget, arcDamage, '#fde047', true);
                    current = nextTarget;
                }
                if (visited.size > 1) this.audio.playZap();
            }

            handleEnemyDestroyed(enemy) {
                this.kills++;
                this.comboTimer = this.comboMaxTime;
                this.combo = Math.min(50, this.combo + 1);
                if (this.combo > this.maxCombo) this.maxCombo = this.combo;

                if (this.combo >= 25 && !this.overdriveFever) {
                    this.overdriveFever = true;
                    this.audio.playLevelUp(true);
                    this.flashColor = '#fbbf24';
                    this.flashAlpha = 0.35;
                    this.spawnFloatingText(this.player.x, this.player.y - 42, '🔥 OVERDRIVE FEVER! 🔥', '#fbbf24', 18);
                }

                const gainedScore = Math.round(enemy.scoreValue * (1 + (this.combo - 1) * 0.12));
                this.score += gainedScore;

                if (enemy.type === 'brute') {
                    for (let m = 0; m < 3; m++) {
                        this.spawnEnemy('minihex');
                        const mh = this.enemies[this.enemies.length - 1];
                        mh.x = enemy.x + (Math.random() * 20 - 10);
                        mh.y = enemy.y + (Math.random() * 20 - 10);
                    }
                }

                if (this.player.upgrades.cryo >= 5 && enemy.chillTimer > 0) {
                    for (let s = 0; s < 6; s++) {
                        const a = (s * Math.PI * 2) / 6;
                        this.spawnPlayerBullet(enemy.x, enemy.y, a, 620, 32 + this.level * 3, true, false);
                    }
                }

                if (enemy.isBoss) { this.hitStopTimer = 0.08; this.slowMoTimer = 0.55; }
                else if (enemy.type === 'brute' || enemy.type === 'goblin') { this.hitStopTimer = 0.025; }

                const blastSize = enemy.isBoss ? 2.6 : (enemy.type === 'brute' ? 1.4 : 0.9);
                this.spawnParticles(enemy.x, enemy.y, enemy.color, enemy.isBoss ? 65 : 16, enemy.isBoss ? 380 : 220);
                this.shockwaves.push({ x: enemy.x, y: enemy.y, radius: 8, maxRadius: enemy.radius * 2.6, color: enemy.color, alpha: 0.85, lineWidth: 3 });
                this.addScreenShake(enemy.isBoss ? 20 : (enemy.type === 'brute' ? 6 : 3), enemy.isBoss ? 0.55 : 0.14);
                this.audio.playExplosion(blastSize);

                const feverMult = this.overdriveFever ? 2 : 1;
                const shardCount = (enemy.isBoss ? 14 : (enemy.type === 'brute' ? 3 : 1)) * feverMult;
                const xpPerShard = Math.ceil(enemy.xpValue / (enemy.isBoss ? 14 : (enemy.type === 'brute' ? 3 : 1)));

                for (let i = 0; i < shardCount; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const dist = Math.random() * 24;
                    this.pickups.push({
                        kind: 'xp', x: enemy.x + Math.cos(a) * dist, y: enemy.y + Math.sin(a) * dist,
                        vx: Math.cos(a) * 80, vy: Math.sin(a) * 80, value: xpPerShard, radius: 6,
                        color: this.overdriveFever ? '#fbbf24' : '#22d3ee', bobPhase: Math.random() * Math.PI * 2
                    });
                }

                if (enemy.isBoss || enemy.type === 'goblin') {
                    this.pickups.push({ kind: 'chest', x: enemy.x, y: enemy.y, vx: 0, vy: 0, radius: 16, color: '#fbbf24', bobPhase: 0 });
                    if (enemy.isBoss) this.updateBossHud();
                } else {
                    const dropRoll = Math.random();
                    if (dropRoll < 0.045) this.pickups.push({ kind: 'heart', x: enemy.x, y: enemy.y, vx: 0, vy: 0, radius: 10, color: '#10b981', bobPhase: 0 });
                    else if (dropRoll < 0.068) this.pickups.push({ kind: 'magnet', x: enemy.x, y: enemy.y, vx: 0, vy: 0, radius: 11, color: '#c084fc', bobPhase: 0 });
                }
            }

            gainXp(amount) {
                const bonusMult = 1 + this.player.upgrades.magnet * 0.15;
                this.xp += Math.round(amount * bonusMult);
                this.audio.playXpPickup();
                if (this.xp >= this.xpToNext) {
                    this.xp -= this.xpToNext;
                    this.level++;
                    this.xpToNext = Math.round(this.xpToNext * 1.28 + 25);
                    this.openUpgradeSelection('SYSTEM EVOLUTION READY');
                }
            }

            openUpgradeSelection(bannerText = 'SYSTEM EVOLUTION READY') {
                this.state = 'UPGRADE';
                this.audio.playLevelUp(false);
                const available = UPGRADE_POOL.filter(u => this.player.upgrades[u.id] < u.maxLevel);
                const pool = available.length >= 3 ? available : UPGRADE_POOL;
                const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
                this.currentUpgradeChoices = shuffled;

                document.getElementById('upgradeBannerTag').textContent = bannerText;
                const container = document.getElementById('upgradeCardsContainer');
                container.innerHTML = '';

                shuffled.forEach((upg, idx) => {
                    const currentLvl = this.player.upgrades[upg.id];
                    const nextLvl = currentLvl + 1;
                    const isEvolution = nextLvl === upg.maxLevel && upg.maxLevel === 5;
                    const rarityClass = isEvolution ? 'rarity-overdrive' : (upg.rarity === 'Epic' ? 'rarity-epic' : (upg.rarity === 'Rare' ? 'rarity-rare' : 'rarity-common'));
                    const badgeColor = isEvolution
                        ? 'text-amber-300 bg-rose-500/30 border-amber-400'
                        : (upg.rarity === 'Epic' ? 'text-amber-300 bg-amber-500/20 border-amber-400/50'
                            : (upg.rarity === 'Rare' ? 'text-purple-300 bg-purple-500/20 border-purple-400/40'
                                : 'text-cyan-300 bg-cyan-500/20 border-cyan-400/40'));

                    const card = document.createElement('button');
                    card.className = \`upgrade-card glass-panel \${rarityClass} rounded-2xl p-5 text-left flex flex-col justify-between cursor-pointer relative overflow-hidden\`;
                    card.innerHTML = \`
                        <div>
                            <div class="flex items-center justify-between mb-3">
                                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border \${badgeColor}">
                                    \${isEvolution ? '★ OVERDRIVE EVOLUTION ★' : upg.rarity}
                                </span>
                                <span class="text-xs font-bold text-slate-400">[\${idx + 1}]</span>
                            </div>
                            <div class="text-3xl mb-2">\${isEvolution ? upg.evolvedIcon : upg.icon}</div>
                            <h3 class="font-display text-lg font-extrabold text-white mb-1">\${isEvolution ? upg.evolvedName : upg.name}</h3>
                            <div class="text-xs font-bold \${isEvolution ? 'text-amber-300' : 'text-cyan-300'} mb-3">Rank \${currentLvl} → Rank \${nextLvl}</div>
                            <p class="text-xs text-slate-200 leading-relaxed">\${upg.desc(nextLvl)}</p>
                        </div>
                        <div class="mt-5 pt-3 border-t border-slate-700/60 flex items-center justify-between text-xs font-bold \${isEvolution ? 'text-amber-300' : 'text-cyan-300'}">
                            <span>\${isEvolution ? 'EVOLVE WEAPON' : 'INSTALL MODULE'}</span>
                            <span>→</span>
                        </div>
                    \`;
                    card.addEventListener('click', () => this.selectUpgradeByIndex(idx));
                    container.appendChild(card);
                });

                document.getElementById('upgradeOverlay').classList.remove('hidden');
            }

            selectUpgradeByIndex(index) {
                if (this.state !== 'UPGRADE' || !this.currentUpgradeChoices || !this.currentUpgradeChoices[index]) return;
                const chosen = this.currentUpgradeChoices[index];
                const p = this.player;
                p.upgrades[chosen.id]++;
                const isEvolution = p.upgrades[chosen.id] === chosen.maxLevel && chosen.maxLevel === 5;

                if (chosen.id === 'hull') {
                    p.maxHp += 25;
                    p.hp = Math.min(p.maxHp, p.hp + Math.round(p.maxHp * 0.35));
                    this.spawnFloatingText(p.x, p.y - 26, '+MAX HULL & REPAIR', '#10b981', 15);
                } else if (isEvolution) {
                    this.audio.playLevelUp(true);
                    this.flashColor = '#fbbf24';
                    this.flashAlpha = 0.32;
                    this.spawnFloatingText(p.x, p.y - 30, \`★ \${chosen.evolvedName} EVOLVED! ★\`, '#fbbf24', 17);
                } else {
                    this.spawnFloatingText(p.x, p.y - 26, \`\${chosen.name.toUpperCase()} UP!\`, '#22d3ee', 15);
                }

                this.shockwaves.push({ x: p.x, y: p.y, radius: 10, maxRadius: 175, color: isEvolution ? '#fbbf24' : '#38bdf8', alpha: 0.95, lineWidth: 4 });
                document.getElementById('upgradeOverlay').classList.add('hidden');
                this.state = 'PLAYING';
                this.lastTimestamp = 0;
                this.updateHud();
            }

            update(rawDt) {
                this.audio.updateSequencer(this.state === 'PLAYING', this.overdriveFever);
                if (this.state !== 'PLAYING') return;
                if (this.hitStopTimer > 0) { this.hitStopTimer -= rawDt; return; }
                if (this.slowMoTimer > 0) { this.slowMoTimer -= rawDt; this.timeScale = 0.45; }
                else { this.timeScale = 1.0; }

                const dt = rawDt * this.timeScale;
                this.elapsedTime += dt;

                if (this.combo > 1) {
                    this.comboTimer -= dt;
                    if (this.comboTimer <= 0) { this.combo = 1; this.overdriveFever = false; }
                }

                if (this.shakeTime > 0) this.shakeTime -= rawDt;
                if (this.flashAlpha > 0) this.flashAlpha = Math.max(0, this.flashAlpha - rawDt * 2.4);

                if (this.elapsedTime >= this.nextBossTime) { this.nextBossTime += 60; this.spawnBossDreadnought(); }

                this.beaconSpawnTimer -= dt;
                if (this.beaconSpawnTimer <= 0 && this.beacons.length === 0) { this.beaconSpawnTimer = 28; this.spawnWarpBeacon(); }

                this.goblinSpawnTimer -= dt;
                if (this.goblinSpawnTimer <= 0) { this.goblinSpawnTimer = 34 + Math.random() * 10; this.spawnChronoStalker(); }

                const spawnInterval = Math.max(0.22, 1.1 - (this.elapsedTime / 90));
                this.spawnTimer -= dt;
                if (this.spawnTimer <= 0) {
                    this.spawnTimer = spawnInterval;
                    const batch = this.elapsedTime > 70 ? 2 : 1;
                    for (let i = 0; i < batch; i++) {
                        if (this.enemies.length < 90) this.spawnEnemy();
                    }
                }

                this.updatePlayer(dt);
                this.updateBullets(dt);
                this.updateEnemies(dt);
                this.updateInteractiveHazardsAndBeacons(dt);
                this.updatePickups(dt);
                this.updateEffects(dt);
                this.updateHud();
            }

            updatePlayer(dt) {
                const p = this.player;
                if (p.dashCharges < p.maxDashCharges) {
                    p.dashChargeTimer += dt;
                    if (p.dashChargeTimer >= p.dashChargeDuration) { p.dashChargeTimer = 0; p.dashCharges++; }
                }
                if (p.dashActiveTimer > 0) {
                    p.dashActiveTimer = Math.max(0, p.dashActiveTimer - dt);
                    if (p.shipId === 'viper') this.plasmaZones.push({ x: p.x, y: p.y, radius: 26, life: 2.2, damage: 35 + this.level * 5 });
                }
                if (p.invulnTimer > 0) p.invulnTimer = Math.max(0, p.invulnTimer - dt);
                if (p.upgrades.hull > 0 && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + p.upgrades.hull * 0.9 * dt);

                let moveX = 0, moveY = 0;
                if (this.keys['KeyW'] || this.keys['ArrowUp']) moveY -= 1;
                if (this.keys['KeyS'] || this.keys['ArrowDown']) moveY += 1;
                if (this.keys['KeyA'] || this.keys['ArrowLeft']) moveX -= 1;
                if (this.keys['KeyD'] || this.keys['ArrowRight']) moveX += 1;

                const feverSpeedMult = this.overdriveFever ? 1.25 : 1.0;
                const maxSpeed = p.baseSpeed * (1 + p.upgrades.magnet * 0.1) * feverSpeedMult;

                if (moveX !== 0 || moveY !== 0) {
                    this.pointer.active = false;
                    const len = Math.hypot(moveX, moveY);
                    p.vx += ((moveX / len) * maxSpeed - p.vx) * Math.min(1, dt * 11);
                    p.vy += ((moveY / len) * maxSpeed - p.vy) * Math.min(1, dt * 11);
                } else if (this.pointer.active) {
                    const dx = this.pointer.x - p.x;
                    const dy = this.pointer.y - p.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist > 8) {
                        const factor = Math.min(1, dist / 95);
                        p.vx += ((dx / dist) * maxSpeed * factor - p.vx) * Math.min(1, dt * 12);
                        p.vy += ((dy / dist) * maxSpeed * factor - p.vy) * Math.min(1, dt * 12);
                    } else { p.vx *= Math.pow(0.04, dt); p.vy *= Math.pow(0.04, dt); }
                } else { p.vx *= Math.pow(0.05, dt); p.vy *= Math.pow(0.05, dt); }

                p.x = Math.max(22, Math.min(this.width - 22, p.x + p.vx * dt));
                p.y = Math.max(22, Math.min(this.height - 22, p.y + p.vy * dt));

                const nearest = this.findNearestEnemy();
                if (Math.hypot(p.vx, p.vy) > 45) p.angle = this.lerpAngle(p.angle, Math.atan2(p.vy, p.vx), dt * 14);
                else if (nearest) p.angle = this.lerpAngle(p.angle, Math.atan2(nearest.y - p.y, nearest.x - p.x), dt * 10);

                p.trail.push({ x: p.x, y: p.y, alpha: 0.8 });
                if (p.trail.length > 16) p.trail.shift();
                p.trail.forEach(t => t.alpha -= dt * 2.8);

                if (p.dashActiveTimer > 0) p.afterimages.push({ x: p.x, y: p.y, angle: p.angle, alpha: 0.65 });
                for (let i = p.afterimages.length - 1; i >= 0; i--) {
                    p.afterimages[i].alpha -= dt * 2.6;
                    if (p.afterimages[i].alpha <= 0) p.afterimages.splice(i, 1);
                }

                const feverFireMult = this.overdriveFever ? 1.35 : 1.0;
                const fireInterval = p.baseFireInterval / ((1 + p.upgrades.overclock * 0.24) * feverFireMult);
                p.fireTimer -= dt;
                if (p.fireTimer <= 0 && this.enemies.length > 0) {
                    p.fireTimer = fireInterval;
                    this.firePlayerWeapons();
                }

                if (p.upgrades.lightning >= 5) {
                    p.teslaTimer -= dt;
                    if (p.teslaTimer <= 0 && this.enemies.length > 0) {
                        p.teslaTimer = 0.45;
                        const target = this.findNearestEnemy();
                        if (target && Math.hypot(target.x - p.x, target.y - p.y) < 340) {
                            this.lightningArcs.push({ x1: p.x, y1: p.y, x2: target.x, y2: target.y, life: 0.18, color: '#fde047' });
                            this.damageEnemy(target, 34 + this.level * 4, '#fde047', true);
                            this.triggerChainLightning(target, 34 + this.level * 4, 4);
                        }
                    }
                }

                if (p.upgrades.novapulse > 0) {
                    const interval = Math.max(2.0, 4.2 - p.upgrades.novapulse * 0.4);
                    p.novaTimer += dt;
                    if (p.novaTimer >= interval) {
                        p.novaTimer = 0;
                        const isSupernova = p.upgrades.novapulse >= 5;
                        const radius = isSupernova ? 280 : (175 + p.upgrades.novapulse * 28);
                        const dmg = isSupernova ? (75 + this.level * 8) : (35 + p.upgrades.novapulse * 18);
                        this.shockwaves.push({ x: p.x, y: p.y, radius: 12, maxRadius: radius, color: isSupernova ? '#f43f5e' : '#fbbf24', alpha: 0.95, lineWidth: isSupernova ? 6 : 4 });
                        this.audio.playZap();
                        this.enemies.forEach(e => {
                            const d = Math.hypot(e.x - p.x, e.y - p.y);
                            if (d < radius + e.radius) {
                                this.damageEnemy(e, dmg, isSupernova ? '#f43f5e' : '#fbbf24', true);
                                if (!e.isBoss && d > 1) {
                                    const dir = isSupernova ? -340 : 260;
                                    e.vx += ((e.x - p.x) / d) * dir;
                                    e.vy += ((e.y - p.y) / d) * dir;
                                }
                            }
                        });
                    }
                }

                if (p.upgrades.orbital > 0) {
                    const isSolar = p.upgrades.orbital >= 5;
                    p.orbitalAngle += dt * (isSolar ? 4.8 : (3.2 + p.upgrades.orbital * 0.35));
                    const orbitRadius = isSolar ? 76 : 64;
                    const count = p.upgrades.orbital;
                    for (let b = 0; b < count; b++) {
                        const theta = p.orbitalAngle + (b * Math.PI * 2) / count;
                        const bx = p.x + Math.cos(theta) * orbitRadius;
                        const by = p.y + Math.sin(theta) * orbitRadius;
                        const bladeHitR = isSolar ? 18 : 11;
                        for (const e of this.enemies) {
                            if (e.hp > 0 && Math.hypot(e.x - bx, e.y - by) < e.radius + bladeHitR) {
                                this.damageEnemy(e, (isSolar ? 95 : 48 + this.level * 5) * dt * 5, isSolar ? '#fb923c' : '#c084fc', false);
                                this.spawnParticles(bx, by, isSolar ? '#fb923c' : '#c084fc', 1, 95);
                            }
                        }
                        if (isSolar) {
                            for (let ebIdx = this.enemyBullets.length - 1; ebIdx >= 0; ebIdx--) {
                                const eb = this.enemyBullets[ebIdx];
                                if (Math.hypot(eb.x - bx, eb.y - by) < eb.radius + bladeHitR) {
                                    this.spawnParticles(eb.x, eb.y, '#fbbf24', 5, 110);
                                    this.enemyBullets.splice(ebIdx, 1);
                                }
                            }
                        }
                    }
                }
            }

            updateBullets(dt) {
                for (let i = this.bullets.length - 1; i >= 0; i--) {
                    const b = this.bullets[i];
                    if (b.homing && this.enemies.length > 0) {
                        let target = null, bestD = 320;
                        for (const e of this.enemies) {
                            if (e.hp > 0 && !b.hitSet.has(e)) {
                                const d = Math.hypot(e.x - b.x, e.y - b.y);
                                if (d < bestD) { bestD = d; target = e; }
                            }
                        }
                        if (target) {
                            const desiredA = Math.atan2(target.y - b.y, target.x - b.x);
                            const currA = Math.atan2(b.vy, b.vx);
                            const nextA = this.lerpAngle(currA, desiredA, dt * 9);
                            b.vx = Math.cos(nextA) * b.speed;
                            b.vy = Math.sin(nextA) * b.speed;
                        }
                    }
                    b.x += b.vx * dt;
                    b.y += b.vy * dt;
                    b.life -= dt;
                    if (b.life <= 0 || b.x < -60 || b.x > this.width + 60 || b.y < -60 || b.y > this.height + 60) {
                        this.bullets.splice(i, 1);
                        continue;
                    }
                    let hitMine = false;
                    for (let m = this.mines.length - 1; m >= 0; m--) {
                        const mine = this.mines[m];
                        if (Math.hypot(mine.x - b.x, mine.y - b.y) < mine.radius + b.radius) {
                            this.detonateMine(mine);
                            this.mines.splice(m, 1);
                            hitMine = true;
                            break;
                        }
                    }
                    if (hitMine && !b.piercing) { this.bullets.splice(i, 1); continue; }

                    let removeBullet = false;
                    for (let j = 0; j < this.enemies.length; j++) {
                        const e = this.enemies[j];
                        if (e.hp <= 0 || b.hitSet.has(e)) continue;
                        if (Math.hypot(e.x - b.x, e.y - b.y) < e.radius + b.radius) {
                            b.hitSet.add(e);
                            if (b.cryoLevel > 0) e.chillTimer = Math.max(e.chillTimer, 1.8 + b.cryoLevel * 0.4);
                            this.damageEnemy(e, b.damage, b.color, true);
                            this.spawnParticles(b.x, b.y, b.color, 5, 130);
                            if (b.lightningLevel > 0) this.triggerChainLightning(e, b.damage, b.lightningLevel);
                            if (!b.piercing) { removeBullet = true; break; }
                        }
                    }
                    if (removeBullet) this.bullets.splice(i, 1);
                }

                for (let i = this.enemyBullets.length - 1; i >= 0; i--) {
                    const eb = this.enemyBullets[i];
                    eb.x += eb.vx * dt;
                    eb.y += eb.vy * dt;
                    eb.life -= dt;
                    if (eb.life <= 0) { this.enemyBullets.splice(i, 1); continue; }
                    const p = this.player;
                    if (p.invulnTimer <= 0 && Math.hypot(eb.x - p.x, eb.y - p.y) < p.radius + eb.radius) {
                        this.damagePlayer(eb.damage);
                        this.enemyBullets.splice(i, 1);
                    }
                }
            }

            detonateMine(mine) {
                const blastR = 135;
                this.shockwaves.push({ x: mine.x, y: mine.y, radius: 10, maxRadius: blastR, color: '#fb923c', alpha: 1, lineWidth: 5 });
                this.spawnParticles(mine.x, mine.y, '#fb923c', 28, 280);
                this.addScreenShake(10, 0.24);
                this.audio.playExplosion(1.6);
                this.enemies.forEach(e => {
                    if (Math.hypot(e.x - mine.x, e.y - mine.y) < blastR + e.radius) {
                        this.damageEnemy(e, 95 + this.level * 12, '#fb923c', true);
                    }
                });
            }

            updateEnemies(dt) {
                const p = this.player;
                for (let i = this.enemies.length - 1; i >= 0; i--) {
                    const e = this.enemies[i];
                    if (e.hp <= 0) { this.enemies.splice(i, 1); continue; }
                    if (e.hitFlash > 0) e.hitFlash -= dt;
                    if (e.chillTimer > 0) e.chillTimer -= dt;

                    const isFrozen = p.upgrades.cryo >= 5 && e.chillTimer > 0 && !e.isBoss;
                    const slowFactor = isFrozen ? 0.05 : (e.chillTimer > 0 ? Math.max(0.32, 1 - (0.25 + p.upgrades.cryo * 0.1)) : 1);

                    const dx = p.x - e.x;
                    const dy = p.y - e.y;
                    const dist = Math.max(0.01, Math.hypot(dx, dy));
                    const dirX = dx / dist;
                    const dirY = dy / dist;

                    if (e.type === 'goblin') {
                        e.trailDropTimer -= dt;
                        if (e.trailDropTimer <= 0) {
                            e.trailDropTimer = 0.25;
                            this.pickups.push({ kind: 'xp', x: e.x, y: e.y, vx: 0, vy: 0, value: 25, radius: 6, color: '#fde047', bobPhase: 0 });
                        }
                        if (e.x < -80 || e.x > this.width + 80) { this.enemies.splice(i, 1); continue; }
                    } else if (e.type === 'swarmer' || e.type === 'minihex') {
                        e.wobblePhase = (e.wobblePhase || 0) + dt * 7;
                        const perpX = -dirY * Math.sin(e.wobblePhase) * 0.32;
                        const perpY = dirX * Math.sin(e.wobblePhase) * 0.32;
                        const spd = e.speed * slowFactor;
                        e.vx += ((dirX + perpX) * spd - e.vx) * Math.min(1, dt * 6);
                        e.vy += ((dirY + perpY) * spd - e.vy) * Math.min(1, dt * 6);
                        e.angle = Math.atan2(e.vy, e.vx);
                    } else if (e.type === 'brute') {
                        const spd = e.speed * slowFactor;
                        e.vx += (dirX * spd - e.vx) * Math.min(1, dt * 4);
                        e.vy += (dirY * spd - e.vy) * Math.min(1, dt * 4);
                        e.angle += dt * 1.1 * slowFactor;
                    } else if (e.type === 'lancer') {
                        e.stateTimer -= dt * slowFactor;
                        if (e.aiState === 'APPROACH') {
                            const spd = e.speed * slowFactor;
                            e.vx += (dirX * spd - e.vx) * Math.min(1, dt * 5);
                            e.vy += (dirY * spd - e.vy) * Math.min(1, dt * 5);
                            e.angle = Math.atan2(dy, dx);
                            if (dist < 330 && e.stateTimer <= 0) {
                                e.aiState = 'TELEGRAPH'; e.stateTimer = 0.65; e.dashDirX = dirX; e.dashDirY = dirY; e.angle = Math.atan2(dirY, dirX);
                            }
                        } else if (e.aiState === 'TELEGRAPH') {
                            e.vx *= 0.85; e.vy *= 0.85;
                            if (e.stateTimer <= 0) { e.aiState = 'DASH'; e.stateTimer = 0.42; e.vx = e.dashDirX * 580 * slowFactor; e.vy = e.dashDirY * 580 * slowFactor; }
                        } else if (e.aiState === 'DASH') {
                            if (e.stateTimer <= 0) { e.aiState = 'APPROACH'; e.stateTimer = 2.1; }
                        }
                    } else if (e.type === 'minelayer') {
                        const spd = e.speed * slowFactor;
                        e.vx += (dirX * spd - e.vx) * Math.min(1, dt * 4);
                        e.vy += (dirY * spd - e.vy) * Math.min(1, dt * 4);
                        e.angle += dt * 1.5;
                        e.mineTimer -= dt * slowFactor;
                        if (e.mineTimer <= 0 && this.mines.length < 14) { e.mineTimer = 3.2; this.mines.push({ x: e.x, y: e.y, radius: 12, life: 16, pulse: 0 }); }
                    } else if (e.type === 'weaver') {
                        const spd = e.speed * slowFactor;
                        e.vx += (dirX * spd - e.vx) * Math.min(1, dt * 4);
                        e.vy += (dirY * spd - e.vy) * Math.min(1, dt * 4);
                        e.angle -= dt * 1.8;
                        e.tetherTimer -= dt * slowFactor;
                        if (e.tetherTimer <= 0 && this.gravityZones.length < 4) { e.tetherTimer = 5.5; this.gravityZones.push({ x: p.x, y: p.y, radius: 95, life: 4.5 }); }
                    } else if (e.type === 'boss') {
                        const targetY = Math.min(this.height * 0.3, Math.max(135, p.y - 160));
                        const bdx = p.x - e.x;
                        const bdy = targetY - e.y;
                        const bdist = Math.max(1, Math.hypot(bdx, bdy));
                        const spd = e.speed * slowFactor;
                        e.vx += ((bdx / bdist) * spd - e.vx) * Math.min(1, dt * 2.5);
                        e.vy += ((bdy / bdist) * spd - e.vy) * Math.min(1, dt * 2.5);
                        e.angle += dt * 0.55;
                        e.shieldAngle += dt * 2.2;
                        if (e.hp < e.maxHp * 0.55) e.laserAngle += dt * 0.85 * slowFactor;
                        e.attackTimer -= dt * slowFactor;
                        if (e.attackTimer <= 0) {
                            e.attackTimer = Math.max(1.3, 2.3 - this.bossCount * 0.15);
                            e.attackPattern = (e.attackPattern + 1) % 2;
                            const count = e.attackPattern === 0 ? 12 : 7;
                            const baseA = e.attackPattern === 0 ? e.angle : Math.atan2(p.y - e.y, p.x - e.x) - 0.45;
                            const stepA = e.attackPattern === 0 ? (Math.PI * 2) / count : 0.15;
                            for (let k = 0; k < count; k++) {
                                const a = baseA + k * stepA;
                                this.enemyBullets.push({ x: e.x + Math.cos(a) * (e.radius + 8), y: e.y + Math.sin(a) * (e.radius + 8), vx: Math.cos(a) * 245, vy: Math.sin(a) * 245, radius: 6, damage: 16, life: 4.5 });
                            }
                            this.audio.playZap();
                        }
                    }

                    if (!e.isBoss && e.type !== 'goblin') {
                        for (let j = i - 1; j >= Math.max(0, i - 10); j--) {
                            const other = this.enemies[j];
                            if (!other || other.isBoss || other.type === 'goblin') continue;
                            const sdx = e.x - other.x;
                            const sdy = e.y - other.y;
                            const sdist = Math.hypot(sdx, sdy);
                            const minSep = e.radius + other.radius + 4;
                            if (sdist > 0.01 && sdist < minSep) {
                                const push = (minSep - sdist) * 2.5 * dt;
                                e.vx += (sdx / sdist) * push * 35;
                                e.vy += (sdy / sdist) * push * 35;
                            }
                        }
                    }

                    e.x += e.vx * dt;
                    e.y += e.vy * dt;

                    if (e.damage > 0 && p.invulnTimer <= 0 && Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius - 3) {
                        this.damagePlayer(e.damage);
                        if (!e.isBoss) { e.vx = -dirX * 260; e.vy = -dirY * 260; }
                    }
                }
            }

            updateInteractiveHazardsAndBeacons(dt) {
                const p = this.player;
                for (let i = this.plasmaZones.length - 1; i >= 0; i--) {
                    const pz = this.plasmaZones[i];
                    pz.life -= dt;
                    if (pz.life <= 0) { this.plasmaZones.splice(i, 1); continue; }
                    for (const e of this.enemies) {
                        if (e.hp > 0 && Math.hypot(e.x - pz.x, e.y - pz.y) < e.radius + pz.radius) {
                            this.damageEnemy(e, pz.damage * dt * 2.5, '#22d3ee', false);
                        }
                    }
                }
                for (let i = this.mines.length - 1; i >= 0; i--) {
                    const m = this.mines[i];
                    m.pulse += dt * 6;
                    m.life -= dt;
                    if (m.life <= 0) { this.mines.splice(i, 1); continue; }
                    if (p.invulnTimer <= 0 && Math.hypot(m.x - p.x, m.y - p.y) < m.radius + p.radius + 4) {
                        this.detonateMine(m);
                        this.damagePlayer(20);
                        this.mines.splice(i, 1);
                    }
                }
                for (let i = this.gravityZones.length - 1; i >= 0; i--) {
                    const gz = this.gravityZones[i];
                    gz.life -= dt;
                    if (gz.life <= 0) { this.gravityZones.splice(i, 1); continue; }
                    if (Math.hypot(gz.x - p.x, gz.y - p.y) < gz.radius) {
                        p.vx *= Math.pow(0.25, dt);
                        p.vy *= Math.pow(0.25, dt);
                    }
                }
                for (let i = this.beacons.length - 1; i >= 0; i--) {
                    const b = this.beacons[i];
                    b.life -= dt;
                    if (b.life <= 0) { this.beacons.splice(i, 1); continue; }
                    if (Math.hypot(b.x - p.x, b.y - p.y) < b.radius) {
                        b.progress += dt;
                        if (b.progress >= b.maxProgress) { this.triggerBeaconReward(b); this.beacons.splice(i, 1); }
                    } else { b.progress = Math.max(0, b.progress - dt * 0.4); }
                }
            }

            triggerBeaconReward(beacon) {
                const p = this.player;
                this.audio.playLevelUp(true);
                this.shockwaves.push({ x: beacon.x, y: beacon.y, radius: 15, maxRadius: 260, color: '#38bdf8', alpha: 1, lineWidth: 5 });
                if (beacon.reward === 'MAGNET') {
                    this.pickups.forEach(item => item.superMagnetized = true);
                    this.spawnFloatingText(p.x, p.y - 34, '🌌 MEGA-MAGNET VACUUM!', '#c084fc', 17);
                } else if (beacon.reward === 'ORBITAL_STRIKE') {
                    this.spawnFloatingText(p.x, p.y - 34, '🛰️ ORBITAL LASER BARRAGE!', '#22d3ee', 17);
                    this.enemies.forEach(e => {
                        this.lightningArcs.push({ x1: e.x, y1: 0, x2: e.x, y2: e.y, life: 0.35, color: '#22d3ee' });
                        this.damageEnemy(e, 140 + this.level * 15, '#22d3ee', true);
                    });
                } else {
                    this.openUpgradeSelection('📡 WARP SUPPLY CRATE UNLOCKED');
                }
            }

            damagePlayer(amount) {
                const p = this.player;
                if (p.invulnTimer > 0) return;
                p.hp = Math.max(0, p.hp - amount);
                p.invulnTimer = 0.78;
                this.combo = 1;
                this.overdriveFever = false;
                this.flashColor = '#f43f5e';
                this.flashAlpha = 0.38;
                this.addScreenShake(12, 0.28);
                this.audio.playHit();
                this.spawnFloatingText(p.x, p.y - 22, \`-\${amount}\`, '#f43f5e', 16);
                if (p.hp <= 0) this.triggerGameOver();
            }

            updatePickups(dt) {
                const p = this.player;
                const magnetRadius = 120 * (1 + p.upgrades.magnet * 0.55);
                for (let i = this.pickups.length - 1; i >= 0; i--) {
                    const item = this.pickups[i];
                    item.bobPhase += dt * 5;
                    item.vx *= Math.pow(0.05, dt);
                    item.vy *= Math.pow(0.05, dt);
                    const dx = p.x - item.x;
                    const dy = p.y - item.y;
                    const dist = Math.hypot(dx, dy);
                    const effectiveR = item.superMagnetized ? 3500 : magnetRadius;
                    if (dist < effectiveR && dist > 0.01) {
                        const pullSpd = item.superMagnetized ? 740 : 460;
                        item.vx = (dx / dist) * pullSpd;
                        item.vy = (dy / dist) * pullSpd;
                    }
                    item.x += item.vx * dt;
                    item.y += item.vy * dt;
                    if (dist < p.radius + item.radius + 6) {
                        if (item.kind === 'xp') this.gainXp(item.value);
                        else if (item.kind === 'heart') {
                            const heal = Math.round(p.maxHp * 0.28);
                            p.hp = Math.min(p.maxHp, p.hp + heal);
                            this.audio.playLevelUp(false);
                            this.spawnFloatingText(p.x, p.y - 24, \`+\${heal} HULL\`, '#10b981', 15);
                        } else if (item.kind === 'magnet') {
                            this.pickups.forEach(other => other.superMagnetized = true);
                            this.audio.playZap();
                            this.spawnFloatingText(p.x, p.y - 24, 'SUPER MAGNET!', '#c084fc', 15);
                        } else if (item.kind === 'chest') {
                            this.pickups.splice(i, 1);
                            this.openUpgradeSelection('★ MEGA-UPGRADE CHEST ★');
                            return;
                        }
                        this.pickups.splice(i, 1);
                    }
                }
            }

            updateEffects(dt) {
                for (let i = this.particles.length - 1; i >= 0; i--) {
                    const pt = this.particles[i];
                    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
                    pt.vx *= Math.pow(0.15, dt); pt.vy *= Math.pow(0.15, dt);
                    pt.life -= dt;
                    if (pt.life <= 0) this.particles.splice(i, 1);
                }
                for (let i = this.shockwaves.length - 1; i >= 0; i--) {
                    const sw = this.shockwaves[i];
                    sw.radius += (sw.maxRadius - sw.radius) * Math.min(1, dt * 9);
                    sw.alpha -= dt * 2.4;
                    if (sw.alpha <= 0) this.shockwaves.splice(i, 1);
                }
                for (let i = this.lightningArcs.length - 1; i >= 0; i--) {
                    this.lightningArcs[i].life -= dt;
                    if (this.lightningArcs[i].life <= 0) this.lightningArcs.splice(i, 1);
                }
                for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
                    const ft = this.floatingTexts[i];
                    ft.y -= 38 * dt; ft.life -= dt;
                    if (ft.life <= 0) this.floatingTexts.splice(i, 1);
                }
            }

            triggerGameOver() {
                this.state = 'GAMEOVER';
                this.spawnParticles(this.player.x, this.player.y, this.player.color, 50, 350);
                this.spawnParticles(this.player.x, this.player.y, '#f43f5e', 45, 310);
                this.audio.playExplosion(2.3);
                const isNewRecord = this.score > this.highScore;
                if (isNewRecord) {
                    this.highScore = this.score;
                    localStorage.setItem('nova_drift_overdrive_best', this.highScore.toString());
                    document.getElementById('titleHighScore').textContent = this.highScore.toLocaleString();
                }
                document.getElementById('newRecordBadge').classList.toggle('hidden', !isNewRecord);
                document.getElementById('overScore').textContent = this.score.toLocaleString();
                document.getElementById('overHighScore').textContent = this.highScore.toLocaleString();
                document.getElementById('overTime').textContent = this.formatTime(this.elapsedTime);
                document.getElementById('overKills').textContent = this.kills.toLocaleString();
                document.getElementById('overMaxCombo').textContent = \`x\${this.maxCombo}\`;
                document.getElementById('overShipUsed').textContent = this.player.shipName;
                document.getElementById('hudContainer').classList.add('hidden');
                document.getElementById('dashHudContainer').classList.add('hidden');
                document.getElementById('gameOverOverlay').classList.remove('hidden');
            }

            render() {
                const ctx = this.ctx;
                ctx.fillStyle = '#050711';
                ctx.fillRect(0, 0, this.width, this.height);
                ctx.save();
                if (this.shakeTime > 0) ctx.translate((Math.random() * 2 - 1) * this.shakeIntensity, (Math.random() * 2 - 1) * this.shakeIntensity);
                this.renderBackdrop(ctx);
                if (this.state !== 'TITLE') {
                    this.renderZonesAndBeacons(ctx);
                    this.renderPickups(ctx);
                    this.renderEnemies(ctx);
                    this.renderBullets(ctx);
                    this.renderPlayer(ctx);
                    this.renderEffects(ctx);
                }
                if (this.flashAlpha > 0) {
                    ctx.fillStyle = this.flashColor;
                    ctx.globalAlpha = this.flashAlpha;
                    ctx.fillRect(0, 0, this.width, this.height);
                    ctx.globalAlpha = 1;
                }
                ctx.restore();
            }

            renderBackdrop(ctx) {
                const p = this.player;
                for (const neb of this.nebulae) {
                    const nx = neb.x * this.width - (p.x - this.width / 2) * 0.05;
                    const ny = neb.y * this.height - (p.y - this.height / 2) * 0.05;
                    const grad = ctx.createRadialGradient(nx, ny, 10, nx, ny, neb.r);
                    grad.addColorStop(0, neb.color);
                    grad.addColorStop(1, 'transparent');
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(nx, ny, neb.r, 0, Math.PI * 2);
                    ctx.fill();
                }
                const gridSize = 68;
                const offsetX = (-(p.x - this.width / 2) * 0.14) % gridSize;
                const offsetY = (-(p.y - this.height / 2) * 0.14) % gridSize;
                ctx.strokeStyle = this.overdriveFever ? 'rgba(251, 191, 36, 0.075)' : 'rgba(34, 211, 238, 0.042)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                for (let x = offsetX; x < this.width; x += gridSize) { ctx.moveTo(x, 0); ctx.lineTo(x, this.height); }
                for (let y = offsetY; y < this.height; y += gridSize) { ctx.moveTo(0, y); ctx.lineTo(this.width, y); }
                ctx.stroke();

                for (const s of this.stars) {
                    const sx = ((s.x - p.x * s.speed) % this.width + this.width) % this.width;
                    const sy = ((s.y - p.y * s.speed) % this.height + this.height) % this.height;
                    ctx.fillStyle = s.color;
                    ctx.globalAlpha = s.alpha;
                    ctx.beginPath();
                    ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
                    ctx.fill();
                }
                ctx.globalAlpha = 1;
            }

            renderZonesAndBeacons(ctx) {
                for (const pz of this.plasmaZones) {
                    ctx.save();
                    ctx.fillStyle = \`rgba(34, 211, 238, \${Math.min(0.45, pz.life * 0.25)})\`;
                    ctx.beginPath();
                    ctx.arc(pz.x, pz.y, pz.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
                for (const gz of this.gravityZones) {
                    ctx.save();
                    ctx.strokeStyle = 'rgba(45, 212, 191, 0.55)';
                    ctx.fillStyle = 'rgba(45, 212, 191, 0.1)';
                    ctx.setLineDash([6, 6]);
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(gz.x, gz.y, gz.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.restore();
                }
                for (const b of this.beacons) {
                    ctx.save();
                    ctx.translate(b.x, b.y);
                    ctx.strokeStyle = '#38bdf8';
                    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, b.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    const ratio = b.progress / b.maxProgress;
                    if (ratio > 0) {
                        ctx.strokeStyle = '#fbbf24';
                        ctx.lineWidth = 5;
                        ctx.beginPath();
                        ctx.arc(0, 0, b.radius - 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
                        ctx.stroke();
                    }
                    ctx.fillStyle = '#e0f2fe';
                    ctx.font = '700 10px "JetBrains Mono", monospace';
                    ctx.textAlign = 'center';
                    ctx.fillText('SUPPLY BEACON', 0, 4);
                    ctx.restore();
                }
                for (const m of this.mines) {
                    const scale = 1 + Math.sin(m.pulse) * 0.16;
                    ctx.save();
                    ctx.translate(m.x, m.y);
                    ctx.scale(scale, scale);
                    ctx.strokeStyle = '#fb923c';
                    ctx.fillStyle = 'rgba(251, 146, 60, 0.25)';
                    ctx.lineWidth = 2;
                    ctx.beginPath();
                    ctx.arc(0, 0, m.radius, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.stroke();
                    ctx.fillStyle = '#fef08a';
                    ctx.beginPath();
                    ctx.arc(0, 0, 4, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.restore();
                }
            }

            renderPlayer(ctx) {
                const p = this.player;
                if (p.hp <= 0) return;
                if (p.trail.length > 1) {
                    for (let i = 1; i < p.trail.length; i++) {
                        const t0 = p.trail[i - 1], t1 = p.trail[i];
                        if (t1.alpha <= 0) continue;
                        ctx.strokeStyle = this.overdriveFever ? \`rgba(251, 191, 36, \${t1.alpha * 0.65})\` : \`\${p.color}88\`;
                        ctx.lineWidth = (i / p.trail.length) * 8;
                        ctx.lineCap = 'round';
                        ctx.beginPath();
                        ctx.moveTo(t0.x, t0.y);
                        ctx.lineTo(t1.x, t1.y);
                        ctx.stroke();
                    }
                }
                if (this.overdriveFever) {
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.strokeStyle = '#fbbf24';
                    ctx.shadowColor = '#f43f5e';
                    ctx.shadowBlur = 22;
                    ctx.lineWidth = 2.5;
                    ctx.beginPath();
                    ctx.arc(0, 0, 32 + Math.sin(performance.now() * 0.015) * 3, 0, Math.PI * 2);
                    ctx.stroke();
                    ctx.restore();
                }
                if (p.upgrades.orbital > 0) {
                    const isSolar = p.upgrades.orbital >= 5;
                    const orbitR = isSolar ? 76 : 64;
                    const count = p.upgrades.orbital;
                    ctx.save();
                    ctx.globalCompositeOperation = 'lighter';
                    for (let b = 0; b < count; b++) {
                        const theta = p.orbitalAngle + (b * Math.PI * 2) / count;
                        const bx = p.x + Math.cos(theta) * orbitR;
                        const by = p.y + Math.sin(theta) * orbitR;
                        ctx.fillStyle = isSolar ? '#fb923c' : '#c084fc';
                        ctx.shadowColor = isSolar ? '#f97316' : '#c084fc';
                        ctx.shadowBlur = 16;
                        ctx.beginPath();
                        ctx.arc(bx, by, isSolar ? 13 : 7.5, 0, Math.PI * 2);
                        ctx.fill();
                        ctx.fillStyle = '#ffffff';
                        ctx.beginPath();
                        ctx.arc(bx, by, isSolar ? 5 : 3, 0, Math.PI * 2);
                        ctx.fill();
                    }
                    ctx.restore();
                }
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                if (p.invulnTimer > 0 && Math.floor(p.invulnTimer * 20) % 2 === 0) ctx.globalAlpha = 0.55;
                const flameLen = 13 + Math.random() * 10;
                ctx.fillStyle = this.overdriveFever ? '#fbbf24' : p.color;
                ctx.beginPath();
                ctx.moveTo(-12, -5);
                ctx.lineTo(-12 - flameLen, 0);
                ctx.lineTo(-12, 5);
                ctx.closePath();
                ctx.fill();
                this.drawShipGeometry(ctx, p.shipId, this.overdriveFever ? '#fde047' : p.color);
                ctx.restore();
            }

            drawShipGeometry(ctx, shipId, color) {
                ctx.shadowColor = color;
                ctx.shadowBlur = 16;
                ctx.fillStyle = '#0f172a';
                ctx.strokeStyle = color;
                ctx.lineWidth = 2.4;
                if (shipId === 'titan') {
                    ctx.beginPath();
                    ctx.moveTo(20, -6); ctx.lineTo(14, -15); ctx.lineTo(-14, -16); ctx.lineTo(-10, 0);
                    ctx.lineTo(-14, 16); ctx.lineTo(14, 15); ctx.lineTo(20, 6); ctx.lineTo(8, 0);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                } else if (shipId === 'spectre') {
                    ctx.beginPath();
                    ctx.moveTo(22, 0); ctx.lineTo(4, -17); ctx.lineTo(-14, -9); ctx.lineTo(-8, 0);
                    ctx.lineTo(-14, 9); ctx.lineTo(4, 17);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                } else {
                    ctx.beginPath();
                    ctx.moveTo(20, 0); ctx.lineTo(-13, -13); ctx.lineTo(-8, 0); ctx.lineTo(-13, 13);
                    ctx.closePath(); ctx.fill(); ctx.stroke();
                }
                ctx.fillStyle = '#f8fafc';
                ctx.beginPath();
                ctx.arc(3, 0, 3.2, 0, Math.PI * 2);
                ctx.fill();
            }

            renderEnemies(ctx) {
                for (const e of this.enemies) {
                    ctx.save();
                    ctx.translate(e.x, e.y);
                    const mainColor = e.hitFlash > 0 ? '#ffffff' : (e.chillTimer > 0 ? '#7dd3fc' : e.color);
                    ctx.strokeStyle = mainColor;
                    ctx.shadowColor = mainColor;
                    ctx.shadowBlur = e.isBoss ? 24 : 12;
                    ctx.lineWidth = e.isBoss ? 3.5 : 2.2;
                    ctx.fillStyle = 'rgba(10, 14, 28, 0.88)';
                    if (e.type === 'swarmer' || e.type === 'minihex') {
                        ctx.rotate(e.angle);
                        ctx.beginPath();
                        ctx.moveTo(e.radius + 3, 0); ctx.lineTo(-e.radius, -e.radius * 0.85);
                        ctx.lineTo(-e.radius * 0.55, 0); ctx.lineTo(-e.radius, e.radius * 0.85);
                        ctx.closePath(); ctx.fill(); ctx.stroke();
                    } else if (e.type === 'brute') {
                        ctx.rotate(e.angle); this.drawPolygon(ctx, 6, e.radius); ctx.fill(); ctx.stroke();
                    } else if (e.type === 'lancer') {
                        if (e.aiState === 'TELEGRAPH') {
                            ctx.save();
                            ctx.strokeStyle = 'rgba(216, 180, 254, 0.8)';
                            ctx.setLineDash([8, 6]);
                            ctx.lineWidth = 2;
                            ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(e.dashDirX * 360, e.dashDirY * 360); ctx.stroke();
                            ctx.restore();
                        }
                        ctx.rotate(e.angle);
                        ctx.beginPath();
                        ctx.moveTo(e.radius + 6, 0); ctx.lineTo(0, -e.radius * 0.75);
                        ctx.lineTo(-e.radius - 4, 0); ctx.lineTo(0, e.radius * 0.75);
                        ctx.closePath(); ctx.fill(); ctx.stroke();
                    } else if (e.type === 'minelayer' || e.type === 'weaver') {
                        ctx.rotate(e.angle); this.drawPolygon(ctx, 5, e.radius); ctx.fill(); ctx.stroke();
                    } else if (e.type === 'goblin') {
                        ctx.rotate(Math.sin(performance.now() * 0.01) * 0.3);
                        this.drawPolygon(ctx, 4, e.radius + 3);
                        ctx.fillStyle = 'rgba(253, 224, 71, 0.25)'; ctx.fill(); ctx.stroke();
                    } else if (e.type === 'boss') {
                        ctx.save(); ctx.rotate(e.angle);
                        this.drawPolygon(ctx, 8, e.radius); ctx.fill(); ctx.stroke();
                        this.drawPolygon(ctx, 4, e.radius * 0.52); ctx.stroke();
                        ctx.restore();
                        for (let s = 0; s < e.shieldCount; s++) {
                            const sa = e.shieldAngle + (s * Math.PI * 2) / e.shieldCount;
                            ctx.fillStyle = '#fbbf24';
                            ctx.beginPath();
                            ctx.arc(Math.cos(sa) * (e.radius + 18), Math.sin(sa) * (e.radius + 18), 6, 0, Math.PI * 2);
                            ctx.fill();
                        }
                    }
                    ctx.restore();
                }
            }

            drawPolygon(ctx, sides, radius) {
                ctx.beginPath();
                for (let i = 0; i < sides; i++) {
                    const a = (i * Math.PI * 2) / sides;
                    const px = Math.cos(a) * radius, py = Math.sin(a) * radius;
                    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
                }
                ctx.closePath();
            }

            renderBullets(ctx) {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const b of this.bullets) {
                    ctx.strokeStyle = b.color; ctx.shadowColor = b.color; ctx.shadowBlur = 10;
                    ctx.lineWidth = b.piercing ? 4.5 : 3.5; ctx.lineCap = 'round';
                    ctx.beginPath(); ctx.moveTo(b.x - b.vx * 0.025, b.y - b.vy * 0.025); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
                for (const eb of this.enemyBullets) {
                    ctx.fillStyle = '#fb7185'; ctx.shadowColor = '#f43f5e'; ctx.shadowBlur = 12;
                    ctx.beginPath(); ctx.arc(eb.x, eb.y, eb.radius, 0, Math.PI * 2); ctx.fill();
                }
                ctx.restore();
            }

            renderPickups(ctx) {
                ctx.save();
                for (const item of this.pickups) {
                    const pulse = 1 + Math.sin(item.bobPhase) * 0.14;
                    ctx.save();
                    ctx.translate(item.x, item.y); ctx.scale(pulse, pulse);
                    ctx.shadowColor = item.color; ctx.shadowBlur = 12; ctx.fillStyle = item.color;
                    if (item.kind === 'xp') {
                        ctx.beginPath();
                        ctx.moveTo(0, -item.radius); ctx.lineTo(item.radius * 0.75, 0);
                        ctx.lineTo(0, item.radius); ctx.lineTo(-item.radius * 0.75, 0);
                        ctx.closePath(); ctx.fill();
                    } else if (item.kind === 'heart') {
                        ctx.fillRect(-3, -8, 6, 16); ctx.fillRect(-8, -3, 16, 6);
                    } else if (item.kind === 'magnet') {
                        ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 3;
                        ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
                    } else if (item.kind === 'chest') {
                        ctx.strokeStyle = '#fbbf24'; ctx.fillStyle = 'rgba(251, 191, 36, 0.28)'; ctx.lineWidth = 2.5;
                        ctx.fillRect(-13, -10, 26, 20); ctx.strokeRect(-13, -10, 26, 20);
                        ctx.fillStyle = '#fef08a'; ctx.fillRect(-3, -3, 6, 6);
                    }
                    ctx.restore();
                }
                ctx.restore();
            }

            renderEffects(ctx) {
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                for (const pt of this.particles) {
                    const alpha = Math.max(0, pt.life / pt.maxLife);
                    const r = Math.max(0, pt.size * alpha);
                    if (r <= 0) continue;
                    ctx.fillStyle = pt.color; ctx.globalAlpha = alpha;
                    ctx.beginPath(); ctx.arc(pt.x, pt.y, r, 0, Math.PI * 2); ctx.fill();
                }
                for (const sw of this.shockwaves) {
                    const r = Math.max(0, sw.radius);
                    if (r <= 0) continue;
                    ctx.strokeStyle = sw.color; ctx.globalAlpha = Math.max(0, sw.alpha); ctx.lineWidth = sw.lineWidth;
                    ctx.beginPath(); ctx.arc(sw.x, sw.y, r, 0, Math.PI * 2); ctx.stroke();
                }
                for (const arc of this.lightningArcs) {
                    ctx.strokeStyle = arc.color || '#fef08a'; ctx.shadowColor = arc.color || '#eab308'; ctx.shadowBlur = 12;
                    ctx.globalAlpha = Math.max(0, arc.life / 0.2); ctx.lineWidth = 2.5;
                    ctx.beginPath(); ctx.moveTo(arc.x1, arc.y1);
                    ctx.lineTo((arc.x1 + arc.x2) / 2 + (Math.random() * 24 - 12), (arc.y1 + arc.y2) / 2 + (Math.random() * 24 - 12));
                    ctx.lineTo(arc.x2, arc.y2); ctx.stroke();
                }
                ctx.restore();
                ctx.save();
                ctx.textAlign = 'center';
                for (const ft of this.floatingTexts) {
                    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
                    ctx.font = \`800 \${ft.size}px "JetBrains Mono", monospace\`;
                    ctx.fillStyle = ft.color;
                    ctx.fillText(ft.text, ft.x, ft.y);
                }
                ctx.restore();
            }

            spawnParticles(x, y, color, count, maxSpeed) {
                for (let i = 0; i < count; i++) {
                    const a = Math.random() * Math.PI * 2;
                    const spd = 35 + Math.random() * maxSpeed;
                    const life = 0.25 + Math.random() * 0.35;
                    this.particles.push({ x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, color, size: 2 + Math.random() * 3.2, life, maxLife: life });
                }
            }
            spawnFloatingText(x, y, text, color, size = 13) {
                this.floatingTexts.push({ x, y, text, color, size, life: 0.8, maxLife: 0.8 });
            }
            addScreenShake(intensity, duration) {
                this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
                this.shakeTime = Math.max(this.shakeTime, duration);
            }
            lerpAngle(a, b, t) {
                let diff = b - a;
                while (diff < -Math.PI) diff += Math.PI * 2;
                while (diff > Math.PI) diff -= Math.PI * 2;
                return a + diff * Math.min(1, t);
            }
            formatTime(seconds) {
                const mins = Math.floor(seconds / 60);
                const secs = Math.floor(seconds % 60);
                return \`\${mins.toString().padStart(2, '0')}:\${secs.toString().padStart(2, '0')}\`;
            }

            updateHud() {
                const p = this.player;
                document.getElementById('hudLevel').textContent = this.level;
                document.getElementById('hudXpText').textContent = \`\${this.xp} / \${this.xpToNext} XP\`;
                document.getElementById('hudXpBar').style.width = \`\${Math.min(100, (this.xp / this.xpToNext) * 100)}%\`;
                document.getElementById('hudHpBar').style.width = \`\${Math.max(0, (p.hp / p.maxHp) * 100)}%\`;
                document.getElementById('hudHpText').textContent = \`\${Math.ceil(p.hp)}/\${p.maxHp}\`;
                document.getElementById('hudTimer').textContent = this.formatTime(this.elapsedTime);
                document.getElementById('hudScore').textContent = this.score.toLocaleString();

                const comboBadge = document.getElementById('comboBadge');
                const comboLabel = document.getElementById('overdriveLabel');
                document.getElementById('hudCombo').textContent = \`x\${this.combo}\`;
                document.getElementById('hudComboBar').style.width = \`\${this.combo > 1 ? (this.comboTimer / this.comboMaxTime) * 100 : 0}%\`;

                if (this.overdriveFever) {
                    comboBadge.classList.add('overdrive-active');
                    comboLabel.textContent = 'OVERDRIVE';
                    comboLabel.className = 'text-[10px] text-amber-300 uppercase font-black tracking-wider';
                } else {
                    comboBadge.classList.remove('overdrive-active');
                    comboLabel.textContent = 'COMBO';
                    comboLabel.className = 'text-[10px] text-amber-300/85 uppercase font-extrabold';
                }

                document.getElementById('dashPip1').style.opacity = p.dashCharges >= 1 ? '1' : '0.25';
                document.getElementById('dashPip2').style.opacity = p.dashCharges >= 2 ? '1' : '0.25';
                document.getElementById('dashSubLabel').textContent = \`\${p.dashCharges} CHARGE\${p.dashCharges === 1 ? '' : 'S'}\`;
                const cdRatio = p.dashCharges === 0 ? (1 - p.dashChargeTimer / p.dashChargeDuration) : 0;
                document.getElementById('dashBtnCooldownOverlay').style.transform = \`scaleY(\${cdRatio})\`;
            }

            loop(timestamp) {
                if (!this.lastTimestamp) this.lastTimestamp = timestamp;
                const rawDt = Math.max(0, Math.min(0.05, (timestamp - this.lastTimestamp) / 1000));
                this.lastTimestamp = timestamp;
                this.update(rawDt);
                this.render();
                requestAnimationFrame((ts) => this.loop(ts));
            }
        }

        window.onload = function () {
            const game = new NovaDriftOverdrive();
            requestAnimationFrame((ts) => game.loop(ts));
        };
    <\/script>
</body>
</html>`;

function openMinigame() {
    if (document.getElementById('arcade-modal-overlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'arcade-modal-overlay';
    overlay.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#050711;display:flex;flex-direction:column;';

    const exitBtn = document.createElement('button');
    exitBtn.textContent = '✕ Back to accountsgg';
    exitBtn.style.cssText = 'position:fixed;bottom:18px;left:18px;z-index:100000;background:rgba(15,23,42,0.9);color:#f97316;border:1px solid #f97316;padding:10px 16px;border-radius:10px;font-weight:800;font-size:0.85rem;cursor:pointer;box-shadow:0 6px 20px rgba(0,0,0,0.65);';
    exitBtn.onmouseover = () => { exitBtn.style.background = '#f97316'; exitBtn.style.color = '#fff'; };
    exitBtn.onmouseout = () => { exitBtn.style.background = 'rgba(15,23,42,0.9)'; exitBtn.style.color = '#f97316'; };
    exitBtn.onclick = closeMinigame;

    const iframe = document.createElement('iframe');
    iframe.style.cssText = 'width:100%;height:100%;border:none;display:block;';
    iframe.srcdoc = NOVA_DRIFT_HTML;
    iframe.onload = () => {
        try { iframe.contentWindow.focus(); } catch (e) {}
    };

    overlay.appendChild(iframe);
    overlay.appendChild(exitBtn);
    document.body.appendChild(overlay);
    document.body.style.overflow = 'hidden';
}

function closeMinigame() {
    const overlay = document.getElementById('arcade-modal-overlay');
    if (overlay) overlay.remove();
    document.body.style.overflow = '';
}

function injectMinigameButtons() {
    // 1. Add Arcade button to top Navigation Bar
    const navLinks = document.querySelector('.nav-links');
    if (navLinks && !document.getElementById('nav-arcade-btn')) {
        const navBtn = document.createElement('button');
        navBtn.id = 'nav-arcade-btn';
        navBtn.type = 'button';
        navBtn.className = 'btn-secondary';
        navBtn.style.cssText = 'border-color:rgba(249,115,22,0.6);color:#fb923c;padding:0.55rem 1rem;';
        navBtn.textContent = '🎮 Play Minigame';
        navBtn.onclick = openMinigame;

        const authBtn = document.getElementById('nav-auth-btn');
        if (authBtn) navLinks.insertBefore(navBtn, authBtn);
        else navLinks.appendChild(navBtn);
    }

    // 2. Add Arcade launch banner button on the Hero screen
    const heroSection = document.querySelector('.hero');
    if (heroSection && !document.getElementById('hero-arcade-btn')) {
        const wrap = document.createElement('div');
        wrap.style.cssText = 'margin-top:1.25rem;';

        const heroBtn = document.createElement('button');
        heroBtn.id = 'hero-arcade-btn';
        heroBtn.type = 'button';
        heroBtn.className = 'btn-secondary';
        heroBtn.style.cssText = 'border-color:#f97316;color:#f4f4f5;background:rgba(249,115,22,0.14);padding:0.65rem 1.3rem;';
        heroBtn.textContent = '🕹️ Bored? Play Nova Drift: Overdrive';
        heroBtn.onclick = openMinigame;

        wrap.appendChild(heroBtn);
        heroSection.appendChild(wrap);
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectMinigameButtons);
} else {
    injectMinigameButtons();
}
