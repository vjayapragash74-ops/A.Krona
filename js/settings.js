export function initializeSettings({ App, addNotification }) {
  const STORAGE_KEY = "akrona-settings";

  const languageSelect = document.getElementById("languageSelect");
  const notificationsToggle = document.getElementById("notificationsToggle");
  const soundEffectsToggle = document.getElementById("soundEffectsToggle");
  const deviceNameInput = document.getElementById("deviceName");
  const firmwareVersion = document.getElementById("firmwareVersion");
  const robotIP = document.getElementById("robotIP");
  const diagnosticsBtn = document.getElementById("diagnosticsBtn");
  const resetSettingsBtn = document.getElementById("resetSettingsBtn");

  const defaults = {
    language: "en-IN",
    notifications: true,
    soundEffects: true,
    deviceName: "A.KRONA"
  };

  let settings = { ...defaults };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (saved && typeof saved === "object") {
        settings = {
          language:
            typeof saved.language === "string" && saved.language
              ? saved.language
              : defaults.language,

          notifications:
            typeof saved.notifications === "boolean"
              ? saved.notifications
              : defaults.notifications,

          soundEffects:
            typeof saved.soundEffects === "boolean"
              ? saved.soundEffects
              : defaults.soundEffects,

          deviceName:
            typeof saved.deviceName === "string" &&
            saved.deviceName.trim()
              ? saved.deviceName.trim().slice(0, 30)
              : defaults.deviceName
        };
      }
    } catch (error) {
      console.warn("Could not load A.KRONA settings:", error);
      settings = { ...defaults };
    }
  }

  function updateControls() {
    if (languageSelect) {
      languageSelect.value = settings.language;
    }

    if (notificationsToggle) {
      notificationsToggle.checked = settings.notifications;
    }

    if (soundEffectsToggle) {
      soundEffectsToggle.checked = settings.soundEffects;
    }

    if (deviceNameInput) {
      deviceNameInput.value = settings.deviceName;
    }
  }

  function readControls() {
    if (languageSelect && languageSelect.value) {
      settings.language = languageSelect.value;
    }

    if (notificationsToggle) {
      settings.notifications = notificationsToggle.checked;
    }

    if (soundEffectsToggle) {
      settings.soundEffects = soundEffectsToggle.checked;
    }

    if (deviceNameInput) {
      const name = deviceNameInput.value.trim();

      if (name) {
        settings.deviceName = name.slice(0, 30);
      }
    }
  }

  function saveSettings(showMessage = true) {
    readControls();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));

      window.dispatchEvent(
        new CustomEvent("akrona:settings-changed", {
          detail: { ...settings }
        })
      );

      if (showMessage) {
        addNotification("A.KRONA settings saved.", "success");
      }

      return true;
    } catch (error) {
      console.error("Could not save settings:", error);

      if (showMessage) {
        addNotification(
          "Could not save settings on this device.",
          "warning"
        );
      }

      return false;
    }
  }

  function showDiagnostics() {
    const browserOnline = navigator.onLine
      ? "Online"
      : "Offline";

    const robotConnected =
      window.AKRONARobot?.isConnected?.() === true
        ? "Connected"
        : "Not connected";

    const serviceWorkerSupported =
      "serviceWorker" in navigator
        ? "Supported"
        : "Not supported";

    let storageStatus = "Available";

    try {
      const testKey = "__akrona_storage_test__";
      localStorage.setItem(testKey, "test");
      localStorage.removeItem(testKey);
    } catch {
      storageStatus = "Unavailable";
    }

    const report = [
      "A.KRONA DIAGNOSTICS",
      "-------------------",
      `Browser internet: ${browserOnline}`,
      `Robot connection: ${robotConnected}`,
      `Service worker: ${serviceWorkerSupported}`,
      `Local storage: ${storageStatus}`,
      `Device name: ${settings.deviceName}`,
      `Language preference: ${settings.language}`
    ].join("\n");

    console.info(report);

    addNotification(
      "Diagnostics completed. Check the browser console for the report.",
      "info"
    );

    return report;
  }

  function resetSettings() {
    const confirmed = window.confirm(
      "Reset A.KRONA settings to their defaults? Other saved data will not be deleted."
    );

    if (!confirmed) return;

    settings = { ...defaults };

    updateControls();

    if (saveSettings(false)) {
      addNotification("Settings restored to defaults.", "success");
    }
  }

  if (languageSelect) {
    languageSelect.addEventListener("change", () => {
      saveSettings();
    });
  }

  if (notificationsToggle) {
    notificationsToggle.addEventListener("change", () => {
      saveSettings(false);

      if (settings.notifications) {
        addNotification("Notifications enabled.", "success");
      }
    });
  }

  if (soundEffectsToggle) {
    soundEffectsToggle.addEventListener("change", () => {
      saveSettings();

      window.dispatchEvent(
        new CustomEvent("akrona:sound-settings-changed", {
          detail: { enabled: settings.soundEffects }
        })
      );
    });
  }

  if (deviceNameInput) {
    deviceNameInput.addEventListener("change", () => {
      saveSettings();
    });
  }

  if (diagnosticsBtn) {
    diagnosticsBtn.addEventListener("click", showDiagnostics);
  }

  if (resetSettingsBtn) {
    resetSettingsBtn.addEventListener("click", resetSettings);
  }

  if (firmwareVersion) {
    firmwareVersion.textContent = "Not detected";
  }

  if (robotIP) {
    robotIP.textContent = "Not detected";
  }

  loadSettings();
  updateControls();

  window.AKRONASettings = {
    getSettings: () => ({ ...settings }),
    save: saveSettings,
    reset: resetSettings,
    runDiagnostics: showDiagnostics
  };

  console.log("A.KRONA settings initialized.");
}
