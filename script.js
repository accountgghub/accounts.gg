// --- 1. Database Initialization (Using Browser LocalStorage) ---
function initDB() {
    if (!localStorage.getItem('adminCode')) {
        localStorage.setItem('adminCode', '0000'); // Default secret code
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
                <h3>No listings available yet</h3>
                <p>Be the first seller on DropVault to post a shared game or gaming asset.</p>
                <button class="btn-primary" onclick="navigate('sell-view')">+ Create First Listing</button>
            </div>
        `;
        return;
    }

    filtered.slice().reverse().forEach(item => {
        const imageSrc = item.img ? item.img : 'assets/logo.png';
        grid.innerHTML += `
            <div class="card">
                <img src="${imageSrc}" alt="${item.title}" onerror="this.src='assets/logo.png'">
                <div class="card-content">
                    <div class="tag-row">
                        <span class="platform-tag">${item.platform}</span>
                        <span class="verified-tag">✓ Community Seller</span>
                    </div>
                    <div class="card-title">${item.title}</div>
                    <div class="card-desc">${item.desc}</div>
                    <div class="card-price">$${parseFloat(item.price).toFixed(2)}</div>
                    <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 4px;">Seller: ${item.seller}</div>
                    <button class="btn-primary w-100 mt-10" onclick="purchaseListing('${item.id}')">Purchase</button>
                </div>
            </div>
        `;
    });
}

function handleCreateListing(e) {
    e.preventDefault();
    
    const newListing = {
        id: 'LST-' + Date.now().toString().slice(-5),
        title: document.getElementById('sell-title').value.trim(),
        platform: document.getElementById('sell-platform').value,
        price: parseFloat(document.getElementById('sell-price').value).toFixed(2),
        seller: document.getElementById('sell-user').value.trim(),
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
    document.getElementById('sell-img').value = "";
    document.getElementById('sell-desc').value = "";

    alert("Your listing is now live on the DropVault marketplace!");
    navigate('home-view');
}

function searchListings() {
    const query = document.getElementById('search-input').value;
    renderListings(query);
}

// Creates a pending order for the Admin Dashboard while Stripe is on hold
function purchaseListing(listingId) {
    const listings = JSON.parse(localStorage.getItem('listings')) || [];
    const item = listings.find(l => l.id === listingId);
    if (!item) return;

    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push({
        id: '#ORD-' + Date.now().toString().slice(-4),
        item: `${item.title} ($${item.price})`,
        seller: item.seller,
        status: 'Payment on Hold (Awaiting Stripe)'
    });
    localStorage.setItem('orders', JSON.stringify(orders));

    alert(`Order reserved for "${item.title}" ($${item.price})!\n\nStripe checkout is currently on hold, so your order has been logged for admin review.`);
}

// Initial render when page opens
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
    // Load Incoming Orders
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

    // Load User Support Messages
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

    // Load Live Listings for Admin Moderation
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
