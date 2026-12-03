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
    document.getElementById(viewId).classList.add('active');
    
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
            <!-- Tactical Circuit Lines -->
            <path d="M0 35 H90 L110 55 H400" stroke="rgba(249,115,22,0.18)" stroke-width="1.5" fill="none"/>
            <path d="M0 145 H280 L305 120 H400" stroke="rgba(239,68,68,0.22)" stroke-width="1.5" fill="none"/>
            <circle cx="200" cy="82" r="38" fill="rgba(249,115,22,0.08)" stroke="url(#accentLine)" stroke-width="2"/>
            <!-- Digital Key Icon -->
            <circle cx="191" cy="82" r="9" fill="none" stroke="#f97316" stroke-width="2.5"/>
            <path d="M200 82 H218 M212 82 V89 M218 82 V88" stroke="#ef4444" stroke-width="2.5" stroke-linecap="round"/>
            <!-- Platform Label -->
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
    btnElement.classList.add('active');
    renderListings();
}

function searchListings() {
    renderListings();
}

function renderListings() {
    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const grid = document.getElementById('listings-grid');
    const countBadge = document.getElementById('listing-count');
    const query = document.getElementById('search-input').value.toLowerCase().trim();
    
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

// Initial render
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

    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const msgList = document.getElementById('admin-messages-list');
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

    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const adminListingsList = document.getElementById('admin-listings-list');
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

function adminDeleteListing(listingId) {
    let listings = JSON.parse(localStorage.getItem('listings')) || [];
    listings = listings.filter(item => item.id !== listingId);
    localStorage.setItem('listings', JSON.stringify(listings));
    showToast("Listing removed from marketplace.");
    loadDashboardData();
}
