/**
 * Advanced Music Player with Persistent Playlist
 * A feature-rich music player with playlist management, controls, and modern UI
 */
class MusicPlayer {
    constructor() {
        // Player state
        this.currentTrackIndex = 0;
        this.isPlaying = false;
        this.isShuffle = false;
        this.isRepeat = false;
        this.isAutoplay = false;
        this.currentVolume = 0.7;
        this.isMuted = false;
        this.previousVolume = 0.7;

        // Default playlist (will be merged with saved data)
        this.defaultPlaylist = [
            {
                id: 1,
                title: "Saiyaara Title Song",
                artist: "Faheem Abdullah",
                album: "Saiyaara",
                duration: "3:24",
                icon: "🎵",
                src: "Songs/Title Track Saiyaara 320 Kbps.mp3",
                isDefault: true // Mark as default song
            },
            {
                id: 2,
                title: "At Peace",
                artist: "Karan Aujla",
                album: "At Peace",
                duration: "4:12",
                icon: "🌙",
                src: "Songs/At Peace - (Raag.Fm).mp3",
                isDefault: true
            },
            {
                id: 3,
                title: "Sapphire",
                artist: "Ed Sheeran",
                album: "Sapphire",
                duration: "3:45",
                icon: "⚡",
                src: "Songs/Sapphire - (Raag.Fm).mp3",
                isDefault: true
            },
            {
                id: 4,
                title: "Aavan Jaavan",
                artist: "Arijit Singh, Nikhita Gandhi",
                album: "Aavan Jaavan",
                duration: "5:18",
                icon: "🌊",
                src: "Songs/Aavan Jaavan - (Raag.Fm).mp3",
                isDefault: true
            }
        ];

        // Playlist management
        this.nextId = 5; // Starting from 5 since we have 4 default songs
        this.playlist = [];

        // Session storage for persistence during page session
        this.sessionData = {
            playlist: [],
            playerState: {},
            nextId: 5
        };

        // Initialize player
        this.initializeElements();
        this.loadState(); // Load saved state first
        this.bindEvents();
        this.setupInitialState();
        this.renderPlaylist();
        this.updatePlaylistStats();
    }

    initializeElements() {
        // Audio element
        this.audio = document.getElementById('audioPlayer');

        // Display elements
        this.albumCover = document.getElementById('albumCover');
        this.songTitle = document.getElementById('songTitle');
        this.artistName = document.getElementById('artistName');
        this.albumName = document.getElementById('albumName');

        // Progress elements
        this.progressBar = document.getElementById('progressBar');
        this.progressFill = document.getElementById('progressFill');
        this.progressThumb = document.getElementById('progressThumb');
        this.currentTime = document.getElementById('currentTime');
        this.totalTime = document.getElementById('totalTime');

        // Control buttons
        this.playPauseBtn = document.getElementById('playPauseBtn');
        this.prevBtn = document.getElementById('prevBtn');
        this.nextBtn = document.getElementById('nextBtn');
        this.shuffleBtn = document.getElementById('shuffleBtn');
        this.repeatBtn = document.getElementById('repeatBtn');

        // Volume elements
        this.volumeFill = document.getElementById('volumeFill');
        this.volumeBtn = document.getElementById('volumeBtn');
        this.volumeSlider = document.getElementById('volumeSlider');
        this.volumePercentage = document.getElementById('volumePercentage');
        this.volumeBar = document.getElementById('volumeBar');

        // Feature toggles
        this.autoplayToggle = document.getElementById('autoplayToggle');
        this.playlistToggleBtn = document.getElementById('playlistToggleBtn');

        // Playlist elements
        this.playlistContainer = document.getElementById('playlistContainer');
        this.playlistElement = document.getElementById('playlist');
        this.closePlaylistBtn = document.getElementById('closePlaylist');
        this.playlistCount = document.getElementById('playlistCount');
        this.playlistDuration = document.getElementById('playlistDuration');

        // Playlist management elements
        this.addSongBtn = document.getElementById('addSongBtn');
        this.clearPlaylistBtn = document.getElementById('clearPlaylistBtn');
        this.addSongModal = document.getElementById('addSongModal');
        this.closeAddSongModal = document.getElementById('closeAddSongModal');
        this.cancelAddSong = document.getElementById('cancelAddSong');
        this.confirmAddSong = document.getElementById('confirmAddSong');

        // Form elements
        this.songTitleInput = document.getElementById('songTitleInput');
        this.artistInput = document.getElementById('artistInput');
        this.albumInput = document.getElementById('albumInput');
        this.durationInput = document.getElementById('durationInput');
        this.iconInput = document.getElementById('iconInput');
        this.audioFileInput = document.getElementById('audioFileInput');
        this.audioUrlInput = document.getElementById('audioUrlInput');
    }

