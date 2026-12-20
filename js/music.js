export function initializeMusic({ App, addNotification }) {
  let audio = document.getElementById("musicAudio");

  if (!audio) {
    audio = document.createElement("audio");
    audio.id = "musicAudio";
    audio.preload = "metadata";
    document.body.appendChild(audio);
  }

  const fileInput =
    document.getElementById("musicFileInput") ||
    document.getElementById("audioUpload");

  const playButton = document.getElementById("playMusic");
  const pauseButton = document.getElementById("pauseMusic");
  const stopButton = document.getElementById("stopMusic");
  const nextButton = document.getElementById("nextMusic");
  const previousButton = document.getElementById("previousMusic");

  const volumeSlider = document.getElementById("musicVolume");
  const progressBar = document.getElementById("musicProgress");
  const trackName = document.getElementById("musicTrackName");
  const currentTime = document.getElementById("musicCurrentTime");
  const duration = document.getElementById("musicDuration");

  let playlist = [];
  let currentTrack = 0;
  let objectUrl = null;

  audio.volume = 0.7;

  function formatTime(seconds) {
    if (!Number.isFinite(seconds)) return "0:00";

    const minutes = Math.floor(seconds / 60);
    const remaining = Math.floor(seconds % 60);

    return `${minutes}:${String(remaining).padStart(2, "0")}`;
  }

  function loadTrack(index) {
    if (!playlist.length) {
      addNotification("Choose an audio file first.");
      return;
    }

    currentTrack = (index + playlist.length) % playlist.length;

    if (objectUrl) URL.revokeObjectURL(objectUrl);

    objectUrl = URL.createObjectURL(playlist[currentTrack]);
    audio.src = objectUrl;

    if (trackName) {
      trackName.textContent = playlist[currentTrack].name;
    }

    audio.load();
  }

  async function playMusic() {
    if (!playlist.length) {
      addNotification("Upload an audio file to start playing.");
      return;
    }

    try {
      if (!audio.src) loadTrack(currentTrack);

      await audio.play();
      addNotification("Music playing.", "success");
    } catch (error) {
      addNotification("Unable to play this audio file.");
    }
  }

  function pauseMusic() {
    audio.pause();
  }

  function stopMusic() {
    audio.pause();
    audio.currentTime = 0;
  }

  function nextTrack() {
    if (playlist.length) {
      loadTrack(currentTrack + 1);
      playMusic();
    }
  }

  function previousTrack() {
    if (playlist.length) {
      loadTrack(currentTrack - 1);
      playMusic();
    }
  }

  fileInput?.addEventListener("change", event => {
    const files = Array.from(event.target.files || [])
      .filter(file => file.type.startsWith("audio/"));

    if (!files.length) {
      addNotification("Select a supported audio file.");
      return;
    }

    playlist = files;
    currentTrack = 0;
    loadTrack(0);

    addNotification(`${files.length} audio file(s) added.`, "success");
  });

  playButton?.addEventListener("click", playMusic);
  pauseButton?.addEventListener("click", pauseMusic);
  stopButton?.addEventListener("click", stopMusic);
  nextButton?.addEventListener("click", nextTrack);
  previousButton?.addEventListener("click", previousTrack);

  volumeSlider?.addEventListener("input", () => {
    audio.volume = Math.max(0, Math.min(1, Number(volumeSlider.value)));
  });

  audio.addEventListener("timeupdate", () => {
    if (progressBar && audio.duration) {
      progressBar.value = (audio.currentTime / audio.duration) * 100;
    }

    if (currentTime) {
      currentTime.textContent = formatTime(audio.currentTime);
    }

    if (duration) {
      duration.textContent = formatTime(audio.duration);
    }
  });

  progressBar?.addEventListener("input", () => {
    if (audio.duration) {
      audio.currentTime =
        (Number(progressBar.value) / 100) * audio.duration;
    }
  });

  audio.addEventListener("ended", nextTrack);

  window.AKRONAMusic = {
    play: playMusic,
    pause: pauseMusic,
    stop: stopMusic,
    next: nextTrack,
    previous: previousTrack,
    getPlaylist: () => playlist.map(file => file.name)
  };
}
