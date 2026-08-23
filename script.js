// State Management
let currentListItems = [];
let audioPlayer = new Audio();
let currentPlayingTrack = null;

// Curated Local Database for Artists and Albums (No audio/previews needed)
const localCatalog = {
    Artists: [
        { id: 301, title: "Billie Eilish", subtitle: "Alternative Pop" },
        { id: 302, title: "Beyonce", subtitle: "Pop / R&B" },
        { id: 303, title: "Joni Mitchell", subtitle: "Folk Icon" },
        { id: 304, title: "Gorillaz", subtitle: "Alternative / Virtual Band" },
        { id: 305, title: "SPELLLING", subtitle: "Art Pop" },
        { id: 306, title: "Lingua Ignota", subtitle: "Experimental / Neofolk" },
        { id: 307, title: "Johnny Cash", subtitle: "Country Legend" },
        { id: 308, title: "By Storm", subtitle: "Experimental Hip-Hop" },
        { id: 309, title: "Nirvana", subtitle: "Grunge / Rock" },
        { id: 310, title: "David Bowie", subtitle: "Rock / Pop Legend" },
        { id: 311, title: "Prince", subtitle: "Funk / Pop / Soul" }
    ],
    Albums: [
        { id: 201, title: "My Ghosts Go Ghost", subtitle: "By Storm" },
        { id: 202, title: "The Mountain", subtitle: "Gorillaz" },
        { id: 203, title: "The Turning Wheel", subtitle: "SPELLLING" },
        { id: 204, title: "SINNER GET READY", subtitle: "Lingua Ignota" },
        { id: 205, title: "Blue", subtitle: "Joni Mitchell" },
        { id: 206, title: "Lemonade", subtitle: "Beyonce" },
        { id: 207, title: "When We All Fall Asleep, Where Do We Go?", subtitle: "Billie Eilish" },
        { id: 208, title: "At Folsom Prison", subtitle: "Johnny Cash" }
    ]
};

const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const searchResults = document.getElementById('searchResults');
const activeItemsList = document.getElementById('activeItemsList');
const listTitleInput = document.getElementById('listTitleInput');
const listCategory = document.getElementById('listCategory');
const saveListBtn = document.getElementById('saveListBtn');
const displayTitle = document.getElementById('displayTitle');
const displayCategory = document.getElementById('displayCategory');
const itemCount = document.getElementById('itemCount');

const turntableVinyl = document.getElementById('turntableVinyl');
const vinylLabel = document.getElementById('vinylLabel');
const nowPlayingTitle = document.getElementById('nowPlayingTitle');
const nowPlayingArtist = document.getElementById('nowPlayingArtist');
const playPauseBtn = document.getElementById('playPauseBtn');
const savedListsContainer = document.getElementById('savedListsContainer');

// Unified Search Handler based on selected Category Dropdown
async function searchMusicCatalog(query) {
    const term = query.trim();
    const category = listCategory.value; // "Songs", "Albums", or "Artists"

    // 1. Artists Search
    if (category === 'Artists') {
        const items = localCatalog.Artists;
        const filtered = term === "" 
            ? items 
            : items.filter(i => i.title.toLowerCase().includes(term.toLowerCase()) || i.subtitle.toLowerCase().includes(term.toLowerCase()));
        renderLocalResults(filtered, 'Artist');
        return;
    }

    // 2. Albums Search
    if (category === 'Albums') {
        const items = localCatalog.Albums;
        const filtered = term === "" 
            ? items 
            : items.filter(i => i.title.toLowerCase().includes(term.toLowerCase()) || i.subtitle.toLowerCase().includes(term.toLowerCase()));
        renderLocalResults(filtered, 'Album');
        return;
    }

    // 3. Songs Search (Live iTunes API)
    if (!term) return;
    searchResults.innerHTML = `<p class="text-xs text-slate-400 text-center py-4">Searching catalog...</p>`;
    
    try {
        const response = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=song&limit=5`);
        const data = await response.json();
        renderSongResults(data.results);
    } catch (error) {
        console.error("API Fetch Error:", error);
        searchResults.innerHTML = `<p class="text-xs text-red-400 text-center py-4">Failed to fetch catalog data.</p>`;
    }
}

// Render Local Results for Artists & Albums
function renderLocalResults(results, type) {
    if (results.length === 0) {
        searchResults.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">No results found.</p>`;
        return;
    }

    searchResults.innerHTML = '';
    results.forEach(item => {
        const card = document.createElement('div');
        card.className = "flex items-center justify-between bg-slate-950 border border-slate-800 hover:border-emerald-500/50 p-3 rounded-xl transition cursor-pointer gap-2";
        
        card.innerHTML = `
            <div class="overflow-hidden pr-2">
                <h4 class="text-xs font-bold text-white truncate">${item.title}</h4>
                <p class="text-[10px] text-slate-400 truncate">${item.subtitle}</p>
            </div>
            <button class="bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg transition flex-shrink-0">Add</button>
        `;

        card.querySelector('button').addEventListener('click', () => {
            addItemToList({
                id: `${type}-${item.id}`,
                title: item.title,
                artist: item.subtitle,
                artwork: null,
                previewUrl: null
            });
        });

        searchResults.appendChild(card);
    });
}

