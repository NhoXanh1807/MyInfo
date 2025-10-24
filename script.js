// ========================================
// GLOBAL VARIABLES & STATE
// ========================================
let player;
let currentVideoIndex = 0;
let isPlaying = false;
let isShuffle = false;
let repeatMode = 0; // 0: no repeat, 1: repeat all, 2: repeat one
let currentVolume = 70;
let isDraggingProgress = false;
let updateInterval;

// Initial playlist with various music videos
let playlist = [
    {
        id: 'GBIIQ0kP15E',
        title: 'Amazing Music Video',
        duration: '3:45'
    },
    {
        id: 'dQw4w9WgXcQ',
        title: 'Rick Astley - Never Gonna Give You Up',
        duration: '3:33'
    },
    {
        id: 'kJQP7kiw5Fk',
        title: 'Luis Fonsi - Despacito ft. Daddy Yankee',
        duration: '4:41'
    },
    {
        id: '9bZkp7q19f0',
        title: 'PSY - GANGNAM STYLE',
        duration: '4:13'
    },
    {
        id: 'OPf0YbXqDm0',
        title: 'Mark Ronson - Uptown Funk ft. Bruno Mars',
        duration: '4:30'
    },
    {
        id: 'fRh_vgS2dFE',
        title: 'Justin Bieber - Sorry',
        duration: '3:20'
    },
    {
        id: 'RgKAFK5djSk',
        title: 'Wiz Khalifa - See You Again ft. Charlie Puth',
        duration: '3:58'
    },
    {
        id: '2Vv-BfVoq4g',
        title: 'Ed Sheeran - Perfect',
        duration: '4:23'
    }
];

// Settings
let settings = {
    quality: 'default',
    autoplay: true,
    showEqualizer: true
};

// ========================================
// YOUTUBE API INITIALIZATION
// ========================================
function onYouTubeIframeAPIReady() {
    player = new YT.Player('player', {
        height: '100%',
        width: '100%',
        videoId: playlist[currentVideoIndex].id,
        playerVars: {
            'playsinline': 1,
            'controls': 0,
            'modestbranding': 1,
            'rel': 0,
            'fs': 1
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': onPlayerError
        }
    });
}

function onPlayerReady(event) {
    console.log('Player is ready!');
    player.setVolume(currentVolume);
    updateVideoInfo();
    renderPlaylist();
    initializeControls();
    loadSettings();
}

function onPlayerStateChange(event) {
    if (event.data === YT.PlayerState.PLAYING) {
        isPlaying = true;
        updatePlayButton();
        startProgressUpdate();
        showEqualizer();
    } else if (event.data === YT.PlayerState.PAUSED) {
        isPlaying = false;
        updatePlayButton();
        stopProgressUpdate();
        hideEqualizer();
    } else if (event.data === YT.PlayerState.ENDED) {
        handleVideoEnd();
    } else if (event.data === YT.PlayerState.BUFFERING) {
        showEqualizer();
    }
}

function onPlayerError(event) {
    console.error('Player error:', event.data);
    alert('Error loading video. Trying next video...');
    playNext();
}

// ========================================
// PLAYER CONTROLS
// ========================================
function togglePlay() {
    if (isPlaying) {
        player.pauseVideo();
    } else {
        player.playVideo();
    }
}

function playVideo(index) {
    if (index >= 0 && index < playlist.length) {
        currentVideoIndex = index;
        player.loadVideoById(playlist[index].id);
        updateVideoInfo();
        updatePlaylistUI();
    }
}

function playNext() {
    let nextIndex;

    if (repeatMode === 2) {
        // Repeat one - play same video
        nextIndex = currentVideoIndex;
    } else if (isShuffle) {
        // Shuffle - random video
        nextIndex = Math.floor(Math.random() * playlist.length);
        // Make sure it's different from current (if playlist has more than 1 video)
        if (playlist.length > 1) {
            while (nextIndex === currentVideoIndex) {
                nextIndex = Math.floor(Math.random() * playlist.length);
            }
        }
    } else {
        // Normal - next video
        nextIndex = currentVideoIndex + 1;
        if (nextIndex >= playlist.length) {
            if (repeatMode === 1) {
                // Repeat all - go to first
                nextIndex = 0;
            } else {
                // No repeat - stop
                return;
            }
        }
    }

    playVideo(nextIndex);
}

