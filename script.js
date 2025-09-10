let playlist = [];
let currentTrackIndex = -1;
let isPlaying = false;
let currentTheme = "dark";

const audioPlayer = document.getElementById("audioPlayer");
const playBtn = document.getElementById("playBtn");
const trackList = document.getElementById("trackList");
const searchInput = document.getElementById("searchInput");
const volumeSlider = document.getElementById("volumeSlider");
const progressFill = document.getElementById("progressFill");
const progressBar = document.getElementById("progressBar");
const fileInput = document.getElementById("fileInput");

// Control buttons
const prevBtn = document.getElementById("prevBtn");
const rewindBtn = document.getElementById("rewindBtn");
const ffBtn = document.getElementById("ffBtn");
const nextBtn = document.getElementById("nextBtn");
const clearBtn = document.getElementById("clearBtn");
const themeToggle = document.getElementById("themeToggle");
const uploadBtn = document.getElementById("uploadBtn");

// === EVENT LISTENERS === //
uploadBtn.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", handleFileUpload);
playBtn.addEventListener("click", togglePlay);
prevBtn.addEventListener("click", previousTrack);
rewindBtn.addEventListener("click", rewind);
ffBtn.addEventListener("click", fastForward);
nextBtn.addEventListener("click", nextTrack);
clearBtn.addEventListener("click", clearPlaylist);
themeToggle.addEventListener("click", toggleTheme);

searchInput.addEventListener("input", filterTracks);
volumeSlider.addEventListener("input", updateVolume);

progressBar.addEventListener("click", seek);

audioPlayer.addEventListener("timeupdate", updateProgress);
audioPlayer.addEventListener("ended", nextTrack);
audioPlayer.addEventListener("loadedmetadata", updateTrackInfo);

// Filter buttons
document.querySelectorAll(".filter-btn").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    document
      .querySelectorAll(".filter-btn")
      .forEach((b) => b.classList.remove("active"));
    e.target.classList.add("active");
    filterTracks();
  });
});

// === FUNCTIONS === //

function handleFileUpload(event) {
  const files = Array.from(event.target.files);
  files.forEach((file, index) => {
    const track = {
      id: Date.now() + index,
      name: file.name.replace(/\.[^/.]+$/, ""),
      artist: "Unknown Artist",
      genre: "Unknown",
      duration: "0:00",
      file: file,
      url: URL.createObjectURL(file),
    };
    playlist.push(track);
  });
  renderPlaylist();
}

function renderPlaylist() {
  trackList.innerHTML = "";

  if (playlist.length === 0) {
    trackList.innerHTML = `
      <div class="empty-state">
        <div class="empty-state-icon">🎵</div>
        <p>Your playlist is empty</p>
        <p>Upload some music to get started!</p>
      </div>
    `;
    return;
  }

  const filteredTracks = getFilteredTracks();

  filteredTracks.forEach((track) => {
    const trackIndex = playlist.indexOf(track);

    const trackItem = document.createElement("div");
    trackItem.classList.add("track-item");
    if (currentTrackIndex === trackIndex) {
      trackItem.classList.add("active");
    }

    const trackNumber = document.createElement("div");
    trackNumber.classList.add("track-number");
    trackNumber.textContent = trackIndex + 1;

    const trackDetails = document.createElement("div");
    trackDetails.classList.add("track-details");
    trackDetails.innerHTML = `
      <div class="track-name">${track.name}</div>
      <div class="track-artist">${track.artist} • ${track.genre}</div>
    `;

    const trackDuration = document.createElement("div");
    trackDuration.classList.add("track-duration");
    trackDuration.textContent = track.duration;

    const removeBtn = document.createElement("button");
    removeBtn.classList.add("remove-track");
    removeBtn.textContent = "✕";

    trackItem.addEventListener("click", () => playTrack(trackIndex));
    removeBtn.addEventListener("click", (e) => removeTrack(e, trackIndex));

    trackItem.appendChild(trackNumber);
    trackItem.appendChild(trackDetails);
    trackItem.appendChild(trackDuration);
    trackItem.appendChild(removeBtn);

    trackList.appendChild(trackItem);
  });
}

function getFilteredTracks() {
  const searchTerm = searchInput.value.toLowerCase();
  const activeFilter = document.querySelector(".filter-btn.active").dataset.filter;

  return playlist.filter((track) => {
    const matchesSearch =
      track.name.toLowerCase().includes(searchTerm) ||
      track.artist.toLowerCase().includes(searchTerm);
    const matchesFilter = activeFilter === "all" || track.genre === activeFilter;
    return matchesSearch && matchesFilter;
  });
}