// Render Live Song Results from iTunes
function renderSongResults(results) {
    if (results.length === 0) {
        searchResults.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">No results found.</p>`;
        return;
    }

    searchResults.innerHTML = '';
    results.forEach(track => {
        const card = document.createElement('div');
        card.className = "flex items-center justify-between bg-slate-950 border border-slate-800 hover:border-emerald-500/50 p-2.5 rounded-xl transition cursor-pointer gap-2";
        
        card.innerHTML = `
            <div class="flex items-center gap-3 overflow-hidden">
                <img src="${track.artworkUrl100}" alt="art" class="w-10 h-10 rounded-lg object-cover flex-shrink-0">
                <div class="truncate">
                    <h4 class="text-xs font-bold text-white truncate">${track.trackName}</h4>
                    <p class="text-[10px] text-slate-400 truncate">${track.artistName}</p>
                </div>
            </div>
            <button class="bg-slate-800 hover:bg-emerald-500 hover:text-slate-950 text-slate-300 text-xs font-semibold px-3 py-1.5 rounded-lg transition flex-shrink-0">Add</button>
        `;

        card.querySelector('button').addEventListener('click', () => {
            addItemToList({
                id: `song-${track.trackId}`,
                title: track.trackName,
                artist: track.artistName,
                artwork: track.artworkUrl100,
                previewUrl: track.previewUrl
            });
        });

        searchResults.appendChild(card);
    });
}

// Add Item to Current List
function addItemToList(item) {
    if (currentListItems.some(i => i.id === item.id)) return;
    currentListItems.push(item);
    renderActiveList();
}

function removeItemFromList(id) {
    currentListItems = currentListItems.filter(item => item.id !== id);
    renderActiveList();
}

function renderActiveList() {
    displayTitle.textContent = listTitleInput.value.trim() || "Your New List";
    displayCategory.textContent = listCategory.value;
    itemCount.textContent = `${currentListItems.length} item${currentListItems.length === 1 ? '' : 's'}`;

    if (currentListItems.length === 0) {
        activeItemsList.innerHTML = `
            <div class="border border-dashed border-slate-800 rounded-xl p-8 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
                <svg class="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path></svg>
                <p class="text-sm">Your list is empty. Search and add items from the left panel!</p>
            </div>
        `;
        return;
    }

    activeItemsList.innerHTML = '';
    currentListItems.forEach((item, index) => {
        const row = document.createElement('div');
        row.className = "flex items-center justify-between bg-slate-950 border border-slate-800 p-3 rounded-xl gap-4";
        
        const artworkHtml = item.artwork 
            ? `<img src="${item.artwork}" alt="art" class="w-11 h-11 rounded-lg object-cover flex-shrink-0 shadow">` 
            : `<div class="w-11 h-11 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-400 font-bold text-xs flex-shrink-0">${item.title.charAt(0)}</div>`;

        row.innerHTML = `
            <div class="flex items-center gap-3 overflow-hidden">
                <span class="text-xs font-bold text-emerald-400 w-5 text-right">#${index + 1}</span>
                ${artworkHtml}
                <div class="truncate">
                    <h4 class="text-sm font-bold text-white truncate">${item.title}</h4>
                    <p class="text-xs text-slate-400 truncate">${item.artist}</p>
                </div>
            </div>
            <div class="flex items-center gap-2 flex-shrink-0">
                ${item.previewUrl ? `<button class="turntable-trigger bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 text-xs font-medium px-3 py-1.5 rounded-lg transition">Spin Preview</button>` : ''}
                <button class="remove-btn text-slate-500 hover:text-red-400 p-1.5 transition">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
                </button>
            </div>
        `;

        if (item.previewUrl) {
            row.querySelector('.turntable-trigger').addEventListener('click', () => loadTrackOntoTurntable(item));
        }

        row.querySelector('.remove-btn').addEventListener('click', () => removeItemFromList(item.id));
        activeItemsList.appendChild(row);
    });
}

