export function initializeCustomizer({ App, addNotification }) {
  const STORAGE_KEY = "akrona-customizer";

  const defaults = {
    theme: "dark",
    accent: "#2196f3",
    fontSize: "medium",
    animationSpeed: 1,
    compactMode: false
  };

  let preferences;

  try {
    preferences = {
      ...defaults,
      ...JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")
    };
  } catch {
    preferences = { ...defaults };
  }

  const themeSelect = document.getElementById("themeSelect");
  const accentPicker = document.getElementById("accentColor");
  const fontSelect = document.getElementById("fontSize");
  const animationSlider = document.getElementById("animationSpeed");
  const compactToggle = document.getElementById("compactMode");
  const resetButton = document.getElementById("resetCustomizer");

  function applyPreferences() {
    const root = document.documentElement;

    root.dataset.theme = preferences.theme;
    root.style.setProperty("--accent-color", preferences.accent);
    root.style.setProperty(
      "--animation-speed",
      `${preferences.animationSpeed}s`
    );

    root.dataset.fontSize = preferences.fontSize;
    root.classList.toggle("compact-mode", preferences.compactMode);

    if (themeSelect) themeSelect.value = preferences.theme;
    if (accentPicker) accentPicker.value = preferences.accent;
    if (fontSelect) fontSelect.value = preferences.fontSize;
    if (animationSlider) {
      animationSlider.value = preferences.animationSpeed;
    }
    if (compactToggle) {
      compactToggle.checked = preferences.compactMode;
    }
  }

  function savePreferences() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(preferences)
      );
    } catch {
      addNotification("Could not save customization.");
    }

    applyPreferences();

    window.dispatchEvent(
      new CustomEvent("akrona:customizer-changed", {
        detail: { ...preferences }
      })
    );
  }

  themeSelect?.addEventListener("change", () => {
    preferences.theme = themeSelect.value;
    savePreferences();
  });

  accentPicker?.addEventListener("input", () => {
    preferences.accent = accentPicker.value;
    savePreferences();
  });

  fontSelect?.addEventListener("change", () => {
    preferences.fontSize = fontSelect.value;
    savePreferences();
  });

  animationSlider?.addEventListener("input", () => {
    preferences.animationSpeed =
      Number(animationSlider.value) || 1;
    savePreferences();
  });

  compactToggle?.addEventListener("change", () => {
    preferences.compactMode = compactToggle.checked;
    savePreferences();
  });

  resetButton?.addEventListener("click", () => {
    preferences = { ...defaults };
    savePreferences();
    addNotification("Dashboard appearance reset.", "success");
  });

  applyPreferences();

  window.AKRONACustomizer = {
    get: () => ({ ...preferences }),
    update: changes => {
      preferences = { ...preferences, ...changes };
      savePreferences();
    },
    reset: () => {
      preferences = { ...defaults };
      savePreferences();
    }
  };
}
