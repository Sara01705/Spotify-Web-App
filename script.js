const songs = [
    {
        title: "Working",
        artist: "Cory Barker feat. Jordan King",
        cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167400/Working_-_Cory_Barker_feat._Jordan_King_p57hcr.mp3",
        isLiked: false
    },
    {
        title: "Taught Her How To Leave",
        artist: "Bill Douglas",
        cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167396/Taught_Her_How_To_Leave_-_Bill_Douglas_vby3dj.mp3",
        isLiked: false
    },
    {
        title: "Tiny Shell",
        artist: "Blue Deer, Nyles Lannon",
        cover: "https://images.unsplash.com/photo-1483032469466-b937c425697b?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167395/Tiny_Shell_-_Blue_Deer_Nyles_Lannon_gcw4mo.mp3",
        isLiked: false
    },
    {
        title: "The Fog",
        artist: "Trey Xavier, Rod Kim",
        cover: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167393/The_Fog_-_Trey_Xavier_Rod_Kim_gpbiqk.mp3",
        isLiked: false
    },
    {
        title: "To The End Of The World",
        artist: "National Sweetheart",
        cover: "https://images.unsplash.com/photo-1458560871784-56d23406c091?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167379/To_The_End_Of_The_World_-_National_Sweetheart_pprfup.mp3",
        isLiked: false
    },
    {
        title: "Turn In The Sun",
        artist: "Simon Herody",
        cover: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167337/Turn_In_The_Sun_-_Simon_Herody_cpnqri.mp3",
        isLiked: false
    },
    {
        title: "Tonight Again",
        artist: "Rod Kim feat. Mostly Moss",
        cover: "https://images.unsplash.com/photo-1513829596324-4bb2800c5efb?w=200&h=200&fit=crop",
        url: "https://res.cloudinary.com/dwa0n4vc1/video/upload/v1778167331/Tonight_Again_-_Rod_Kim_feat._Mostly_Moss_c80sq5.mp3",
        isLiked: false
    }
];

const songsGrid = document.getElementById('songs-grid');

// Controls mapping
const masterPlay = document.getElementById('master-play') || document.getElementById('play-btn');
const prevBtn = document.getElementById('prev') || document.getElementById('prev-btn');
const nextBtn = document.getElementById('next') || document.getElementById('next-btn');
const shuffleBtn = document.getElementById('shuffle') || document.querySelector('.fa-random');
const repeatBtn = document.getElementById('repeat') || document.querySelector('.fa-redo');
const likeBtn = document.getElementById('like') || document.querySelector('.heart-icon');
const createPlaylistBtn = document.getElementById('create-playlist') || document.querySelector('.create-playlist');

const libraryBtn = document.getElementById('library') || document.querySelector('.fa-book')?.parentElement;
const likedSongsBtn = document.getElementById('liked-songs') || document.querySelector('.liked-songs');
const volumeSlider = document.getElementById('volume-slider') || document.getElementById('volume-wrapper');
const muteBtn = document.getElementById('mute-btn');
const progressWrapper = document.getElementById('progress-wrapper');
const searchInput = document.getElementById('search-input');

let currentAudio = new Audio();
let songIndex = null;
let isPlaying = false;
let isRepeat = false;
let currentFilter = 'all';
let currentSearch = '';

// ====== FIREBASE PLAYLISTS ======
const FIREBASE_URL = 'https://spotify-clone-mock-db-default-rtdb.firebaseio.com';
let myPlaylists = {};

async function loadPlaylistsFromCloud() {
    try {
        const response = await fetch(FIREBASE_URL + '/playlists.json');
        if (response.ok) {
            const data = await response.json();
            myPlaylists = data || {};
        }
    } catch (e) {
        console.log('Firebase not connected or CORS error. Using local mock playlists.');
        myPlaylists = { 'mock1': { name: 'My First Playlist', songs: [] } };
    }
    renderPlaylistsInSidebar();
}

async function savePlaylistToCloud(playlistName) {
    const newPlaylist = {
        name: playlistName,
        createdAt: new Date().toISOString(),
        songs: []
    };

    try {
        const response = await fetch(FIREBASE_URL + '/playlists.json', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newPlaylist)
        });
        
        if (response.ok) {
            const result = await response.json();
            myPlaylists[result.name] = newPlaylist;
        } else {
            myPlaylists['mock_' + Date.now()] = newPlaylist;
        }
    } catch (e) {
        myPlaylists['mock_' + Date.now()] = newPlaylist;
    }
    renderPlaylistsInSidebar();
}