// Turntable Audio Player Logic
function loadTrackOntoTurntable(item) {
    audioPlayer.src = item.previewUrl;
    audioPlayer.play();
    currentPlayingTrack = item;

    nowPlayingTitle.textContent = item.title;
    nowPlayingArtist.textContent = item.artist;
    playPauseBtn.disabled = false;
    updatePlayIcon(true);
    turntableVinyl.classList.add('spinning');
}

playPauseBtn.addEventListener('click', () => {
    if (!currentPlayingTrack) return;
    if (audioPlayer.paused) {
        audioPlayer.play();
        updatePlayIcon(true);
        turntableVinyl.classList.add('spinning');
    } else {
        audioPlayer.pause();
        updatePlayIcon(false);
        turntableVinyl.classList.remove('spinning');
    }
});

audioPlayer.addEventListener('ended', () => {
    updatePlayIcon(false);
    turntableVinyl.classList.remove('spinning');
});

function updatePlayIcon(isPlaying) {
    playPauseBtn.innerHTML = isPlaying 
        ? `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`
        : `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>`;
}

// Local Storage Persistence
saveListBtn.addEventListener('click', () => {
    const title = listTitleInput.value.trim();
    if (!title || currentListItems.length === 0) {
        alert("Please enter a title and add at least one item before saving.");
        return;
    }

    const savedLists = JSON.parse(localStorage.getItem('soundstack_lists') || '[]');
    const newList = {
        id: Date.now(),
        title: title,
        category: listCategory.value,
        items: currentListItems
    };

    savedLists.unshift(newList);
    localStorage.setItem('soundstack_lists', JSON.stringify(savedLists));
    loadSavedLists();
    alert("List saved successfully to browser storage!");
});

function loadSavedLists() {
    const savedLists = JSON.parse(localStorage.getItem('soundstack_lists') || '[]');
    if (savedLists.length === 0) {
        savedListsContainer.innerHTML = `<p class="text-xs text-slate-500">No saved lists found in browser storage yet.</p>`;
        return;
    }

    savedListsContainer.innerHTML = '';
    savedLists.forEach(list => {
        const card = document.createElement('div');
        card.className = "bg-slate-950 border border-slate-800 p-4 rounded-xl flex flex-col justify-between gap-3";
        card.innerHTML = `
            <div>
                <span class="text-[10px] uppercase font-semibold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">${list.category}</span>
                <h4 class="text-sm font-bold text-white mt-1.5">${list.title}</h4>
                <p class="text-xs text-slate-400 mt-0.5">${list.items.length} items</p>
            </div>
            <button class="load-list-btn bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold py-2 rounded-lg transition">Load List</button>
        `;

        card.querySelector('.load-list-btn').addEventListener('click', () => {
            listTitleInput.value = list.title;
            listCategory.value = list.category;
            currentListItems = list.items;
            renderActiveList();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });

        savedListsContainer.appendChild(card);
    });
}

// Event Listeners
searchBtn.addEventListener('click', () => searchMusicCatalog(searchInput.value));
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchMusicCatalog(searchInput.value);
});
listTitleInput.addEventListener('input', renderActiveList);

listCategory.addEventListener('change', () => {
    searchResults.innerHTML = `<p class="text-xs text-slate-500 text-center py-4">Search catalog...</p>`;
    searchInput.value = '';
    renderActiveList();
});

// Initialize on load
loadSavedLists();