    bindEvents() {
        // Audio events
        this.audio.addEventListener('loadedmetadata', () => this.handleLoadedMetadata());
        this.audio.addEventListener('timeupdate', () => this.handleTimeUpdate());
        this.audio.addEventListener('ended', () => this.handleTrackEnded());
        this.audio.addEventListener('error', () => this.handleAudioError());
        this.audio.addEventListener('loadstart', () => this.handleLoadStart());
        this.audio.addEventListener('canplay', () => this.handleCanPlay());

        // Control button events
        this.playPauseBtn.addEventListener('click', () => this.togglePlayPause());
        this.prevBtn.addEventListener('click', () => this.playPreviousTrack());
        this.nextBtn.addEventListener('click', () => this.playNextTrack());
        this.shuffleBtn.addEventListener('click', () => this.toggleShuffle());
        this.repeatBtn.addEventListener('click', () => this.toggleRepeat());

        // Progress bar events
        this.progressBar.addEventListener('click', (e) => this.handleProgressClick(e));
        this.progressBar.addEventListener('mousedown', (e) => this.handleProgressDragStart(e));

        // Volume events
        this.volumeBtn.addEventListener('click', () => this.toggleMute());
        this.volumeSlider.addEventListener('input', (e) => this.handleVolumeChange(e));

        if (this.volumeBar) {
            this.volumeBar.addEventListener('click', (e) => this.handleVolumeContainerClick(e));
        }

        // Feature toggle events
        this.autoplayToggle.addEventListener('click', () => this.toggleAutoplay());
        this.playlistToggleBtn.addEventListener('click', () => this.showPlaylist());
        this.closePlaylistBtn.addEventListener('click', () => this.hidePlaylist());

        // Playlist management events
        this.addSongBtn.addEventListener('click', () => this.showAddSongModal());
        this.clearPlaylistBtn.addEventListener('click', () => this.clearPlaylist());
        this.closeAddSongModal.addEventListener('click', () => this.hideAddSongModal());
        this.cancelAddSong.addEventListener('click', () => this.hideAddSongModal());
        this.confirmAddSong.addEventListener('click', () => this.addNewSong());

        // Modal backdrop click
        this.addSongModal.addEventListener('click', (e) => {
            if (e.target === this.addSongModal) {
                this.hideAddSongModal();
            }
        });

        // File input change
        this.audioFileInput.addEventListener('change', (e) => this.handleFileUpload(e));

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));

        // Window events - Save state before leaving
        window.addEventListener('beforeunload', () => this.saveState());

        // Save state periodically (every 30 seconds)
        setInterval(() => this.saveState(), 30000);
    }

    setupInitialState() {
        // Set initial volume
        this.setVolume(this.currentVolume);

        // Load first track if playlist exists
        if (this.playlist.length > 0) {
            this.loadTrack(this.currentTrackIndex);
        }

        // Update UI
        this.updateVolumeDisplay();
    }

    /**
     * Save player state to session memory
     */
    saveState() {
        try {
            // Filter out default songs and only save user-added songs
            const userSongs = this.playlist.filter(song => !song.isDefault);

            this.sessionData = {
                playlist: userSongs,
                playerState: {
                    currentVolume: this.currentVolume,
                    isMuted: this.isMuted,
                    previousVolume: this.previousVolume,
                    isShuffle: this.isShuffle,
                    isRepeat: this.isRepeat,
                    isAutoplay: this.isAutoplay,
                    currentTrackIndex: this.currentTrackIndex
                },
                nextId: this.nextId,
                timestamp: Date.now()
            };

            // Store in window object for session persistence
            window.musicPlayerData = this.sessionData;

            console.log('Player state saved successfully', {
                userSongsCount: userSongs.length,
                totalSongs: this.playlist.length
            });
        } catch (error) {
            console.error('Error saving state:', error);
        }
    }

    /**
     * Load player state from session memory
     */
    loadState() {
        try {
            // Try to load from window object (session memory)
            const savedData = window.musicPlayerData;

            if (savedData && savedData.timestamp) {
                // Check if data is from current session (within last hour)
                const oneHour = 60 * 60 * 1000;
                const dataAge = Date.now() - savedData.timestamp;

                if (dataAge < oneHour) {
                    // Merge default playlist with saved user songs
                    const userSongs = savedData.playlist || [];
                    this.playlist = [...this.defaultPlaylist, ...userSongs];

                    // Restore player state
                    if (savedData.playerState) {
                        const state = savedData.playerState;
                        this.currentVolume = state.currentVolume || 0.7;
                        this.isMuted = state.isMuted || false;
                        this.previousVolume = state.previousVolume || 0.7;
                        this.isShuffle = state.isShuffle || false;
                        this.isRepeat = state.isRepeat || false;
                        this.isAutoplay = state.isAutoplay || false;
                        this.currentTrackIndex = Math.min(state.currentTrackIndex || 0, this.playlist.length - 1);
                    }

                    // Restore next ID
                    this.nextId = savedData.nextId || 5;

                    console.log('Player state loaded successfully', {
                        userSongsRestored: userSongs.length,
                        totalSongs: this.playlist.length
                    });
                    return;
                }
            }

            // If no valid saved data, use default playlist
            this.playlist = [...this.defaultPlaylist];
            console.log('Using default playlist');

        } catch (error) {
            console.error('Error loading state:', error);
            this.playlist = [...this.defaultPlaylist];
        }
    }

    /**
     * Export playlist as JSON for backup
     */
    exportPlaylist() {
        const userSongs = this.playlist.filter(song => !song.isDefault);
        const exportData = {
            playlist: userSongs,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });

        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = 'music-playlist-backup.json';
        link.click();

        console.log('Playlist exported successfully');
    }

    /**
     * Import playlist from JSON file
     */
    importPlaylist(event) {
        const file = event.target.files[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const importData = JSON.parse(e.target.result);
                if (importData.playlist && Array.isArray(importData.playlist)) {
                    // Add imported songs to current playlist
                    importData.playlist.forEach(song => {
                        if (song.title && song.artist) {
                            song.id = this.nextId++;
                            song.isDefault = false;
                            this.playlist.push(song);
                        }
                    });

                    this.renderPlaylist();
                    this.updatePlaylistStats();
                    this.saveState();
                    console.log(`Imported ${importData.playlist.length} songs`);
                    alert(`Successfully imported ${importData.playlist.length} songs!`);
                }
            } catch (error) {
                console.error('Error importing playlist:', error);
                alert('Error importing playlist. Please check the file format.');
            }
        };
        reader.readAsText(file);
    }

    // [Keep all other existing methods the same - just updating addNewSong to ensure persistence]

    /**
     * Add new song to playlist with immediate save
     */
    addNewSong() {
        const title = this.songTitleInput.value.trim();
        const artist = this.artistInput.value.trim();
        const album = this.albumInput.value.trim();
        const duration = this.durationInput.value.trim();
        const icon = this.iconInput.value.trim() || '🎵';
        const audioFile = this.audioFileInput.files[0];
        const audioUrl = this.audioUrlInput.value.trim();

        if (!title || !artist) {
            alert('Please enter at least a title and artist.');
            return;
        }

        let src = '';
        if (audioFile) {
            src = URL.createObjectURL(audioFile);
        } else if (audioUrl) {
            src = audioUrl;
        } else {
            alert('Please provide either an audio file or URL.');
            return;
        }

        const newSong = {
            id: this.nextId++,
            title: title,
            artist: artist,
            album: album || 'Unknown Album',
            duration: duration || '0:00',
            icon: icon,
            src: src,
            isDefault: false // Mark as user-added song
        };

        this.playlist.push(newSong);
        this.renderPlaylist();
        this.updatePlaylistStats();
        this.hideAddSongModal();

        // Immediately save state after adding new song
        this.saveState();

        console.log('New song added and saved:', newSong.title);
    }

    /**
     * Remove song from playlist with immediate save
     */
    removeSong(index) {
        const song = this.playlist[index];

        // Prevent removal of default songs
        if (song.isDefault) {
            alert('Cannot remove default songs from the playlist.');
            return;
        }

        if (confirm('Remove this song from the playlist?')) {
            this.playlist.splice(index, 1);

            // Update current track index if affected
            if (this.currentTrackIndex === index) {
                if (this.currentTrackIndex >= this.playlist.length) {
                    this.currentTrackIndex = Math.max(0, this.playlist.length - 1);
                }
                if (this.playlist.length > 0) {
                    this.loadTrack(this.currentTrackIndex);
                } else {
                    this.pauseTrack();
                    this.resetProgress();
                    this.songTitle.textContent = 'Select a Song';
                    this.artistName.textContent = 'Artist';
                    this.albumName.textContent = 'Album';
                    this.albumCover.textContent = '🎵';
                }
            } else if (this.currentTrackIndex > index) {
                this.currentTrackIndex--;
            }

            this.renderPlaylist();
            this.updatePlaylistStats();
            this.saveState(); // Save immediately after removal
        }
    }

    // [Include all other existing methods - loadTrack, togglePlayPause, playTrack, etc.]
    // I'm including the key methods below, but you should keep all your existing methods

    loadTrack(index) {
        if (index < 0 || index >= this.playlist.length) return;

        this.currentTrackIndex = index;
        const track = this.playlist[index];

        this.audio.src = track.src;
        this.updateTrackDisplay(track);
        this.updatePlaylistActive();
        this.resetProgress();
        this.audio.load();

        this.saveState(); // Save when track changes
    }

    updateTrackDisplay(track) {
        this.albumCover.textContent = track.icon;
        this.songTitle.textContent = track.title;
        this.artistName.textContent = track.artist;
        this.albumName.textContent = track.album;
        this.totalTime.textContent = track.duration;
    }

    async togglePlayPause() {
        if (this.isPlaying) {
            this.pauseTrack();
        } else {
            await this.playTrack();
        }
    }

    async playTrack() {
        try {
            await this.audio.play();
            this.isPlaying = true;
            this.updatePlayButton();
            this.albumCover.classList.add('playing');
        } catch (error) {
            console.error('Playback failed:', error);
            this.handleAudioError();
        }
    }

    pauseTrack() {
        this.audio.pause();
        this.isPlaying = false;
        this.updatePlayButton();
        this.albumCover.classList.remove('playing');
    }

    playNextTrack() {
        let nextIndex;
        if (this.isShuffle) {
            nextIndex = this.getRandomTrackIndex();
        } else {
            nextIndex = this.currentTrackIndex + 1;
            if (nextIndex >= this.playlist.length) {
                nextIndex = 0;
            }
        }
        this.loadTrack(nextIndex);
        if (this.isPlaying) {
            this.playTrack();
        }
    }

    playPreviousTrack() {
        let prevIndex;
        if (this.isShuffle) {
            prevIndex = this.getRandomTrackIndex();
        } else {
            prevIndex = this.currentTrackIndex - 1;
            if (prevIndex < 0) {
                prevIndex = this.playlist.length - 1;
            }
        }
        this.loadTrack(prevIndex);
        if (this.isPlaying) {
            this.playTrack();
        }
    }

    getRandomTrackIndex() {
        let randomIndex;
        do {
            randomIndex = Math.floor(Math.random() * this.playlist.length);
        } while (randomIndex === this.currentTrackIndex && this.playlist.length > 1);
        return randomIndex;
    }

    toggleShuffle() {
        this.isShuffle = !this.isShuffle;
        this.shuffleBtn.classList.toggle('active', this.isShuffle);
        this.saveState();
    }

    toggleRepeat() {
        this.isRepeat = !this.isRepeat;
        this.repeatBtn.classList.toggle('active', this.isRepeat);
        this.saveState();
    }

    toggleAutoplay() {
        this.isAutoplay = !this.isAutoplay;
        this.autoplayToggle.classList.toggle('active', this.isAutoplay);
        this.saveState();
    }

    setVolume(volume) {
        this.currentVolume = Math.max(0, Math.min(1, volume));
        this.audio.volume = this.currentVolume;
        this.updateVolumeDisplay();
        this.saveState();
    }

    handleVolumeContainerClick(e) {
        if (e.target === this.volumeSlider) return;

        const rect = this.volumeBar.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const containerWidth = rect.width;
        const newVolume = Math.max(0, Math.min(1, clickX / containerWidth));

        this.setVolume(newVolume);

        if (newVolume > 0 && this.isMuted) {
            this.isMuted = false;
            this.updateVolumeIcon();
        }
    }

    toggleMute() {
        if (this.isMuted || this.currentVolume === 0) {
            const restoreVolume = this.previousVolume > 0 ? this.previousVolume : 0.5;
            this.setVolume(restoreVolume);
            this.isMuted = false;
        } else {
            this.previousVolume = this.currentVolume;
            this.setVolume(0);
            this.isMuted = true;
        }
        this.updateVolumeIcon();
    }

    updateVolumeDisplay() {
        const percentage = Math.round(this.currentVolume * 100);
        this.volumeSlider.value = percentage;
        this.volumePercentage.textContent = percentage + '%';

        if (this.volumeFill) {
            this.volumeFill.style.width = percentage + '%';
        }

        this.updateVolumeIcon();
        this.isMuted = (this.currentVolume === 0);
    }

    updateVolumeIcon() {
        const volumeIcon = this.volumeBtn.querySelector('.volume-icon');
        let iconPath;

        if (this.isMuted || this.currentVolume === 0) {
            iconPath = "M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.2.05-.41.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zM4.27 3L3 4.27 7.73 9H3v6h4l5 5v-6.73l4.25 4.25c-.67.52-1.42.93-2.25 1.18v2.06c1.38-.31 2.63-.95 3.69-1.81L19.73 21 21 19.73l-9-9L4.27 3zM12 4L9.91 6.09 12 8.18V4z";
        } else if (this.currentVolume < 0.3) {
            iconPath = "M7 9v6h4l5 5V4l-5 5H7z";
        } else if (this.currentVolume < 0.7) {
            iconPath = "M18.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM5 9v6h4l5 5V4L9 9H5z";
        } else {
            iconPath = "M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z";
        }

        volumeIcon.innerHTML = `<path d="${iconPath}"/>`;
    }

    updatePlayButton() {
        const playIcon = this.playPauseBtn.querySelector('.play-icon');
        const pauseIcon = this.playPauseBtn.querySelector('.pause-icon');

        if (this.isPlaying) {
            playIcon.style.display = 'none';
            pauseIcon.style.display = 'block';
            this.playPauseBtn.setAttribute('title', 'Pause');
        } else {
            playIcon.style.display = 'block';
            pauseIcon.style.display = 'none';
            this.playPauseBtn.setAttribute('title', 'Play');
        }
    }

    resetProgress() {
        this.progressFill.style.width = '0%';
        this.currentTime.textContent = '0:00';
        this.progressThumb.style.right = '100%';
    }

    updateProgress() {
        if (!this.audio.duration) return;

        const progress = (this.audio.currentTime / this.audio.duration) * 100;
        this.progressFill.style.width = progress + '%';
        this.currentTime.textContent = this.formatTime(this.audio.currentTime);
        this.progressThumb.style.right = (100 - progress) + '%';
    }

    formatTime(seconds) {
        if (isNaN(seconds) || seconds < 0) return '0:00';
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return mins + ':' + (secs < 10 ? '0' : '') + secs;
    }

    showPlaylist() {
        this.playlistContainer.classList.add('active');
    }

    hidePlaylist() {
        this.playlistContainer.classList.remove('active');
    }

    showAddSongModal() {
        this.addSongModal.classList.add('active');
        this.songTitleInput.focus();
    }

    hideAddSongModal() {
        this.addSongModal.classList.remove('active');
        this.clearAddSongForm();
    }

    clearAddSongForm() {
        this.songTitleInput.value = '';
        this.artistInput.value = '';
        this.albumInput.value = '';
        this.durationInput.value = '';
        this.iconInput.value = '';
        this.audioFileInput.value = '';
        this.audioUrlInput.value = '';
    }

    clearPlaylist() {
        if (confirm('Are you sure you want to clear all user-added songs? (Default songs will remain)')) {
            // Only remove user-added songs, keep default songs
            this.playlist = this.playlist.filter(song => song.isDefault);
            this.currentTrackIndex = 0;
            this.pauseTrack();
            this.resetProgress();
            this.renderPlaylist();
            this.updatePlaylistStats();
            this.saveState();

            if (this.playlist.length > 0) {
                this.loadTrack(0);
            } else {
                this.songTitle.textContent = 'Select a Song';
                this.artistName.textContent = 'Artist';
                this.albumName.textContent = 'Album';
                this.albumCover.textContent = '🎵';
            }
        }
    }

    moveSongUp(index) {
        if (index > 0) {
            [this.playlist[index], this.playlist[index - 1]] = [this.playlist[index - 1], this.playlist[index]];

            if (this.currentTrackIndex === index) {
                this.currentTrackIndex = index - 1;
            } else if (this.currentTrackIndex === index - 1) {
                this.currentTrackIndex = index;
            }

            this.renderPlaylist();
            this.updatePlaylistStats();
            this.saveState();
        }
    }

    moveSongDown(index) {
        if (index < this.playlist.length - 1) {
            [this.playlist[index], this.playlist[index + 1]] = [this.playlist[index + 1], this.playlist[index]];

            if (this.currentTrackIndex === index) {
                this.currentTrackIndex = index + 1;
            } else if (this.currentTrackIndex === index + 1) {
                this.currentTrackIndex = index;
            }

            this.renderPlaylist();
            this.updatePlaylistStats();
            this.saveState();
        }
    }

    renderPlaylist() {
        this.playlistElement.innerHTML = '';

        if (this.playlist.length === 0) {
            this.renderEmptyPlaylist();
            return;
        }

        this.playlist.forEach((track, index) => {
            const playlistItem = this.createPlaylistItem(track, index);
            this.playlistElement.appendChild(playlistItem);
        });

        this.updatePlaylistActive();
    }

    renderEmptyPlaylist() {
        const emptyState = document.createElement('div');
        emptyState.className = 'empty-playlist';
        emptyState.innerHTML = `
            <div class="empty-playlist-icon">🎵</div>
            <div class="empty-playlist-text">Your playlist is empty</div>
            <div class="empty-playlist-subtext">Add some songs to get started!</div>
        `;
        this.playlistElement.appendChild(emptyState);
    }

    createPlaylistItem(track, index) {
        const item = document.createElement('div');
        item.className = 'playlist-item';
        item.dataset.index = index;
        item.dataset.trackId = track.id;

        // Add indicator for default vs user-added songs
        const songTypeIndicator = track.isDefault ?
            '<span class="song-type default" title="Default Song">🔒</span>' :
            '<span class="song-type user" title="User Added">👤</span>';

        item.innerHTML = `
            <div class="playlist-item-icon">${track.icon}</div>
            <div class="playlist-item-info">
                <div class="playlist-item-title">${this.escapeHtml(track.title)} ${songTypeIndicator}</div>
                <div class="playlist-item-artist">${this.escapeHtml(track.artist)}</div>
            </div>
            <div class="playlist-item-duration">${track.duration}</div>
            <div class="playlist-item-actions">
                <button class="playlist-item-action move-up" title="Move Up" ${index === 0 ? 'disabled' : ''}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7.41 15.41L12 10.83l4.59 4.58L18 14l-6-6-6 6z"/>
                    </svg>
                </button>
                <button class="playlist-item-action move-down" title="Move Down" ${index === this.playlist.length - 1 ? 'disabled' : ''}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6z"/>
                    </svg>
                </button>
                <button class="playlist-item-action remove" title="Remove" ${track.isDefault ? 'disabled style="opacity: 0.3; cursor: not-allowed;"' : ''}>
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
                    </svg>
                </button>
            </div>
        `;

        // Click handler for playing track
        const infoArea = item.querySelector('.playlist-item-info');
        const iconArea = item.querySelector('.playlist-item-icon');
        const durationArea = item.querySelector('.playlist-item-duration');

        [infoArea, iconArea, durationArea].forEach(area => {
            area.addEventListener('click', () => {
                this.loadTrack(index);
                if (this.isPlaying) {
                    this.playTrack();
                }
                this.hidePlaylist();
            });
        });

        // Action button handlers
        const moveUpBtn = item.querySelector('.move-up');
        const moveDownBtn = item.querySelector('.move-down');
        const removeBtn = item.querySelector('.remove');

        moveUpBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.moveSongUp(index);
        });

        moveDownBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.moveSongDown(index);
        });

        removeBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.removeSong(index);
        });

        return item;
    }

    escapeHtml(unsafe) {
        return unsafe
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    updatePlaylistActive() {
        const items = this.playlistElement.querySelectorAll('.playlist-item');
        items.forEach((item, index) => {
            item.classList.toggle('active', index === this.currentTrackIndex);
        });
    }

    updatePlaylistStats() {
        this.playlistCount.textContent = this.playlist.length;

        const totalMinutes = this.playlist.length * 4;
        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        if (hours > 0) {
            this.playlistDuration.textContent = `${hours}h ${minutes}m`;
        } else {
            this.playlistDuration.textContent = `${minutes}m`;
        }
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('audio/')) {
            console.log('Audio file selected:', file.name);
        } else if (file) {
            alert('Please select a valid audio file.');
            e.target.value = '';
        }
    }

    handleProgressClick(e) {
        if (!this.audio.duration) return;

        const rect = this.progressBar.getBoundingClientRect();
        const pos = (e.clientX - rect.left) / rect.width;
        const newTime = pos * this.audio.duration;

        this.audio.currentTime = newTime;
    }

    handleProgressDragStart(e) {
        e.preventDefault();

        const handleDrag = (e) => {
            if (!this.audio.duration) return;

            const rect = this.progressBar.getBoundingClientRect();
            const pos = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
            const newTime = pos * this.audio.duration;

            this.audio.currentTime = newTime;
        };

        const handleDragEnd = () => {
            document.removeEventListener('mousemove', handleDrag);
            document.removeEventListener('mouseup', handleDragEnd);
        };

        document.addEventListener('mousemove', handleDrag);
        document.addEventListener('mouseup', handleDragEnd);
    }

    handleVolumeChange(e) {
        const volume = parseFloat(e.target.value) / 100;
        this.setVolume(volume);

        if (volume > 0 && this.isMuted) {
            this.isMuted = false;
        }
    }

    handleKeyboard(e) {
        if (e.target.tagName === 'INPUT') return;

        switch (e.code) {
            case 'Space':
                e.preventDefault();
                this.togglePlayPause();
                break;
            case 'ArrowLeft':
                e.preventDefault();
                this.playPreviousTrack();
                break;
            case 'ArrowRight':
                e.preventDefault();
                this.playNextTrack();
                break;
            case 'ArrowUp':
                e.preventDefault();
                this.setVolume(this.currentVolume + 0.1);
                break;
            case 'ArrowDown':
                e.preventDefault();
                this.setVolume(this.currentVolume - 0.1);
                break;
            case 'KeyM':
                e.preventDefault();
                this.toggleMute();
                break;
            case 'KeyS':
                e.preventDefault();
                this.toggleShuffle();
                break;
            case 'KeyR':
                e.preventDefault();
                this.toggleRepeat();
                break;
            case 'Escape':
                this.hidePlaylist();
                this.hideAddSongModal();
                break;
        }
    }

    // Audio event handlers
    handleLoadedMetadata() {
        this.totalTime.textContent = this.formatTime(this.audio.duration);
    }

    handleTimeUpdate() {
        this.updateProgress();
    }

    handleTrackEnded() {
        if (this.isRepeat) {
            this.audio.currentTime = 0;
            this.playTrack();
        } else if (this.isAutoplay || this.isShuffle) {
            this.playNextTrack();
        } else {
            this.pauseTrack();
            this.resetProgress();
        }
    }

    handleAudioError() {
        console.error('Audio playback error');
        this.pauseTrack();
    }

    handleLoadStart() {
        // Show loading state if needed
    }

    handleCanPlay() {
        // Audio is ready to play
    }

    /**
     * Get current playlist statistics
     */
    getPlaylistInfo() {
        const userSongs = this.playlist.filter(song => !song.isDefault);
        const defaultSongs = this.playlist.filter(song => song.isDefault);

        return {
            totalSongs: this.playlist.length,
            userSongs: userSongs.length,
            defaultSongs: defaultSongs.length,
            currentSong: this.playlist[this.currentTrackIndex]?.title || 'None',
            settings: {
                volume: Math.round(this.currentVolume * 100) + '%',
                shuffle: this.isShuffle,
                repeat: this.isRepeat,
                autoplay: this.isAutoplay
            }
        };
    }
}

/**
 * Initialize the music player when DOM is loaded
 */
document.addEventListener('DOMContentLoaded', () => {
    const player = new MusicPlayer();

    // Make player globally accessible for debugging
    window.musicPlayer = player;

    // Add export/import functionality to window for easy access
    window.exportPlaylist = () => player.exportPlaylist();
    window.getPlaylistInfo = () => player.getPlaylistInfo();

    console.log('🎵 Music Player initialized successfully!');
    console.log('📊 Playlist Info:', player.getPlaylistInfo());
    console.log('⌨️  Keyboard shortcuts:');
    console.log('  Space: Play/Pause');
    console.log('  ← →: Previous/Next track');
    console.log('  ↑ ↓: Volume up/down');
    console.log('  M: Toggle mute');
    console.log('  S: Toggle shuffle');
    console.log('  R: Toggle repeat');
    console.log('  Escape: Close playlist/modal');
    console.log('💾 Advanced Features:');
    console.log('  - Songs persist during browser session');
    console.log('  - Default songs cannot be removed');
    console.log('  - Use exportPlaylist() in console to backup');
    console.log('  - State auto-saves every 30 seconds');
});