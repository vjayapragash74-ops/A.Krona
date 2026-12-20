export function initializeMusic({ App, addNotification }) {
  const audio = document.getElementById("audioPlayer");
  const fileInput = document.getElementById("musicFile");
  const playButton = document.getElementById("playPauseBtn");
  const previousButton = document.getElementById("previousTrackBtn");
  const nextButton = document.getElementById("nextTrackBtn");
  const volumeControl = document.getElementById("volumeControl");
  const muteButton = document.getElementById("muteBtn");
  const title = document.getElementById("trackTitle");
  const artist = document.getElementById("trackArtist");
  const visualizer = document.getElementById("musicVisualizer");

  if (!audio) {
    console.warn("A.KRONA audio player was not found.");
    return;
  }

  let playlist = [];
  let currentIndex = -1;
  let previousVolume = 0.7;
  let visualizerTimer = null;

  audio.volume = 0.7;

  function updateTrackInfo() {
    const track = playlist[currentIndex];

    if (title) {
      title.textContent = track ? track.name : "No track selected";
    }

    if (artist) {
      artist.textContent = track ? "Local audio library" : "Choose a music file";
    }
  }

  function updatePlayButton() {
    if (playButton) {
      playButton.textContent = audio.paused ? "▶" : "Ⅱ";
      playButton.setAttribute(
        "aria-label",
        audio.paused ? "Play music" : "Pause music"
      );
    }

    if (visualizer) {
      visualizer.classList.toggle("playing", !audio.paused);
    }
  }

  function stopVisualizer() {
    if (visualizerTimer !== null) {
      clearInterval(visualizerTimer);
      visualizerTimer = null;
    }

    if (visualizer) {
      visualizer.classList.remove("playing");
    }
  }

  function startVisualizer() {
    if (!visualizer || visualizerTimer !== null) return;

    visualizer.classList.add("playing");

    visualizerTimer = setInterval(() => {
      const bars = visualizer.querySelectorAll(".visualizer-bar");

      bars.forEach(bar => {
        bar.style.height = `${Math.floor(Math.random() * 35) + 5}px`;
      });
    }, 150);
  }

  function loadTrack(index) {
    if (index < 0 || index >= playlist.length) return;

    currentIndex = index;

    const track = playlist[currentIndex];
    audio.src = track.url;
    audio.load();

    updateTrackInfo();
    updatePlayButton();

    audio.play().then(() => {
      updatePlayButton();
      startVisualizer();
    }).catch(() => {
      addNotification(
        "Press Play to start the selected track.",
        "info"
      );
    });
  }

  async function togglePlayback() {
    if (currentIndex === -1 || !audio.src) {
      addNotification("Choose a music file first.", "warning");
      return;
    }

    if (audio.paused) {
      try {
        await audio.play();
        startVisualizer();
      } catch {
        addNotification("Unable to play this audio file.", "warning");
      }
    } else {
      audio.pause();
      stopVisualizer();
    }

    updatePlayButton();
  }

  function previousTrack() {
    if (!playlist.length) return;

    const index = currentIndex <= 0
      ? playlist.length - 1
      : currentIndex - 1;

    loadTrack(index);
  }

  function nextTrack() {
    if (!playlist.length) return;

    const index = (currentIndex + 1) % playlist.length;
    loadTrack(index);
  }

  function addFiles(files) {
    const audioFiles = Array.from(files).filter(file =>
      file.type.startsWith("audio/")
    );

    if (!audioFiles.length) {
      addNotification("Please select supported audio files.", "warning");
      return;
    }

    playlist.forEach(track => URL.revokeObjectURL(track.url));

    playlist = audioFiles.map(file => ({
      name: file.name.replace(/\.[^/.]+$/, ""),
      file,
      url: URL.createObjectURL(file)
    }));

    currentIndex = -1;
    updateTrackInfo();

    addNotification(
      `${playlist.length} audio file(s) added.`,
      "success"
    );

    loadTrack(0);
  }

  function updateVolume(value) {
    const volume = Math.max(0, Math.min(1, Number(value) / 100));

    audio.volume = volume;

    if (volume > 0) {
      previousVolume = volume;
      audio.muted = false;
    }

    if (muteButton) {
      muteButton.textContent = audio.muted || volume === 0
        ? "🔇"
        : "🔊";
    }
  }

  function toggleMute() {
    if (audio.muted || audio.volume === 0) {
      audio.muted = false;
      audio.volume = previousVolume || 0.7;

      if (volumeControl) {
        volumeControl.value = String(audio.volume * 100);
      }
    } else {
      previousVolume = audio.volume;
      audio.muted = true;
    }

    if (muteButton) {
      muteButton.textContent = audio.muted ? "🔇" : "🔊";
    }
  }

  if (fileInput) {
    fileInput.addEventListener("change", event => {
      addFiles(event.target.files);
    });
  }

  if (playButton) {
    playButton.addEventListener("click", togglePlayback);
  }

  if (previousButton) {
    previousButton.addEventListener("click", previousTrack);
  }

  if (nextButton) {
    nextButton.addEventListener("click", nextTrack);
  }

  if (volumeControl) {
    volumeControl.addEventListener("input", event => {
      updateVolume(event.target.value);
    });
  }

  if (muteButton) {
    muteButton.addEventListener("click", toggleMute);
  }

  audio.addEventListener("play", updatePlayButton);

  audio.addEventListener("pause", () => {
    updatePlayButton();
    stopVisualizer();
  });

  audio.addEventListener("ended", nextTrack);

  audio.addEventListener("error", () => {
    addNotification("There was a problem playing this audio file.", "warning");
    stopVisualizer();
  });

  updateTrackInfo();
  updatePlayButton();

  window.AKRONAMusic = {
    addFiles,
    play: togglePlayback,
    pause: () => audio.pause(),
    next: nextTrack,
    previous: previousTrack,
    setVolume: updateVolume,
    toggleMute,
    getPlaylist: () => playlist.map(track => track.name)
  };
}
