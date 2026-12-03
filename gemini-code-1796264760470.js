// --- 1. Database Initialization (Using Browser LocalStorage) ---
function initDB() {
    if (!localStorage.getItem('adminCode')) {
        localStorage.setItem('adminCode', '0000'); // Default secret code
    }
    if (!localStorage.getItem('messages')) {
        localStorage.setItem('messages', JSON.stringify([]));
    }
    // Mock incoming orders
    if (!localStorage.getItem('orders')) {
        const mockOrders = [
            { id: '#ORD-001', item: 'Steam Family Share - Elden Ring', buyer: 'GamerX', status: 'Payment on Hold' },
            { id: '#ORD-002', item: 'Shared Account - Story Games Vol 2', buyer: 'RPG_Fan', status: 'Payment on Hold' }
        ];
        localStorage.setItem('orders', JSON.stringify(mockOrders));
    }
}
initDB();

// --- 2. Navigation System ---
function navigate(viewId) {
    // Hide all views
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    // Show target view
    document.getElementById(viewId).classList.add('active');
    
    // If going to dashboard, refresh the data
    if (viewId === 'admin-dashboard-view') {
        loadDashboardData();
    }
}

// --- 3. Marketplace Rendering (Mock Data) ---
const listings = [
    { title: "Steam Family Share - Survival Bundle", price: "$15.00", seller: "ProSeller99", img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=300&q=80" },
    { title: "Indie Games Shared Library Access", price: "$8.50", seller: "IndieDev", img: "https://images.unsplash.com/photo-1552820728-8b83bb6b773f?auto=format&fit=crop&w=300&q=80" },
    { title: "RPG Collection (Family Share)", price: "$20.00", seller: "RPG_Master", img: "https://images.unsplash.com/photo-1605901309584-818e25960b8f?auto=format&fit=crop&w=300&q=80" }
];

const grid = document.getElementById('listings-grid');
listings.forEach(item => {
    grid.innerHTML += `
        <div class="card">
            <img src="${item.img}" alt="Game Cover">
            <div class="card-content">
                <span class="verified-tag">✓ Verified Seller</span>
                <div class="card-title">${item.title}</div>
                <div class="card-price">${item.price}</div>
                <div style="color: var(--text-muted); font-size: 0.8rem; margin-top: 5px;">Seller: ${item.seller}</div>
                <button class="btn-primary w-100 mt-10" onclick="alert('Payment gateway is currently on hold. Please try again later.')">Purchase</button>
            </div>
        </div>
    `;
});

// --- 4. Admin Security Flow ---
function handleAdminCode(e) {
    e.preventDefault();
    const inputCode = document.getElementById('secret-code-input').value;
    const realCode = localStorage.getItem('adminCode');

    if (inputCode === realCode) {
        document.getElementById('secret-code-input').value = ""; // Clear input
        navigate('admin-auth-view'); // Proceed to secret interface
    } else {
        alert("INCORRECT SECURITY CODE.");
    }
}

function handleAdminLogin(e) {
    e.preventDefault();
    // In a real app, this would verify admin credentials. We will just log them in.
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

    const messages = JSON.parse(localStorage.getItem('messages'));
    messages.push({ from: username, text: text, date: new Date().toLocaleDateString() });
    localStorage.setItem('messages', JSON.stringify(messages));

    alert("Your message has been sent to the admins securely.");
    document.getElementById('msg-user').value = "";
    document.getElementById('msg-text').value = "";
    navigate('home-view');
}

// --- 6. Admin Dashboard Loading ---
function loadDashboardData() {
    // Load Orders
    const orders = JSON.parse(localStorage.getItem('orders'));
    const orderList = document.getElementById('admin-orders-list');
    orderList.innerHTML = "";
    orders.forEach(order => {
        orderList.innerHTML += `
            <li class="pending">
                <strong>${order.id}</strong> - ${order.item} <br>
                <small>Buyer: ${order.buyer} | Status: ${order.status}</small>
            </li>
        `;
    });

    // Load Messages
    const messages = JSON.parse(localStorage.getItem('messages'));
    const msgList = document.getElementById('admin-messages-list');
    msgList.innerHTML = "";
    
    if (messages.length === 0) {
        msgList.innerHTML = "<li>No new messages.</li>";
    } else {
        messages.reverse().forEach(msg => {
            msgList.innerHTML += `
                <li>
                    <div class="msg-author">${msg.from} (${msg.date})</div>
                    <div>${msg.text}</div>
                </li>
            `;
        });
    }
}