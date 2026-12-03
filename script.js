// --- 1. Database Initialization (Starts 100% Empty - No Fake Listings) ---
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

// --- 2. Navigation System ---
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

// --- 3. Real User Marketplace Rendering & Creation ---
function renderListings(filterText = '') {
    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const grid = document.getElementById('listings-grid');
    const countBadge = document.getElementById('listing-count');
    
    const query = filterText.toLowerCase().trim();
    const filtered = listings.filter(item => 
        item.title.toLowerCase().includes(query) ||
        item.platform.toLowerCase().includes(query) ||
        item.seller.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query)
    );

    countBadge.textContent = `${filtered.length} Active`;
    grid.innerHTML = "";

    if (filtered.length === 0) {
        grid.innerHTML = `
            <div class="empty-state">
                <h3>No game codes listed yet</h3>
                <p>Be the first seller on DropVault to post a digital video game code.</p>
                <button class="btn-primary" onclick="navigate('sell-view')">+ List First Game Code</button>
            </div>
        `;
        return;
    }

    filtered.slice().reverse().forEach(item => {
        const imageSrc = item.img ? item.img : 'assets/logo.png';
        const stripeBadge = item.stripeLink 
            ? `<span class="verified-tag">✓ Stripe Ready</span>` 
            : `<span class="verified-tag">Order Hold</span>`;

        grid.innerHTML += `
            <div class="card">
                <img src="${imageSrc}" alt="${item.title}" onerror="this.src='assets/logo.png'">
                <div class="card-content">
                    <div class="tag-row">
                        <span class="platform-tag">${item.platform}</span>
                        ${stripeBadge}
                    </div>
                    <div class="card-title">${item.title}</div>
                    <div class="card-desc">${item.desc}</div>
                    <div class="card-price">$${parseFloat(item.price).toFixed(2)}</div>
                    <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 4px;">Seller: ${item.seller}</div>
                    <button class="btn-primary w-100 mt-10" onclick="purchaseListing('${item.id}')">Buy with Stripe</button>
                </div>
            </div>
        `;
    });
}

function handleCreateListing(e) {
    e.preventDefault();
    
    const newListing = {
        id: 'CODE-' + Date.now().toString().slice(-5),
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

    // Clear form fields
    document.getElementById('sell-title').value = "";
    document.getElementById('sell-platform').value = "";
    document.getElementById('sell-price').value = "";
    document.getElementById('sell-user').value = "";
    document.getElementById('sell-stripe').value = "";
    document.getElementById('sell-img').value = "";
    document.getElementById('sell-desc').value = "";

    alert("Your game code listing is now live on DropVault!");
    navigate('home-view');
}

function searchListings() {
    const query = document.getElementById('search-input').value;
    renderListings(query);
}

// Logs order in Admin Dashboard and launches Stripe Payment Link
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
        status: hasStripe ? 'Redirected to Stripe Checkout' : 'Pending Stripe Link'
    });
    localStorage.setItem('orders', JSON.stringify(orders));

    if (hasStripe) {
        window.open(item.stripeLink, '_blank');
    } else {
        alert(`Order logged for "${item.title}" ($${item.price}).\n\nNo Stripe Payment Link was attached to this listing yet—add a https://buy.stripe.com/... link when creating a listing to launch Stripe Checkout.`);
    }
}

// Initial render
renderListings();

// --- 4. Admin Security Flow ---
function handleAdminCode(e) {
    e.preventDefault();
    const inputCode = document.getElementById('secret-code-input').value;
    const realCode = localStorage.getItem('adminCode');

    if (inputCode === realCode) {
        document.getElementById('secret-code-input').value = "";
        navigate('admin-auth-view');
    } else {
        alert("INCORRECT SECURITY CODE.");
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    navigate('admin-dashboard-view');
}

function changeAdminCode(e) {
    e.preventDefault();
    const newCode = document.getElementById('new-admin-code').value;
    localStorage.setItem('adminCode', newCode);
    alert('Secret admin code successfully changed!');
    document.getElementById('new-admin-code').value = "";
}

function logout() {
    alert("Logged out successfully.");
    navigate('home-view');
}

// --- 5. User Support / Messaging System ---
function sendMessage(e) {
    e.preventDefault();
    const username = document.getElementById('msg-user').value;
    const text = document.getElementById('msg-text').value;

    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    messages.push({ from: username, text: text, date: new Date().toLocaleDateString() });
    localStorage.setItem('messages', JSON.stringify(messages));

    alert("Your message has been sent to the admins securely.");
    document.getElementById('msg-user').value = "";
    document.getElementById('msg-text').value = "";
    navigate('home-view');
}

// --- 6. Admin Dashboard Loading & Moderation ---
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
                    <strong>${order.id}</strong> - ${order.item} <br>
                    <small>Seller: ${order.seller} | Status: ${order.status}</small>
                </li>
            `;
        });
    }

    const messages = JSON.parse(localStorage.getItem('messages')) || [];
    const msgList = document.getElementById('admin-messages-list');
    msgList.innerHTML = "";
    if (messages.length === 0) {
        msgList.innerHTML = "<li>No new messages.</li>";
    } else {
        messages.slice().reverse().forEach(msg => {
            msgList.innerHTML += `
                <li>
                    <div class="msg-author">${msg.from} (${msg.date})</div>
                    <div>${msg.text}</div>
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
                    <strong>${item.title}</strong> ($${item.price})<br>
                    <small>${item.platform} | Seller: ${item.seller}</small><br>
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
    loadDashboardData();
}
