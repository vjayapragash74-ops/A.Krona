export function initializeSettings({ App, addNotification }) {
  const STORAGE_KEY = "akrona-settings";

  const defaults = {
    language: "en-IN",
    notifications: true,
    soundEffects: true,
    deviceName: "A.KRONA",
    controller: "esp8266"
  };

  let settings = {};

  try {
    settings = {
      ...defaults,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    };
  } catch {
    settings = { ...defaults };
  }

  const languageSelect = document.getElementById("languageSelect");
  const notificationsToggle =
    document.getElementById("notificationsToggle");
  const soundEffectsToggle =
    document.getElementById("soundEffectsToggle");
  const deviceNameInput = document.getElementById("deviceName");
  const firmwareVersion = document.getElementById("firmwareVersion");
  const robotIP = document.getElementById("robotIP");
  const diagnosticsButton = document.getElementById("diagnosticsBtn");
  const resetButton = document.getElementById("resetSettingsBtn");

  // Create controller selector if it is not already in the HTML.
  let controllerSelect = document.getElementById("controllerSelect");

  if (!controllerSelect) {
    const settingsSection =
      document.getElementById("settings") ||
      document.querySelector(".app-section");

    if (settingsSection) {
      const wrapper = document.createElement("div");
      wrapper.className = "setting-item";
      wrapper.innerHTML = `
        <label for="controllerSelect">Robot Controller</label>
        <select id="controllerSelect">
          <option value="esp8266">ESP8266 NodeMCU</option>
          <option value="pico_h">Raspberry Pi Pico H</option>
        </select>
        <p>Choose the controller installed inside A.KRONA.</p>
      `;

      settingsSection.appendChild(wrapper);
      controllerSelect = wrapper.querySelector("select");
    }
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      addNotification("Could not save settings.");
    }

    App.soundEnabled = settings.soundEffects;

    window.dispatchEvent(
      new CustomEvent("akrona:settings-changed", {
        detail: { ...settings }
      })
    );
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

    if (deviceNameInput) {
      deviceNameInput.value = settings.deviceName;
    }

    if (controllerSelect) {
      controllerSelect.value = settings.controller;
    }

    App.controller = settings.controller;
    App.deviceName = settings.deviceName;
    App.soundEnabled = settings.soundEffects;
  }

  languageSelect?.addEventListener("change", () => {
    settings.language = languageSelect.value;
    saveSettings();
  });

  notificationsToggle?.addEventListener("change", () => {
    settings.notifications = notificationsToggle.checked;
    saveSettings();
  });

  soundEffectsToggle?.addEventListener("change", () => {
    settings.soundEffects = soundEffectsToggle.checked;
    saveSettings();
  });

  deviceNameInput?.addEventListener("change", () => {
    settings.deviceName =
      deviceNameInput.value.trim() || "A.KRONA";

    saveSettings();
  });

  controllerSelect?.addEventListener("change", () => {
    const selected = controllerSelect.value;

    if (!["esp8266", "pico_h"].includes(selected)) {
      return;
    }

    if (App.connected) {
      addNotification("Disconnect the robot before changing controllers.");
      controllerSelect.value = App.controller || settings.controller;
      return;
    }

    settings.controller = selected;
    App.controller = selected;

    saveSettings();

    window.dispatchEvent(
      new CustomEvent("akrona:controller-selected", {
        detail: { controller: selected }
      })
    );

    addNotification(
      selected === "esp8266"
        ? "ESP8266 NodeMCU selected."
        : "Raspberry Pi Pico H selected.",
      "success"
    );
  });

  diagnosticsButton?.addEventListener("click", () => {
    const report = [
      "A.KRONA Diagnostics",
      `Browser internet: ${navigator.onLine ? "Online" : "Offline"}`,
      `Controller: ${settings.controller}`,
      `Robot connected: ${App.connected ? "Yes" : "No"}`,
      `Local storage: ${typeof Storage !== "undefined" ? "Available" : "Unavailable"}`,
      `Service worker: ${"serviceWorker" in navigator ? "Supported" : "Unavailable"}`
    ];

    alert(report.join("\n"));
  });

  resetButton?.addEventListener("click", () => {
    if (!confirm("Reset all A.KRONA settings?")) return;

    settings = { ...defaults };
    saveSettings();
    applySettings();

    window.dispatchEvent(
      new CustomEvent("akrona:controller-selected", {
        detail: { controller: settings.controller }
      })
    );

    addNotification("Settings restored to defaults.", "success");
  });

  window.addEventListener("akrona:controller-selected", event => {
    if (["esp8266", "pico_h"].includes(event.detail?.controller)) {
      settings.controller = event.detail.controller;

      if (controllerSelect) {
        controllerSelect.value = settings.controller;
      }

      saveSettings();
    }
  });

  applySettings();
  saveSettings();

  window.AKRONASettings = {
    get: () => ({ ...settings }),
    save: saveSettings,
    reset: () => {
      settings = { ...defaults };
      saveSettings();
      applySettings();
    }
  };
}