function renderPlaylistsInSidebar() {
    let playlistContainer = document.getElementById('user-playlists');
    
    if (!playlistContainer) {
        playlistContainer = document.createElement('div');
        playlistContainer.id = 'user-playlists';
        playlistContainer.style.marginTop = '20px';
        playlistContainer.style.borderTop = '1px solid #282828';
        playlistContainer.style.paddingTop = '10px';
        
        const playlistSection = document.querySelector('.playlist-section');
        if (playlistSection) playlistSection.appendChild(playlistContainer);
    }

    playlistContainer.innerHTML = '';
    
    Object.keys(myPlaylists).forEach(id => {
        const pl = myPlaylists[id];
        playlistContainer.innerHTML += 
            '<div style="padding: 8px 0; color: #b3b3b3; cursor: pointer; transition: color 0.2s;" onmouseover="this.style.color=\'#fff\'" onmouseout="this.style.color=\'#b3b3b3\'">' +
                 pl.name +
            '</div>';
    });
}

// Initialize on page load
loadPlaylistsFromCloud();

const playIcon = masterPlay ? (masterPlay.querySelector('i') || masterPlay) : null;

// ====== UTILITIES LOGIC ======
const lyricsBtn = document.getElementById('lyrics') || document.querySelector('.fa-microphone');
const queueBtn = document.getElementById('queue') || document.querySelector('.fa-list');
const deviceBtn = document.getElementById('device') || document.querySelector('.fa-desktop');

// Helper to generate a functional side-panel on the fly
function showSpotifyPanel(title, contentHTML) {
    let panel = document.getElementById('spotify-panel');

    if (!panel) {
        panel = document.createElement('div');
        panel.id = 'spotify-panel';
        panel.style.cssText = 'position: fixed; right: 0; top: 0; width: 350px; height: calc(100vh - 90px); background: #121212; color: #fff; z-index: 100; padding: 24px; box-shadow: -4px 0 25px rgba(0,0,0,0.8); overflow-y: auto; transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); transform: translateX(100%); border-left: 1px solid #282828;';
        document.body.appendChild(panel);
    }

    if (panel.dataset.active === title) {
        panel.style.transform = 'translateX(100%)';
        panel.dataset.active = '';
        return;
    }

    panel.style.transform = 'translateX(0)';
    panel.dataset.active = title;

    panel.innerHTML = 
        '<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;">' +
            '<h2 style="font-size: 20px; font-weight: 700;">' + title + '</h2>' +
            '<i class="fas fa-times" style="cursor: pointer; font-size: 20px; color: #b3b3b3; padding: 8px; border-radius: 50%;" onmouseover="this.style.background=\'#282828\'; this.style.color=\'#fff\';" onmouseout="this.style.background=\'transparent\'; this.style.color=\'#b3b3b3\';" onclick="document.getElementById(\'spotify-panel\').style.transform = \'translateX(100%)\'; document.getElementById(\'spotify-panel\').dataset.active = \'\';"></i>' +
        '</div>' +
        '<div>' + contentHTML + '</div>';
}

if (lyricsBtn) {
    lyricsBtn.addEventListener('click', () => {
        const currentSong = songIndex !== null ? songs[songIndex] : null;
        if (!currentSong) return;

        const lyricsHTML = 
            '<div style="text-align: left; font-size: 24px; font-weight: 700; line-height: 1.5; color: #fff;">' +
                '<p style="color: #1db954; font-size: 16px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 24px;">♪ Now Playing</p>' +
                '<p style="color: #fff; transition: color 0.3s;">' + currentSong.title + '</p>' +
                '<p style="color: #b3b3b3; margin-top: 16px;">(Instrumental Audio...)</p>' +
                '<p style="color: #b3b3b3; margin-top: 16px; font-size: 18px;">Lyrics are not officially synced for this Cloudinary track yet, but you\'re listening to ' + currentSong.artist + '!</p>' +
            '</div>';
        showSpotifyPanel('Lyrics', lyricsHTML);
    });
}

