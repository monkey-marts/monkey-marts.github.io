// URL normalization
function normalizePath(path) {
    return path.replace(/\/+/g, '/').replace(/\/$/, '') || '/';
}
const originalPath = window.location.pathname;
const cleanPath = normalizePath(originalPath);
if (originalPath !== cleanPath) {
    window.history.replaceState(null, '', cleanPath + window.location.search + window.location.hash);
}

// List of valid paths (without trailing slash)
const rawPath = cleanPath.replace(/\.html$/, '');
const validPaths = [
    '/',
    '/mini-monkey-mart',
    '/idle-farming-business',
    '/holyday-city-tycoon',
    '/chicky-farm',
    '/jelly-bear-s-farm',
    '/cookie-clicker',
    '/perfect-hotel',
    '/digging-master',
    '/bloodmoney',
    '/papa-s-wingeria',
    '/brush-jjaemu',
    '/goo-goo-gaga-clicker',
    '/burger-clicker',
    '/favorites',
    '/404',
    '/404.html'
];
if (!validPaths.includes(rawPath)) {
    window.location.href = '/404.html';
}

document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-game-btn');
    const playerContainer = document.getElementById('player-container');
    const playPlaceholder = document.getElementById('play-placeholder');
    const iframeTemplate = document.getElementById('iframe-template');

    // Start Game — use iframe src already defined in each page's <template>
    if (startBtn && iframeTemplate && playPlaceholder && playerContainer) {
        let launched = false;
        const launchGame = () => {
            if (launched) return;
            launched = true;
            const content = iframeTemplate.content.cloneNode(true);
            playPlaceholder.style.display = 'none';
            playerContainer.appendChild(content);
        };
        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            launchGame();
        });
        playPlaceholder.addEventListener('click', launchGame);
    }

    // Game Data
    const games = [
        { name: 'Monkey Mart', url: '/', img: './assets/monkey-mart.webp' },
        { name: 'Mini Monkey Mart', url: 'mini-monkey-mart', img: './assets/mini-monkey-mart.webp' },
        { name: 'Idle Farming Business', url: 'idle-farming-business', img: './assets/idle-farming-business.webp' },
        { name: 'Holyday City Tycoon', url: 'holyday-city-tycoon', img: './assets/holiday-city-tycoon.webp' },
        { name: 'Chicky Farm', url: 'chicky-farm', img: './assets/chicky-farm.webp' },
        { name: 'Jelly Bear\'s Farm', url: 'jelly-bear-s-farm', img: './assets/jelly-bear-s-farm.webp' },
        { name: 'Cookie Clicker', url: 'cookie-clicker', img: './assets/cookie-clicker.webp' },
        { name: 'Perfect Hotel', url: 'perfect-hotel', img: './assets/perfect-hotel.webp' },
        { name: 'Digging Master', url: 'digging-master', img: './assets/digging-master.webp' },
        { name: 'BloodMoney', url: 'bloodmoney', img: './assets/bloodmoney.webp' },
        { name: 'Papa\'s Wingeria', url: 'papa-s-wingeria', img: './assets/papa-s-wingeria.webp' },
        { name: 'Brush Jjaemu', url: 'brush-jjaemu', img: './assets/brush-jjaemu.webp' },
        { name: 'Goo Goo Gaga Clicker', url: 'goo-goo-gaga-clicker', img: './assets/goo-goo-gaga-clicker.webp' },
        { name: 'Burger Clicker', url: 'burger-clicker', img: './assets/burger-clicker.webp' }
    ];

    // Search Functionality
    const searchInput = document.getElementById('game-search');
    const searchDropdown = document.getElementById('search-dropdown');
    
    if (searchInput) {
        const handleSearch = () => {
            const term = searchInput.value.toLowerCase().trim();
            if (term.length > 0) {
                const filtered = games.filter(g => g.name.toLowerCase().includes(term));
                displayResults(filtered);
            } else {
                displayResults(games);
            }
        };

        searchInput.addEventListener('input', handleSearch);
        searchInput.addEventListener('focus', handleSearch);

        // Mobile search toggle
        const mobileSearchBtn = document.getElementById('mobile-search-btn');
        if (mobileSearchBtn) {
            mobileSearchBtn.addEventListener('click', (e) => {
                e.preventDefault();
                const searchBox = document.querySelector('.search-box');
                searchBox.classList.toggle('show-mobile');
                if (searchBox.classList.contains('show-mobile')) {
                    searchInput.focus();
                }
            });
        }

        document.addEventListener('click', (e) => {
            const searchBox = document.querySelector('.search-box');
            if (!searchInput.contains(e.target) && !searchDropdown.contains(e.target) && (!mobileSearchBtn || !mobileSearchBtn.contains(e.target))) {
                searchDropdown.style.display = 'none';
                if (searchBox) searchBox.classList.remove('show-mobile');
            }
        });
    }

    function displayResults(results) {
        if (results.length === 0) {
            searchDropdown.innerHTML = '<div style="padding:15px;text-align:center;font-weight:bold;color:#666;">No games found...</div>';
            searchDropdown.style.display = 'block';
            return;
        }
        
        searchDropdown.innerHTML = results.map(g => `
            <a href="${g.url}" class="search-item">
                <img src="${g.img}" alt="${g.name}">
                <span>${g.name}</span>
            </a>
        `).join('');
        searchDropdown.style.display = 'block';
    }

    // Random Game
    const randomBtns = [document.getElementById('random-btn'), document.getElementById('mobile-random-btn')];
    randomBtns.forEach(btn => {
        if (btn) {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                const randomGame = games[Math.floor(Math.random() * games.length)];
                window.location.href = randomGame.url;
            });
        }
    });

    // Share Button + Toast
    const shareBtn = document.getElementById('share-btn');
    const toastContainer = document.getElementById('toast-container');

    if (shareBtn) {
        shareBtn.addEventListener('click', () => {
            const url = window.location.href;
            navigator.clipboard.writeText(url).then(() => {
                showToast('Link copied to clipboard! 📋');
            }).catch(() => {
                showToast('Failed to copy link. ❌');
            });
        });
    }

    function showToast(message) {
        const toast = document.createElement('div');
        toast.className = 'toast';
        toast.innerHTML = `<span>${message}</span>`;
        toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(-20px)';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // Favorite System
    const favoritesGrid = document.getElementById('favorites-grid');
    const currentGameName = document.querySelector('.game-title')?.textContent;

    function getFavorites() {
        return JSON.parse(localStorage.getItem('monkey_mart_favorites') || '[]');
    }

    function toggleFavorite(gameName) {
        let favs = getFavorites();
        const index = favs.indexOf(gameName);
        if (index > -1) {
            favs.splice(index, 1);
            showToast('Removed from favorites! 💔');
        } else {
            favs.push(gameName);
            showToast('Added to favorites! ♥');
        }
        localStorage.setItem('monkey_mart_favorites', JSON.stringify(favs));
        updateFavButtonState();
        
        if (favoritesGrid) {
            loadFavoritesPage();
        }
    }

    function updateFavButtonState() {
        const favBtn = document.querySelector('.btn-fav');
        if (favBtn && currentGameName) {
            const favs = getFavorites();
            if (favs.includes(currentGameName)) {
                favBtn.style.background = 'var(--secondary)';
                favBtn.style.color = 'var(--border)';
                favBtn.innerHTML = 'Favorited! ★';
                favBtn.classList.add('active');
            } else {
                favBtn.style.background = 'var(--accent)';
                favBtn.style.color = '#fff';
                favBtn.innerHTML = 'Favorite ♥';
                favBtn.classList.remove('active');
            }
        }
    }

    const favBtn = document.querySelector('.btn-fav');
    if (favBtn && currentGameName) {
        favBtn.addEventListener('click', () => toggleFavorite(currentGameName));
        updateFavButtonState();
    }

    function loadFavoritesPage() {
        const favs = getFavorites();
        if (favs.length > 0) {
            const favGames = games.filter(g => favs.includes(g.name));
            if (favGames.length > 0) {
                favoritesGrid.innerHTML = favGames.map(g => `
                    <a href="${g.url}" class="game-card">
                        <img src="${g.img}" alt="${g.name}">
                        <span>${g.name}</span>
                    </a>
                `).join('');
                return;
            }
        }
        favoritesGrid.innerHTML = `
            <div class="empty-state" id="empty-state">
              <img src="./assets/monkey-mart.webp" alt="Monkey">
              <h3>Your basket is empty!</h3>
              <p>Start exploring the jungle and save your favorite adventures here!</p>
              <a href="/" class="btn-browse">Browse Games</a>
            </div>
        `;
    }

    if (favoritesGrid) {
        loadFavoritesPage();
    }

    // Back to Top
    const backToTop = document.getElementById('back-to-top');
    if (backToTop) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 400) {
                backToTop.classList.add('show');
            } else {
                backToTop.classList.remove('show');
            }
        });
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Fullscreen
    const fullscreenBtn = document.querySelector('.btn-green');
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', () => {
            const frame = document.getElementById('game-frame');
            if (frame) {
                if (frame.requestFullscreen) frame.requestFullscreen();
                else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
            } else if (startBtn) {
                startBtn.click();
            }
        });
    }
});

