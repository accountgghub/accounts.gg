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

// --- 3. Navigation & Minigame Loader System ---
function navigate(viewId) {
    document.querySelectorAll('.view').forEach(view => {
        view.classList.remove('active');
    });
    document.getElementById(viewId).classList.add('active');

    const gameFrame = document.getElementById('minigame-frame');
    if (viewId === 'game-view') {
        if (gameFrame && !gameFrame.getAttribute('src')) {
            gameFrame.setAttribute('src', 'nova_drift_overdrive.html');
        }
        setTimeout(() => {
            if (gameFrame) gameFrame.focus();
        }, 120);
    } else {
        // Unload minigame when returning to store so music and CPU stop immediately
        if (gameFrame && gameFrame.getAttribute('src')) {
            gameFrame.removeAttribute('src');
        }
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
            <!-- Tactical Circuit Lines -->
            <path d="M0 35 H90 L110 55 H400" stroke="rgba(249,115,22,0.18)" stroke-width="1.5" fill="none"/>
            <path d="M0 145 H280 L305 120 H400" stroke="rgba(239,68,68,0.22)" stroke-width="1.5" fill="none"/>
            <circle cx="200" cy="82" r="38" fill="rgba(249,115,22,0.08)" stroke="url(#accentLine)" stroke-width="2"/>
            <!-- Digital Key Icon -->
            <circle cx="191" cy="82" r="9" fill="none" stroke="#f97316" stroke-width="2.5"/>
            <path d="M200 82 H218 M21