if (queueBtn) {
    queueBtn.addEventListener('click', () => {
        let queueHTML = '<h3 style="color: #b3b3b3; font-size: 14px; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px;">Next in Queue</h3>';

        let nextIndex = songIndex !== null ? (songIndex + 1) : 0;

        for (let i = 0; i < 5; i++) {
            const index = (nextIndex + i) % songs.length;
            const song = songs[index];

            queueHTML +=
                '<div style="display: flex; align-items: center; gap: 12px; margin-bottom: 8px; padding: 8px; border-radius: 6px; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background=\'#282828\'" onmouseout="this.style.background=\'transparent\'" onclick="loadAndPlaySong(' + index + ')">' +
                '<img src="' + song.cover + '" style="width: 48px; height: 48px; border-radius: 4px; object-fit: cover;" onerror="this.onerror=null; this.src=\'https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_CMYK_Green.png\';" />' +
                '<div style="flex: 1; overflow: hidden;">' +
                '<div style="font-size: 16px; font-weight: 500; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + song.title + '</div>' +
                '<div style="font-size: 14px; color: #b3b3b3; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + song.artist + '</div>' +
                '</div>' +
                '</div>';
        }
        showSpotifyPanel('Queue', queueHTML);
    });
}
if (deviceBtn) {
    deviceBtn.addEventListener('click', () => {
        const deviceHTML =
            '<div style="display: flex; align-items: center; gap: 16px; padding: 20px; background: #1db954; border-radius: 8px; color: #000; margin-bottom: 32px;">' +
            '<i class="fas fa-laptop" style="font-size: 32px;"></i>' +
            '<div>' +
            '<div style="font-weight: 700; font-size: 18px;">Listening On</div>' +
            '<div style="font-size: 14px; font-weight: 500; opacity: 0.9;">This Web Browser</div>' +
            '</div>' +
            '</div>' +
            '<h3 style="color: #b3b3b3; font-size: 14px; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px;">Select another device</h3>' +
            '<div style="display: flex; align-items: center; gap: 16px; padding: 12px 8px; border-radius: 6px; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background=\'#282828\'" onmouseout="this.style.background=\'transparent\'">' +
            '<i class="fas fa-mobile-alt" style="font-size: 28px; color: #b3b3b3; width: 32px; text-align: center;"></i>' +
            '<div>' +
            '<div style="font-weight: 600; font-size: 16px; color: #fff;">Sarat\'s iPhone</div>' +
            '<div style="font-size: 14px; color: #b3b3b3;">Spotify Connect</div>' +
            '</div>' +
            '</div>' +
            '<div style="display: flex; align-items: center; gap: 16px; padding: 12px 8px; border-radius: 6px; cursor: pointer; transition: background 0.2s;" onmouseover="this.style.background=\'#282828\'" onmouseout="this.style.background=\'transparent\'">' +
            '<i class="fas fa-tv" style="font-size: 24px; color: #b3b3b3; width: 32px; text-align: center;"></i>' +
            '<div>' +
            '<div style="font-weight: 600; font-size: 16px; color: #fff;">Living Room TV</div>' +
            '<div style="font-size: 14px; color: #b3b3b3;">Spotify Connect</div>' +
            '</div>' +
            '</div>';
        showSpotifyPanel('Connect to a device', deviceHTML);
    });
}

// Search feature
const sidebarSearch = document.getElementById('sidebar-search');

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        currentSearch = e.target.value.toLowerCase();
        renderSongs(currentFilter);
    });
}

if (sidebarSearch && searchInput) {
    sidebarSearch.addEventListener('click', () => {
        searchInput.focus();
    });
}

// Render Songs Grid Function
function renderSongs(filter) {
    if (!songsGrid) return;
    currentFilter = filter;
    songsGrid.innerHTML = '';

    songs.forEach((song, index) => {
        if (filter === 'liked' && !song.isLiked) return;
        if (currentSearch) {
            const titleMatch = song.title.toLowerCase().includes(currentSearch);
            const artistMatch = song.artist.toLowerCase().includes(currentSearch);
            if (!titleMatch && !artistMatch) return;
        }

        const card = document.createElement('div');
        card.className = 'song-card';
        card.dataset.index = index;
        card.style.background = '#181818';
        card.style.padding = '16px';
        card.style.borderRadius = '8px';
        card.style.cursor = 'pointer';
        card.style.transition = 'background 0.3s ease';

        card.onmouseover = () => { if (!card.classList.contains('playing')) card.style.background = '#282828'; };
        card.onmouseout = () => { if (!card.classList.contains('playing')) card.style.background = '#181818'; };

        card.innerHTML =
            '<div class="card-content">' +
            '<div class="card-image-container">' +
            '<img src="' + song.cover + '" alt="' + song.title + '" onerror="this.onerror=null; this.src=\'https://storage.googleapis.com/pr-newsroom-wp/1/2018/11/Spotify_Logo_CMYK_Green.png\';" style="width: 100%; border-radius: 4px; margin-bottom: 16px; box-shadow: 0 8px 24px rgba(0,0,0,0.5); aspect-ratio: 1/1; object-fit: cover; background: #282828; padding: ' + (song.cover === '' ? '40px' : '0') + ';" />' +
            '<div class="card-play-btn">' +
            '<i class="fas fa-play"></i>' +
            '</div>' +
            '<div class="playing-animation">' +
            '<div class="bar"></div>' +
            '<div class="bar"></div>' +
            '<div class="bar"></div>' +
            '</div>' +
            '</div>' +
            '<h4 style="font-size: 16px; font-weight: 700; margin-bottom: 8px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">' + song.title + '</h4>' +
            '<p style="font-size: 14px; color: #b3b3b3; line-height: 1.4;">' + song.artist + '</p>' +
            '</div>';

        card.onclick = () => {
            if (songIndex === index && isPlaying) {
                pauseSong();
            } else if (songIndex === index && !isPlaying) {
                playSong();
            } else {
                loadAndPlaySong(index);
            }
        };

        songsGrid.appendChild(card);
    });

    updatePlayingCard();
}