function filterTracks() {
  renderPlaylist();
}

function playTrack(index) {
  if (index >= 0 && index < playlist.length) {
    currentTrackIndex = index;
    const track = playlist[index];

    if (track.url) {
      audioPlayer.src = track.url;
      audioPlayer.load();
      audioPlayer.play();
      isPlaying = true;
    } else {
      // Demo track - fake play
      isPlaying = true;
    }

    updatePlayButton();
    updateCurrentTrackDisplay();
    renderPlaylist();
  }
}

function togglePlay() {
  if (currentTrackIndex === -1 && playlist.length > 0) {
    playTrack(0);
    return;
  }

  if (isPlaying) {
    audioPlayer.pause();
    isPlaying = false;
  } else {
    if (audioPlayer.src) {
      audioPlayer.play();
    }
    isPlaying = true;
  }
  updatePlayButton();
}

function updatePlayButton() {
  playBtn.textContent = isPlaying ? "⏸️" : "▶️";
}

function previousTrack() {
  if (currentTrackIndex > 0) playTrack(currentTrackIndex - 1);
}

function nextTrack() {
  if (currentTrackIndex < playlist.length - 1) playTrack(currentTrackIndex + 1);
}

function rewind() {
  audioPlayer.currentTime = Math.max(0, audioPlayer.currentTime - 10);
}

function fastForward() {
  audioPlayer.currentTime = Math.min(audioPlayer.duration, audioPlayer.currentTime + 10);
}

function updateCurrentTrackDisplay() {
  if (currentTrackIndex >= 0) {
    const track = playlist[currentTrackIndex];
    document.getElementById("currentTitle").textContent = track.name;
    document.getElementById("currentArtist").textContent = track.artist;
    document.getElementById("trackArt").textContent = track.name.charAt(0).toUpperCase();
  }
}

function updateVolume() {
  const volume = volumeSlider.value / 100;
  audioPlayer.volume = volume;
  document.getElementById("volumeValue").textContent = `${volumeSlider.value}%`;
}

function updateProgress() {
  if (audioPlayer.duration) {
    const progress = (audioPlayer.currentTime / audioPlayer.duration) * 100;
    progressFill.style.width = `${progress}%`;

    document.getElementById("currentTime").textContent = formatTime(audioPlayer.currentTime);
    document.getElementById("totalTime").textContent = formatTime(audioPlayer.duration);
  }
}

function seek(event) {
  const rect = progressBar.getBoundingClientRect();
  const clickX = event.clientX - rect.left;
  const width = rect.width;
  const percentage = clickX / width;

  if (audioPlayer.duration) {
    audioPlayer.currentTime = percentage * audioPlayer.duration;
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function removeTrack(event, index) {
  event.stopPropagation();
  if (index === currentTrackIndex) {
    audioPlayer.pause();
    isPlaying = false;
    updatePlayButton();
  }
  playlist.splice(index, 1);

  if (currentTrackIndex > index) {
    currentTrackIndex--;
  } else if (currentTrackIndex === index) {
    currentTrackIndex = -1;
    document.getElementById("currentTitle").textContent = "Select a song";
    document.getElementById("currentArtist").textContent = "No artist";
    document.getElementById("trackArt").textContent = "🎵";
  }
  renderPlaylist();
}

function clearPlaylist() {
  audioPlayer.pause();
  isPlaying = false;
  updatePlayButton();
  playlist = [];
  currentTrackIndex = -1;
  document.getElementById("currentTitle").textContent = "Select a song";
  document.getElementById("currentArtist").textContent = "No artist";
  document.getElementById("trackArt").textContent = "🎵";
  renderPlaylist();
}

function updateTrackInfo() {
  if (audioPlayer.duration && currentTrackIndex >= 0) {
    playlist[currentTrackIndex].duration = formatTime(audioPlayer.duration);
    renderPlaylist();
  }
}

function toggleTheme() {
  currentTheme = currentTheme === "dark" ? "light" : "dark";
  document.body.setAttribute("data-theme", currentTheme);

  const themeIcon = document.getElementById("theme-icon");
  themeIcon.textContent = currentTheme === "light" ? "☀️" : "🌙";

  themeToggle.innerHTML =
    `<span id="theme-icon">${themeIcon.textContent}</span> ${currentTheme === "light" ? "Light" : "Dark"} Mode`;
}

// Initialize defaults
updateVolume();
