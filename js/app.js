document.addEventListener('DOMContentLoaded', () => {

    // THEME LOGIC (Modo Blanco vs Modo Tinto)
    const btnThemeToggle = document.getElementById('btn-theme-toggle');
    const themeIcon = document.getElementById('theme-icon');
    
    let savedTheme = localStorage.getItem('micenaTheme') || 'blanco';
    applyTheme(savedTheme);

    function applyTheme(theme) {
        if (theme === 'tinto') {
            document.documentElement.setAttribute('data-theme', 'tinto');
            themeIcon.className = 'fas fa-sun';
            localStorage.setItem('micenaTheme', 'tinto');
        } else {
            document.documentElement.removeAttribute('data-theme');
            themeIcon.className = 'fas fa-moon';
            localStorage.setItem('micenaTheme', 'blanco');
        }
    }

    btnThemeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') === 'tinto' ? 'blanco' : 'tinto';
        applyTheme(currentTheme);
        if (currentWineId && resultView.classList.contains('active')) {
            updateHeroGradient(winesData.find(w => w.id === currentWineId));
        }
    });

    const scanList = document.getElementById('wine-list');
    const searchInput = document.getElementById('wine-search');
    
    // Views
    const scannerView = document.getElementById('scanner-view');
    const resultView = document.getElementById('result-view');
    const savedView = document.getElementById('saved-view');
    
    const btnBack = document.getElementById('btn-back');

    // Nav
    const navScan = document.getElementById('nav-scan');
    const navSaved = document.getElementById('nav-saved');
    let currentNavMode = 'scan'; // 'scan' or 'saved'

    // DOM Elements for Card
    const cardName = document.getElementById('card-name');
    const cardType = document.getElementById('card-type');
    const cardMaridajeText = document.getElementById('card-maridaje-text');
    const cardMaridajeImg = document.getElementById('card-maridaje-img');
    const cardVista = document.getElementById('card-vista');
    const cardAroma = document.getElementById('card-aroma');
    const cardSabor = document.getElementById('card-sabor');
    const cardTemp = document.getElementById('card-temp');
    const cardHero = document.getElementById('card-hero');

    // New Technical fields
    const cardUva = document.getElementById('card-uva');
    const cardDoContainer = document.getElementById('do-container');
    const cardDo = document.getElementById('card-do');
    const cardAlcohol = document.getElementById('card-alcohol');
    const scoreContainer = document.getElementById('score-container');
    const cardParker = document.getElementById('card-parker');
    const cardPenin = document.getElementById('card-penin');
    const cardParkerStrong = cardParker.querySelector('strong');
    const cardPeninStrong = cardPenin.querySelector('strong');

    // Saved View Elements
    const savedList = document.getElementById('saved-list');
    const emptySavedMsg = document.getElementById('empty-saved-msg');

    // Save Button Logic
    const btnSaveWine = document.getElementById('btn-save-wine');
    const saveIcon = document.getElementById('save-icon');
    let currentWineId = null;
    let savedWines = new Set(JSON.parse(localStorage.getItem('micenaSavedWines') || '[]'));

    function toggleSaveWine() {
        if (!currentWineId) return;

        if (savedWines.has(currentWineId)) {
            savedWines.delete(currentWineId);
            btnSaveWine.classList.remove('saved');
            saveIcon.className = 'far fa-bookmark';
        } else {
            savedWines.add(currentWineId);
            btnSaveWine.classList.add('saved');
            saveIcon.className = 'fas fa-bookmark';
        }
        localStorage.setItem('micenaSavedWines', JSON.stringify([...savedWines]));
        
        // Refresh saved wines list if we are currently looking at it or will look at it later
        renderSavedWinesList();
    }

    btnSaveWine.addEventListener('click', toggleSaveWine);

    function updateSaveButtonState(wineId) {
        if (savedWines.has(wineId)) {
            btnSaveWine.classList.add('saved');
            saveIcon.className = 'fas fa-bookmark';
        } else {
            btnSaveWine.classList.remove('saved');
            saveIcon.className = 'far fa-bookmark';
        }
    }

    // Helper to normalize strings
    const normalizeStr = (str) => {
        return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    };

    // Initialize the wine list based on data (Scanner View)
    function renderWineList(searchTerm = '') {
        scanList.innerHTML = '';
        const normalizedTerm = normalizeStr(searchTerm);
        const filteredWines = winesData.filter(wine => 
            normalizeStr(wine.name).includes(normalizedTerm)
        );

        filteredWines.forEach(wine => {
            const li = document.createElement('li');
            li.innerHTML = `
                <span>${wine.name}</span>
                <span class="type-badge ${wine.type.toLowerCase()}">${wine.type}</span>
            `;
            li.addEventListener('click', () => {
                showWineCard(wine.id);
            });
            scanList.appendChild(li);
        });
    }

    // Initialize the saved wines list (Saved View)
    function renderSavedWinesList() {
        savedList.innerHTML = '';
        if (savedWines.size === 0) {
            emptySavedMsg.style.display = 'block';
        } else {
            emptySavedMsg.style.display = 'none';
            // Render only saved wines
            winesData.filter(w => savedWines.has(w.id)).forEach(wine => {
                const li = document.createElement('li');
                li.innerHTML = `
                    <span>${wine.name}</span>
                    <span class="type-badge ${wine.type.toLowerCase()}">${wine.type}</span>
                `;
                li.addEventListener('click', () => {
                    showWineCard(wine.id);
                });
                savedList.appendChild(li);
            });
        }
    }

    searchInput.addEventListener('input', (e) => {
        renderWineList(e.target.value);
    });

    function updateHeroGradient(wine) {
        const isTintoMode = document.documentElement.getAttribute('data-theme') === 'tinto';
        const gStart = isTintoMode ? 'rgba(91,24,39,0.3)' : 'rgba(249,246,240,0.1)';
        const gEnd = isTintoMode ? 'rgba(91,24,39,1)' : 'rgba(249,246,240,1)';
        
        let imageUrl = '';
        if (wine.type.toLowerCase() === 'blanco') {
            imageUrl = "url('https://images.unsplash.com/photo-1584916201218-f4242ceb4809?q=80&w=800&auto=format&fit=crop')";
        } else {
            imageUrl = "url('https://images.unsplash.com/photo-1506377247377-2a5b3b417ebb?q=80&w=800&auto=format&fit=crop')";
        }
        cardHero.style.backgroundImage = `linear-gradient(to bottom, ${gStart} 0%, ${gEnd} 100%), ${imageUrl}`;
    }

    // Navigation Logic
    function switchTab(mode) {
        currentNavMode = mode;
        scannerView.classList.remove('active');
        resultView.classList.remove('active');
        savedView.classList.remove('active');
        btnBack.classList.add('hidden');

        navScan.classList.remove('active');
        navSaved.classList.remove('active');

        if (mode === 'scan') {
            scannerView.classList.add('active');
            navScan.classList.add('active');
        } else if (mode === 'saved') {
            savedView.classList.add('active');
            navSaved.classList.add('active');
            renderSavedWinesList(); // Update dynamically on visit
        }
        window.scrollTo(0,0);
    }

    navScan.addEventListener('click', () => switchTab('scan'));
    navSaved.addEventListener('click', () => switchTab('saved'));

    // Populate the mock data into the card
    function showWineCard(wineId) {
        const wine = winesData.find(w => w.id === wineId);
        if (!wine) return;

        currentWineId = wineId;
        updateSaveButtonState(wineId);

        cardName.textContent = wine.name;
        cardType.textContent = wine.type;
        cardType.className = 'badge';
        cardType.classList.add(wine.type.toLowerCase());
        cardVista.textContent = wine.vista;
        cardAroma.textContent = wine.aroma;
        cardSabor.textContent = wine.sabor;
        cardTemp.innerHTML = `${wine.temperatura}&deg;C`;
        cardMaridajeText.textContent = wine.recomendacion_plato;

        if (wine.imagen_plato) {
            cardMaridajeImg.src = wine.imagen_plato;
            cardMaridajeImg.style.display = 'block';
        } else {
            cardMaridajeImg.style.display = 'none';
        }

        // Populate new tech details
        cardUva.textContent = wine.uva;
        cardAlcohol.textContent = wine.alcohol;

        if (wine.denominacion) {
            cardDoContainer.style.display = 'inline';
            cardDo.textContent = wine.denominacion;
        } else {
            cardDoContainer.style.display = 'none';
        }

        let hasScore = false;
        if (wine.parker) {
            cardParker.classList.remove('hidden');
            cardParker.innerHTML = `Parker: <strong>${wine.parker}</strong>`;
            hasScore = true;
        } else {
            cardParker.classList.add('hidden');
        }
        
        if (wine.penin) {
            cardPenin.classList.remove('hidden');
            cardPenin.innerHTML = `Peñín: <strong>${wine.penin}</strong>`;
            hasScore = true;
        } else {
            cardPenin.classList.add('hidden');
        }
        
        scoreContainer.style.display = hasScore ? 'flex' : 'none';

        updateHeroGradient(wine);

        // If we are coming from the scanner, play an animation first
        if (currentNavMode === 'scan') {
            const scannerFrame = document.querySelector('.scanner-frame');
            scannerFrame.style.border = "2px solid var(--accent-primary)";
            
            setTimeout(() => {
                scannerFrame.style.border = "2px solid var(--scanner-border)";
                applyShowWineCard();
                
                // Clear search field
                searchInput.value = '';
                renderWineList('');
            }, 500); 
        } else {
            // Instantly show card if coming from "Saved" view
            applyShowWineCard();
        }

        function applyShowWineCard() {
            scannerView.classList.remove('active');
            savedView.classList.remove('active');
            
            resultView.classList.add('active');
            btnBack.classList.remove('hidden');
            window.scrollTo(0,0);
        }
    }

    btnBack.addEventListener('click', () => {
        // Return to the previous tab (the one active in the bottom bar)
        switchTab(currentNavMode);
    });

    const scannerFrame = document.querySelector('.scanner-frame');
    scannerFrame.addEventListener('click', () => {
        if(winesData.length > 0) {
            const randomIndex = Math.floor(Math.random() * winesData.length);
            showWineCard(winesData[randomIndex].id);
        }
    });

    // Initial render
    renderWineList();
    renderSavedWinesList();
});