// Visual update for the currently playing card
function updatePlayingCard() {
    document.querySelectorAll('.song-card').forEach(card => {
        const idx = parseInt(card.dataset.index);
        if (idx === songIndex) {
            card.classList.add('playing');
            card.style.background = '#282828';
            const btnIcon = card.querySelector('.card-play-btn i');
            if (btnIcon) btnIcon.className = isPlaying ? 'fas fa-pause' : 'fas fa-play';
        } else {
            card.classList.remove('playing');
            card.style.background = '#181818';
            const btnIcon = card.querySelector('.card-play-btn i');
            if (btnIcon) btnIcon.className = 'fas fa-play';
        }
    });
}

// Initial render
renderSongs('all');

function loadAndPlaySong(index) {
    songIndex = index;
    const song = songs[songIndex];
    currentAudio.src = song.url;

    const coverEl = document.getElementById('current-cover');
    const titleEl = document.getElementById('current-title');
    const artistEl = document.getElementById('current-artist');

    if (coverEl) coverEl.src = song.cover;
    if (titleEl) titleEl.textContent = song.title;
    if (artistEl) artistEl.textContent = song.artist;

    if (likeBtn) {
        if (song.isLiked) {
            likeBtn.classList.remove('far');
            likeBtn.classList.add('fas');
            likeBtn.style.color = '#1db954';
        } else {
            likeBtn.classList.remove('fas');
            likeBtn.classList.add('far');
            likeBtn.style.color = '#b3b3b3';
        }
    }

    playSong();
}

function playSong() {
    currentAudio.play();
    isPlaying = true;
    if (playIcon) {
        playIcon.classList.remove('fa-play');
        playIcon.classList.add('fa-pause');
    }
    updatePlayingCard();
}

function pauseSong() {
    currentAudio.pause();
    isPlaying = false;
    if (playIcon) {
        playIcon.classList.remove('fa-pause');
        playIcon.classList.add('fa-play');
    }
    updatePlayingCard();
}

// 1. Play/Pause toggle
if (masterPlay) {
    masterPlay.addEventListener('click', (e) => {
        e.stopPropagation();
        if (isPlaying) {
            pauseSong();
        } else {
            if (songIndex === null) {
                loadAndPlaySong(0);
            } else {
                playSong();
            }
        }
    });
}

// 2. Previous Song
if (prevBtn) {
    prevBtn.addEventListener('click', () => {
        if (songIndex === null) songIndex = 0;
        songIndex = (songIndex - 1 + songs.length) % songs.length;
        loadAndPlaySong(songIndex);
    });
}

// 3. Next Song
if (nextBtn) {
    nextBtn.addEventListener('click', () => {
        if (songIndex === null) songIndex = 0;
        songIndex = (songIndex + 1) % songs.length;
        loadAndPlaySong(songIndex);
    });
}

// 4. Shuffle Song
if (shuffleBtn) {
    shuffleBtn.addEventListener('click', () => {
        if (songIndex === null) songIndex = 0;
        let newIndex = songIndex;
        while (newIndex === songIndex && songs.length > 1) {
            newIndex = Math.floor(Math.random() * songs.length);
        }
        loadAndPlaySong(newIndex);
    });
}

// 5. Repeat
if (repeatBtn) {
    repeatBtn.addEventListener('click', () => {
        isRepeat = !isRepeat;
        currentAudio.loop = isRepeat;
        repeatBtn.style.color = isRepeat ? '#1db954' : '#b3b3b3';
    });
}