function playPrevious() {
    let prevIndex;

    if (isShuffle) {
        // Shuffle - random video
        prevIndex = Math.floor(Math.random() * playlist.length);
        if (playlist.length > 1) {
            while (prevIndex === currentVideoIndex) {
                prevIndex = Math.floor(Math.random() * playlist.length);
            }
        }
    } else {
        // Normal - previous video
        prevIndex = currentVideoIndex - 1;
        if (prevIndex < 0) {
            prevIndex = playlist.length - 1;
        }
    }

    playVideo(prevIndex);
}

function handleVideoEnd() {
    if (settings.autoplay) {
        playNext();
    } else {
        isPlaying = false;
        updatePlayButton();
        hideEqualizer();
    }
}

function toggleShuffle() {
    isShuffle = !isShuffle;
    const shuffleBtn = document.getElementById('shuffleBtn');
    if (isShuffle) {
        shuffleBtn.classList.add('active');
    } else {
        shuffleBtn.classList.remove('active');
    }
}

function toggleRepeat() {
    repeatMode = (repeatMode + 1) % 3;
    const repeatBtn = document.getElementById('repeatBtn');
    const icon = repeatBtn.querySelector('i');

    repeatBtn.classList.remove('active');
    icon.classList.remove('fa-redo', 'fa-redo-alt', 'fa-repeat');

    if (repeatMode === 0) {
        // No repeat
        icon.className = 'fas fa-redo';
    } else if (repeatMode === 1) {
        // Repeat all
        repeatBtn.classList.add('active');
        icon.className = 'fas fa-redo';
    } else if (repeatMode === 2) {
        // Repeat one
        repeatBtn.classList.add('active');
        icon.className = 'fas fa-redo-alt';
        // Add a "1" indicator
        repeatBtn.style.position = 'relative';
    }
}

// ========================================
// VOLUME CONTROLS
// ========================================
function setVolume(volume) {
    currentVolume = volume;
    if (player && player.setVolume) {
        player.setVolume(volume);
    }
    updateVolumeIcon(volume);
}

function updateVolumeIcon(volume) {
    const volumeBtn = document.getElementById('volumeBtn');
    const icon = volumeBtn.querySelector('i');

    icon.classList.remove('fa-volume-up', 'fa-volume-down', 'fa-volume-mute', 'fa-volume-off');

    if (volume === 0) {
        icon.classList.add('fa-volume-mute');
    } else if (volume < 50) {
        icon.classList.add('fa-volume-down');
    } else {
        icon.classList.add('fa-volume-up');
    }
}

function toggleMute() {
    if (currentVolume > 0) {
        // Mute
        setVolume(0);
        document.getElementById('volumeSlider').value = 0;
    } else {
        // Unmute to 70%
        setVolume(70);
        document.getElementById('volumeSlider').value = 70;
    }
}

// ========================================
// PROGRESS BAR
// ========================================
function updateProgress() {
    if (!player || !player.getDuration || isDraggingProgress) return;

    const currentTime = player.getCurrentTime();
    const duration = player.getDuration();

    if (duration > 0) {
        const percentage = (currentTime / duration) * 100;
        const progressFilled = document.getElementById('progressFilled');
        const progressHandle = document.getElementById('progressHandle');

        progressFilled.style.width = percentage + '%';
        progressHandle.style.left = percentage + '%';

        // Update time displays
        document.getElementById('currentTime').textContent = formatTime(currentTime);
        document.getElementById('totalTime').textContent = formatTime(duration);
    }
}

function seekTo(percentage) {
    if (!player || !player.getDuration) return;

    const duration = player.getDuration();
    const seekTime = (percentage / 100) * duration;
    player.seekTo(seekTime, true);
}

function startProgressUpdate() {
    stopProgressUpdate();
    updateInterval = setInterval(updateProgress, 100);
}

function stopProgressUpdate() {
    if (updateInterval) {
        clearInterval(updateInterval);
        updateInterval = null;
    }
}

