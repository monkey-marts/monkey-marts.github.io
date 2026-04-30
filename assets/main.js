/**
 * Doodle Jump Portal - Core Logic
 */

(function () {
    // 1. URL Cleanup (Trailing Slash & .html removal)
    const p = window.location.pathname;
    let n = p.replace(/\/+/g, '/').replace(/\.html$/, '');
    if (n.length > 1 && n.endsWith('/')) n = n.slice(0, -1);
    if (n !== p) window.history.replaceState(null, '', n + window.location.search + window.location.hash);

    // 2. Global Constants
    const GAMES_LIST = [
        '/', 'mario-doodle-jump', 'doodle-baseball', 'jumping-bunny', 'jumper', 
        'jump-the-wall', 'fnf-vs-doodle-jump-spring-v2', 'flip-the-bottle-4', 
        'disco-jumper', 'jetpack-joyride', 'super-falling-fred', 'flip-master-2', 
        'among-us-jumper', 'doodle-jump-3d'
    ];

    const GAMES_DATA = [
        { id: 'doodle-jump', name: 'Doodle Jump', url: '/', img: './assets/doodle-jump.webp', keywords: 'jump vertical platformer original' },
        { id: 'mario-doodle-jump', name: 'Mario Doodle Jump', url: 'mario-doodle-jump', img: './assets/mario-doodle-jump.webp', keywords: 'mario nintendo skin' },
        { id: 'doodle-baseball', name: 'Doodle Baseball', url: 'doodle-baseball', img: './assets/doodle-baseball.webp', keywords: 'sports ball google' },
        { id: 'jumping-bunny', name: 'Jumping Bunny', url: 'jumping-bunny', img: './assets/jumping-bunny.webp', keywords: 'rabbit animal easter' },
        { id: 'jumper', name: 'Jumper', url: 'jumper', img: './assets/jumper.webp', keywords: 'classic stickman' },
        { id: 'jump-the-wall', name: 'Jump The Wall', url: 'jump-the-wall', img: './assets/jump-the-wall.webp', keywords: 'parkour obstacle' },
        { id: 'fnf-vs-doodle-jump-spring-v2', name: 'FNF vs Doodle Jump', url: 'fnf-vs-doodle-jump-spring-v2', img: './assets/fnf-vs-doodle-jump-spring-v2.webp', keywords: 'friday night funkin mod music rhythm' },
        { id: 'flip-the-bottle-4', name: 'Flip The Bottle 4', url: 'flip-the-bottle-4', img: './assets/flip-the-bottle-4.webp', keywords: 'physics challenge' },
        { id: 'disco-jumper', name: 'Disco Jumper', url: 'disco-jumper', img: './assets/disco-jumper.webp', keywords: 'music dance lights' },
        { id: 'jetpack-joyride', name: 'Jetpack Joyride', url: 'jetpack-joyride', img: './assets/jetpack-joyride.webp', keywords: 'flying adventure' },
        { id: 'super-falling-fred', name: 'Super Falling Fred', url: 'super-falling-fred', img: './assets/super-falling-fred.webp', keywords: 'physics falling horror' },
        { id: 'flip-master-2', name: 'Flip Master 2', url: 'flip-master-2', img: './assets/flip-master-2.webp', keywords: 'trampoline physics' },
        { id: 'among-us-jumper', name: 'Among Us Jumper', url: 'among-us-jumper', img: './assets/among-us-jumper.webp', keywords: 'crewmate imposter space' },
        { id: 'doodle-jump-3d', name: 'Doodle Jump 3D', url: 'doodle-jump-3d', img: './assets/doodle-jump-3d.webp', keywords: 'unity three dimensional' }
    ];

    const path = window.location.pathname.split('/').pop().replace('.html', '');
    const gameId = (path === 'index' || path === '') ? 'doodle-jump' : path;

    // 3. UI Handlers
    document.addEventListener('DOMContentLoaded', () => {
        // Random Game Handling
        const handleRandom = (e) => {
            if (e) e.preventDefault();
            window.location.href = GAMES_LIST[Math.floor(Math.random() * GAMES_LIST.length)];
        };

        document.querySelectorAll('#random-game-btn, #mobile-random-btn').forEach(btn => {
            btn.onclick = handleRandom;
        });

        // Fullscreen Toggle
        const fullscreenBtn = document.querySelector('.btn-green');
        if (fullscreenBtn) {
            fullscreenBtn.addEventListener('click', () => {
                const frame = document.getElementById('game-frame');
                if (frame) {
                    if (frame.requestFullscreen) frame.requestFullscreen();
                    else if (frame.webkitRequestFullscreen) frame.webkitRequestFullscreen();
                }
            });
        }

        // Click to Play Logic
        const startBtn = document.getElementById('start-game-btn');
        const placeholder = document.getElementById('play-placeholder');
        const playerContainer = document.getElementById('player-container');
        const iframeTemplate = document.getElementById('iframe-template');

        if (startBtn && placeholder && playerContainer && iframeTemplate) {
            const loadGame = () => {
                const clone = iframeTemplate.content.cloneNode(true);
                playerContainer.innerHTML = '';
                playerContainer.appendChild(clone);
                // Trigger reflow/focus if needed
                const frame = playerContainer.querySelector('iframe');
                if (frame) frame.focus();
            };

            startBtn.addEventListener('click', loadGame);
            placeholder.addEventListener('click', loadGame);
        }

        // Favorites Button Logic
        const favBtn = document.querySelector('.btn-fav');
        if (favBtn) {
            const updateFavBtn = () => {
                const favorites = JSON.parse(localStorage.getItem('doodle_jump_favorites') || '[]');
                const isFav = favorites.includes(gameId);
                favBtn.innerHTML = isFav ? 'Unfavorite' : 'Favorite &hearts;';
                favBtn.style.background = isFav ? '#ff4444' : '';
                favBtn.style.color = isFav ? 'white' : '';
            };
            updateFavBtn();
            favBtn.onclick = () => {
                let favorites = JSON.parse(localStorage.getItem('doodle_jump_favorites') || '[]');
                if (favorites.includes(gameId)) {
                    favorites = favorites.filter(id => id !== gameId);
                } else {
                    favorites.push(gameId);
                }
                localStorage.setItem('doodle_jump_favorites', JSON.stringify(favorites));
                updateFavBtn();
            };
        }

        // Share Button
        const shareBtn = document.querySelector('.btn-share');
        if (shareBtn) {
            shareBtn.onclick = () => {
                navigator.clipboard.writeText(window.location.href);
                showToast('Link copied to clipboard!');
            };
        }

        /**
         * SEARCH DROPDOWN LOGIC - Matches User Screenshot
         */
        const searchInput = document.getElementById('game-search');
        const searchDropdown = document.getElementById('search-dropdown');
        const searchBox = document.querySelector('.search-box');
        const mobileToggle = document.getElementById('mobile-search-toggle');

        if (searchInput && searchDropdown) {
            const renderDropdown = (query) => {
                const q = query.toLowerCase();
                const filtered = GAMES_DATA.filter(g => 
                    g.name.toLowerCase().includes(q) || 
                    g.keywords.toLowerCase().includes(q)
                );

                searchDropdown.innerHTML = '';
                if (filtered.length === 0) {
                    searchDropdown.innerHTML = '<div style="padding: 15px; color: #888; text-align: center;">No games found</div>';
                } else {
                    filtered.forEach(game => {
                        const item = document.createElement('a');
                        item.href = game.url;
                        item.className = 'search-item';
                        item.innerHTML = `
                            <img src="${game.img}" alt="${game.name}">
                            <span>${game.name}</span>
                        `;
                        searchDropdown.appendChild(item);
                    });
                }
                searchDropdown.style.display = 'block';
            };

            // Show results on focus/click
            searchInput.onfocus = () => renderDropdown(searchInput.value);
            searchInput.onclick = (e) => e.stopPropagation();
            searchInput.oninput = (e) => renderDropdown(e.target.value);

            // Hide on click outside
            document.addEventListener('click', (e) => {
                if (!searchBox.contains(e.target)) {
                    searchDropdown.style.display = 'none';
                    if (window.innerWidth <= 768) searchBox.classList.remove('active');
                }
            });

            // Mobile Toggle Bridge
            if (mobileToggle) {
                mobileToggle.onclick = (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    searchBox.classList.toggle('active');
                    if (searchBox.classList.contains('active')) {
                        searchInput.focus();
                        renderDropdown('');
                    }
                };
            }
        }

        // Favorites Page Grid Injector
        const favoritesGrid = document.getElementById('favorites-grid');
        if (favoritesGrid) {
            loadFavorites(favoritesGrid);
        }
    });

    // 4. Utility Functions
    function showToast(msg) {
        let toast = document.querySelector('.toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.className = 'toast';
            document.body.appendChild(toast);
        }
        toast.textContent = msg;
        toast.classList.add('show');
        setTimeout(() => toast.classList.remove('show'), 2000);
    }

    function loadFavorites(grid) {
        const favorites = JSON.parse(localStorage.getItem('doodle_jump_favorites') || '[]');
        const emptyState = document.getElementById('empty-state');
        if (favorites.length === 0) {
            grid.style.display = 'none';
            if (emptyState) emptyState.style.display = 'block';
            return;
        }
        grid.style.display = 'grid';
        if (emptyState) emptyState.style.display = 'none';
        grid.innerHTML = '';
        favorites.forEach(gameId => {
            const game = GAMES_DATA.find(g => g.id === gameId);
            if (game) {
                const card = document.createElement('a');
                card.href = game.url;
                card.className = 'game-card';
                card.innerHTML = `
                    <img src="${game.img}" alt="${game.name}" loading="lazy" width="200" height="200" decoding="async">
                    <span>${game.name}</span>
                `;
                grid.appendChild(card);
            }
        });
    }
})();