// 6. Like Button
if (likeBtn) {
    likeBtn.addEventListener('click', () => {
        if (songIndex !== null) {
            songs[songIndex].isLiked = !songs[songIndex].isLiked;
            const isLiked = songs[songIndex].isLiked;

            if (isLiked) {
                likeBtn.classList.remove('far');
                likeBtn.classList.add('fas');
                likeBtn.style.color = '#1db954';
            } else {
                likeBtn.classList.remove('fas');
                likeBtn.classList.add('far');
                likeBtn.style.color = '#b3b3b3';
            }

            if (currentFilter === 'liked') renderSongs('liked');
        }
    });
}

// 7. Create Playlist
if (createPlaylistBtn) {
    createPlaylistBtn.addEventListener('click', () => {
        const name = prompt('Enter a name for your new playlist:');
        if (name && name.trim() !== '') {
            savePlaylistToCloud(name.trim());
        }
    });
}

// 8. Views
if (libraryBtn) libraryBtn.addEventListener('click', () => renderSongs('all'));
if (likedSongsBtn) likedSongsBtn.addEventListener('click', () => renderSongs('liked'));

// ====== VOLUME CONTROLS LOGIC ======
const volumeIcon = document.getElementById('volume-icon') || document.getElementById('mute-btn');
const volumeBar = document.getElementById('volume-bar') || document.getElementById('volume-wrapper');

if (volumeBar) {
    volumeBar.addEventListener('click', (e) => {
        const width = volumeBar.clientWidth;
        const clickX = e.offsetX;
        const volumeLevel = Math.max(0, Math.min(1, clickX / width));
        currentAudio.volume = volumeLevel;

        if (volumeBar.tagName.toLowerCase() === 'input') {
            volumeBar.value = volumeLevel;
        } else {
            const innerBar = volumeBar.querySelector('div') || volumeBar;
            innerBar.style.width = (volumeLevel * 100) + '%';
        }

        if (volumeIcon) {
            if (volumeLevel === 0) volumeIcon.className = 'fas fa-volume-mute control-icon';
            else if (volumeLevel < 0.5) volumeIcon.className = 'fas fa-volume-down control-icon';
            else volumeIcon.className = 'fas fa-volume-up control-icon';
        }
    });
}

if (volumeIcon) {
    let previousVolume = 1;
    volumeIcon.addEventListener('click', () => {
        if (currentAudio.volume > 0) {
            previousVolume = currentAudio.volume;
            currentAudio.volume = 0;
            volumeIcon.className = 'fas fa-volume-mute control-icon';

            if (volumeBar) {
                if (volumeBar.tagName.toLowerCase() === 'input') volumeBar.value = 0;
                else (volumeBar.querySelector('div') || volumeBar).style.width = '0%';
            }
        } else {
            currentAudio.volume = previousVolume > 0 ? previousVolume : 1;
            volumeIcon.className = currentAudio.volume < 0.5 ? 'fas fa-volume-down control-icon' : 'fas fa-volume-up control-icon';

            if (volumeBar) {
                if (volumeBar.tagName.toLowerCase() === 'input') volumeBar.value = currentAudio.volume;
                else (volumeBar.querySelector('div') || volumeBar).style.width = (currentAudio.volume * 100) + '%';
            }
        }
    });
}

// 11. Clickable Progress Bar
if (progressWrapper) {
    progressWrapper.addEventListener('click', (e) => {
        if (currentAudio.duration) {
            const width = progressWrapper.clientWidth;
            const clickX = e.offsetX;
            currentAudio.currentTime = (clickX / width) * currentAudio.duration;
        }
    });
}

// Progress Bar Updates
currentAudio.addEventListener('timeupdate', () => {
    if (currentAudio.duration) {
        const progressPercent = (currentAudio.currentTime / currentAudio.duration) * 100;
        const progressBar = document.getElementById('progress-bar');
        if (progressBar) progressBar.style.width = progressPercent + '%';

        const formatTime = (time) => {
            const min = Math.floor(time / 60);
            const sec = Math.floor(time % 60);
            return min + ':' + (sec < 10 ? '0' : '') + sec;
        };

        const currentTimeEl = document.getElementById('current-time');
        const totalTimeEl = document.getElementById('total-time');
        if (currentTimeEl) currentTimeEl.textContent = formatTime(currentAudio.currentTime);
        if (totalTimeEl) totalTimeEl.textContent = formatTime(currentAudio.duration);
    }
});

// Auto-play next
currentAudio.addEventListener('ended', () => {
    if (!currentAudio.loop) {
        if (songIndex === null) songIndex = 0;
        songIndex = (songIndex + 1) % songs.length;
        loadAndPlaySong(songIndex);
    }
});