// ========================================
// UI UPDATES
// ========================================
function updatePlayButton() {
    const playBtn = document.getElementById('playBtn');
    const icon = playBtn.querySelector('i');

    if (isPlaying) {
        icon.classList.remove('fa-play');
        icon.classList.add('fa-pause');
    } else {
        icon.classList.remove('fa-pause');
        icon.classList.add('fa-play');
    }
}

function updateVideoInfo() {
    const video = playlist[currentVideoIndex];
    document.getElementById('videoTitle').textContent = video.title;
    document.getElementById('duration').innerHTML = `<i class="fas fa-clock"></i> ${video.duration}`;

    // Update page title
    document.title = `${video.title} - Music & Video Player`;
}

function updatePlaylistUI() {
    const items = document.querySelectorAll('.playlist-item');
    items.forEach((item, index) => {
        if (index === currentVideoIndex) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
}

// ========================================
// PLAYLIST MANAGEMENT
// ========================================
function renderPlaylist() {
    const container = document.getElementById('playlistItems');
    container.innerHTML = '';

    playlist.forEach((video, index) => {
        const item = document.createElement('div');
        item.className = 'playlist-item';
        if (index === currentVideoIndex) {
            item.classList.add('active');
        }

        item.innerHTML = `
            <div class="item-number">${index + 1}</div>
            <div class="item-info">
                <div class="item-title">${video.title}</div>
                <div class="item-duration">${video.duration}</div>
            </div>
            <div class="item-actions">
                <button class="item-action-btn" onclick="removeFromPlaylist(${index})" title="Remove">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        item.addEventListener('click', (e) => {
            if (!e.target.closest('.item-actions')) {
                playVideo(index);
            }
        });

        container.appendChild(item);
    });
}

function addToPlaylist(videoId, videoTitle) {
    if (!videoId) return;

    // Extract video ID if full URL is provided
    const videoIdMatch = videoId.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
    if (videoIdMatch) {
        videoId = videoIdMatch[1];
    }

    // Default title if not provided
    if (!videoTitle) {
        videoTitle = `Video ${playlist.length + 1}`;
    }

    playlist.push({
        id: videoId,
        title: videoTitle,
        duration: '0:00'
    });

    renderPlaylist();
    showNotification('Video added to playlist!');
}

function removeFromPlaylist(index) {
    if (playlist.length <= 1) {
        showNotification('Cannot remove the last video!');
        return;
    }

    playlist.splice(index, 1);

    // Adjust current index if needed
    if (index < currentVideoIndex) {
        currentVideoIndex--;
    } else if (index === currentVideoIndex) {
        // If removing current video, play next one
        if (currentVideoIndex >= playlist.length) {
            currentVideoIndex = 0;
        }
        playVideo(currentVideoIndex);
    }

    renderPlaylist();
    showNotification('Video removed from playlist!');
}

function clearPlaylist() {
    if (confirm('Are you sure you want to clear the entire playlist?')) {
        // Keep only the current playing video
        const currentVideo = playlist[currentVideoIndex];
        playlist = [currentVideo];
        currentVideoIndex = 0;
        renderPlaylist();
        showNotification('Playlist cleared!');
    }
}

function searchPlaylist(query) {
    const items = document.querySelectorAll('.playlist-item');
    const lowerQuery = query.toLowerCase();

    items.forEach(item => {
        const title = item.querySelector('.item-title').textContent.toLowerCase();
        if (title.includes(lowerQuery)) {
            item.style.display = 'flex';
        } else {
            item.style.display = 'none';
        }
    });
}

// ========================================
// MODALS
// ========================================
function showModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('show');
}

function hideModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('show');
}

function handleAddVideo() {
    const urlInput = document.getElementById('videoUrlInput');
    const titleInput = document.getElementById('videoTitleInput');

    const url = urlInput.value.trim();
    const title = titleInput.value.trim();

    if (url) {
        addToPlaylist(url, title);
        urlInput.value = '';
        titleInput.value = '';
        hideModal('addVideoModal');
    } else {
        alert('Please enter a video URL or ID');
    }
}

// ========================================
// SETTINGS
// ========================================
function loadSettings() {
    const savedSettings = localStorage.getItem('playerSettings');
    if (savedSettings) {
        settings = JSON.parse(savedSettings);
    }

    // Apply settings
    document.getElementById('qualitySelect').value = settings.quality;
    document.getElementById('autoplayCheckbox').checked = settings.autoplay;
    document.getElementById('equalizerCheckbox').checked = settings.showEqualizer;

    if (!settings.showEqualizer) {
        document.getElementById('equalizer').classList.add('hidden');
    }
}

function saveSettings() {
    settings.quality = document.getElementById('qualitySelect').value;
    settings.autoplay = document.getElementById('autoplayCheckbox').checked;
    settings.showEqualizer = document.getElementById('equalizerCheckbox').checked;

    localStorage.setItem('playerSettings', JSON.stringify(settings));

    // Apply equalizer setting
    const equalizer = document.getElementById('equalizer');
    if (settings.showEqualizer) {
        equalizer.classList.remove('hidden');
    } else {
        equalizer.classList.add('hidden');
    }

    showNotification('Settings saved!');
}

// ========================================
// THEME TOGGLE
// ========================================
function toggleTheme() {
    document.body.classList.toggle('light-theme');
    const themeBtn = document.getElementById('themeToggle');
    const icon = themeBtn.querySelector('i');

    if (document.body.classList.contains('light-theme')) {
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
        localStorage.setItem('theme', 'light');
    } else {
        icon.classList.remove('fa-moon');
        icon.classList.add('fa-sun');
        localStorage.setItem('theme', 'dark');
    }
}

function loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
        const icon = document.getElementById('themeToggle').querySelector('i');
        icon.classList.remove('fa-sun');
        icon.classList.add('fa-moon');
    }
}

// ========================================
// FULLSCREEN
// ========================================
function toggleFullscreen() {
    const container = document.querySelector('.player-container');

    if (!document.fullscreenElement) {
        if (container.requestFullscreen) {
            container.requestFullscreen();
        } else if (container.webkitRequestFullscreen) {
            container.webkitRequestFullscreen();
        } else if (container.msRequestFullscreen) {
            container.msRequestFullscreen();
        }
    } else {
        if (document.exitFullscreen) {
            document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
        } else if (document.msExitFullscreen) {
            document.msExitFullscreen();
        }
    }
}

// ========================================
// EQUALIZER
// ========================================
function showEqualizer() {
    if (settings.showEqualizer) {
        const equalizer = document.getElementById('equalizer');
        equalizer.classList.remove('hidden');
    }
}

function hideEqualizer() {
    const equalizer = document.getElementById('equalizer');
    equalizer.classList.add('hidden');
}

// ========================================
// UTILITY FUNCTIONS
// ========================================
function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%);
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
        z-index: 10000;
        animation: slideDown 0.5s ease, fadeOut 0.5s ease 2.5s;
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// ========================================
// EVENT LISTENERS INITIALIZATION
// ========================================
function initializeControls() {
    // Play/Pause button
    document.getElementById('playBtn').addEventListener('click', togglePlay);
    document.getElementById('playOverlay').addEventListener('click', togglePlay);

    // Next/Previous buttons
    document.getElementById('nextBtn').addEventListener('click', playNext);
    document.getElementById('prevBtn').addEventListener('click', playPrevious);

    // Shuffle and Repeat buttons
    document.getElementById('shuffleBtn').addEventListener('click', toggleShuffle);
    document.getElementById('repeatBtn').addEventListener('click', toggleRepeat);

    // Volume controls
    document.getElementById('volumeBtn').addEventListener('click', toggleMute);
    document.getElementById('volumeSlider').addEventListener('input', (e) => {
        setVolume(parseInt(e.target.value));
    });

    // Progress bar
    const progressBar = document.getElementById('progressBar');

    progressBar.addEventListener('mousedown', (e) => {
        isDraggingProgress = true;
        handleProgressClick(e);
    });

    progressBar.addEventListener('mousemove', (e) => {
        if (isDraggingProgress) {
            handleProgressClick(e);
        }
    });

    document.addEventListener('mouseup', () => {
        isDraggingProgress = false;
    });

    progressBar.addEventListener('click', handleProgressClick);

    // Settings button
    document.getElementById('settingsBtn').addEventListener('click', () => {
        showModal('settingsModal');
    });

    document.getElementById('closeSettingsBtn').addEventListener('click', () => {
        saveSettings();
        hideModal('settingsModal');
    });

    // Add video button
    document.getElementById('addVideoBtn').addEventListener('click', () => {
        showModal('addVideoModal');
    });

    document.getElementById('closeModalBtn').addEventListener('click', () => {
        hideModal('addVideoModal');
    });

    document.getElementById('cancelBtn').addEventListener('click', () => {
        hideModal('addVideoModal');
    });

    document.getElementById('confirmAddBtn').addEventListener('click', handleAddVideo);

    // Clear playlist button
    document.getElementById('clearPlaylistBtn').addEventListener('click', clearPlaylist);

    // Search input
    document.getElementById('searchInput').addEventListener('input', (e) => {
        searchPlaylist(e.target.value);
    });

    // Theme toggle
    document.getElementById('themeToggle').addEventListener('click', toggleTheme);

    // Fullscreen toggle
    document.getElementById('fullscreenBtn').addEventListener('click', toggleFullscreen);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeyboardShortcuts);

    // Modal backdrop click
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
            }
        });
    });

    // Enter key in add video modal
    document.getElementById('videoUrlInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddVideo();
        }
    });

    document.getElementById('videoTitleInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleAddVideo();
        }
    });
}

function handleProgressClick(e) {
    const progressBar = document.getElementById('progressBar');
    const rect = progressBar.getBoundingClientRect();
    const percentage = ((e.clientX - rect.left) / rect.width) * 100;
    seekTo(percentage);
}

function handleKeyboardShortcuts(e) {
    // Don't trigger shortcuts when typing in inputs
    if (e.target.tagName === 'INPUT') return;

    switch(e.key.toLowerCase()) {
        case ' ':
        case 'k':
            e.preventDefault();
            togglePlay();
            break;
        case 'arrowright':
            e.preventDefault();
            if (player && player.getCurrentTime) {
                player.seekTo(player.getCurrentTime() + 5, true);
            }
            break;
        case 'arrowleft':
            e.preventDefault();
            if (player && player.getCurrentTime) {
                player.seekTo(player.getCurrentTime() - 5, true);
            }
            break;
        case 'arrowup':
            e.preventDefault();
            const newVolumeUp = Math.min(100, currentVolume + 10);
            setVolume(newVolumeUp);
            document.getElementById('volumeSlider').value = newVolumeUp;
            break;
        case 'arrowdown':
            e.preventDefault();
            const newVolumeDown = Math.max(0, currentVolume - 10);
            setVolume(newVolumeDown);
            document.getElementById('volumeSlider').value = newVolumeDown;
            break;
        case 'n':
            e.preventDefault();
            playNext();
            break;
        case 'p':
            e.preventDefault();
            playPrevious();
            break;
        case 'm':
            e.preventDefault();
            toggleMute();
            break;
        case 'f':
            e.preventDefault();
            toggleFullscreen();
            break;
        case 's':
            e.preventDefault();
            toggleShuffle();
            break;
        case 'r':
            e.preventDefault();
            toggleRepeat();
            break;
    }
}

// ========================================
// INITIALIZATION ON PAGE LOAD
// ========================================
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();

    // Show loading message
    console.log('Initializing Music & Video Player...');
    console.log('Keyboard Shortcuts:');
    console.log('Space/K - Play/Pause');
    console.log('N - Next video');
    console.log('P - Previous video');
    console.log('M - Mute/Unmute');
    console.log('F - Fullscreen');
    console.log('S - Shuffle');
    console.log('R - Repeat');
    console.log('Arrow Up/Down - Volume');
    console.log('Arrow Left/Right - Seek');
});

// ========================================
// FADE OUT ANIMATION FOR NOTIFICATIONS
// ========================================
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeOut {
        from { opacity: 1; }
        to { opacity: 0; }
    }
`;
document.head.appendChild(style);
