export function initializeSettings({ App, addNotification }) {
  const STORAGE_KEY = "akrona-settings";

  const defaults = {
    language: "en-IN",
    notifications: true,
    soundEffects: true,
    deviceName: "A.KRONA"
  };

  let settings = { ...defaults };

  const languageSelect = document.getElementById("languageSelect");
  const notificationsToggle = document.getElementById("notificationsToggle");
  const soundEffectsToggle = document.getElementById("soundEffectsToggle");
  const deviceName = document.getElementById("deviceName");
  const firmwareVersion = document.getElementById("firmwareVersion");
  const robotIP = document.getElementById("robotIP");
  const diagnosticsBtn = document.getElementById("diagnosticsBtn");
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (saved && typeof saved === "object") {
        settings = {
          language: typeof saved.language === "string"
            ? saved.language : defaults.language,
          notifications: typeof saved.notifications === "boolean"
            ? saved.notifications : defaults.notifications,
          soundEffects: typeof saved.soundEffects === "boolean"
            ? saved.soundEffects : defaults.soundEffects,
          deviceName: typeof saved.deviceName === "string"
            ? saved.deviceName.slice(0, 30) : defaults.deviceName
        };
      }
    } catch (error) {
      console.warn("Could not load settings:", error);
    }
  }

  function applySettings() {
    if (languageSelect) {
      languageSelect.value = settings.language;
    }

    if (notificationsToggle) {
      notificationsToggle.checked = settings.notifications;
    }

    if (soundEffectsToggle) {
      soundEffectsToggle.checked = settings.soundEffects;
    }

    if (deviceName) {
      deviceName.value = settings.deviceName;
    }

    if (firmwareVersion && !firmwareVersion.textContent.trim()) {
      firmwareVersion.textContent = "Not connected";
    }

    if (robotIP && !robotIP.textContent.trim()) {
      robotIP.textContent = "Not detected";
    }

    App.soundEnabled = settings.soundEffects;

    window.dispatchEvent(
      new CustomEvent("akrona:settings-changed", {
        detail: { ...settings }
      })
    );
  }

  function saveSettings(showMessage = true) {
    if (languageSelect) {
      settings.language = languageSelect.value;
    }

    if (notificationsToggle) {
      settings.notifications = notificationsToggle.checked;
    }

    if (soundEffectsToggle) {
      settings.soundEffects = soundEffectsToggle.checked;
    }

    if (deviceName) {
      settings.deviceName =
        deviceName.value.trim().slice(0, 30) || defaults.deviceName;
    }

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      applySettings();

      if (showMessage) {
        addNotification("Settings saved successfully.", "success");
      }
    } catch (error) {
      console.error("Settings could not be saved:", error);
      addNotification("Could not save settings on this device.", "warning");
    }
  }

  [
    languageSelect,
    notificationsToggle,
    soundEffectsToggle,
    deviceName
  ].filter(Boolean).forEach(control => {
    control.addEventListener("change", () => saveSettings());
  });

  if (diagnosticsBtn) {
    diagnosticsBtn.addEventListener("click", () => {
      const results = [
        `Website: ${navigator.onLine ? "Online" : "Offline"}`,
        `Browser storage: ${typeof localStorage !== "undefined" ? "Available" : "Unavailable"}`,
        `Service worker: ${"serviceWorker" in navigator ? "Supported" : "Not supported"}`,
        `Robot connection: ${App.connected ? "Connected" : "Not connected"}`,
        `Device: ${settings.deviceName}`
      ];

      addNotification("Diagnostics completed.", "success");
      window.alert("A.KRONA Diagnostics\n\n" + results.join("\n"));
    });
  }

  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", () => {
      const confirmed = window.confirm(
        "Reset A.KRONA settings to their defaults?"
      );

      if (!confirmed) return;

      settings = { ...defaults };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        applySettings();
        addNotification("Settings restored to defaults.", "success");
      } catch (error) {
        addNotification("Could not reset settings.", "warning");
      }
    });
  }

  loadSettings();
  applySettings();

  window.AKRONASettings = {
    getSettings: () => ({ ...settings }),
    save: () => saveSettings(),
    reset: () => {
      settings = { ...defaults };
      saveSettings(false);
    }
  };

  console.log("A.KRONA settings initialized.");
}
