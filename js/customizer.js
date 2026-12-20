export function initializeCustomizer({ App, addNotification }) {
  const themeSelect = document.getElementById("themeSelect");
  const accentColor = document.getElementById("accentColor");
  const brightnessControl = document.getElementById("brightnessControl");
  const animationSpeed = document.getElementById("animationSpeed");
  const saveButton = document.getElementById("saveCustomizationBtn");

  const STORAGE_KEY = "akrona-customization";

  const defaults = {
    theme: "dark",
    accent: "#2589ff",
    brightness: 100,
    animationSpeed: 1
  };

  let settings = { ...defaults };

  function loadSettings() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (saved && typeof saved === "object") {
        settings = {
          theme: ["dark", "light", "midnight"].includes(saved.theme)
            ? saved.theme : defaults.theme,
          accent: /^#[0-9a-f]{6}$/i.test(saved.accent || "")
            ? saved.accent : defaults.accent,
          brightness: Math.max(50, Math.min(100, Number(saved.brightness) || 100)),
          animationSpeed: Math.max(0.5, Math.min(2, Number(saved.animationSpeed) || 1))
        };
      }
    } catch {
      settings = { ...defaults };
    }
  }

  function applySettings() {
    document.documentElement.dataset.theme = settings.theme;

    document.documentElement.style.setProperty(
      "--accent-color",
      settings.accent
    );

    document.documentElement.style.setProperty(
      "--app-brightness",
      String(settings.brightness / 100)
    );

    document.documentElement.style.setProperty(
      "--animation-speed",
      `${settings.animationSpeed}s`
    );

    if (themeSelect) themeSelect.value = settings.theme;
    if (accentColor) accentColor.value = settings.accent;
    if (brightnessControl) brightnessControl.value = settings.brightness;
    if (animationSpeed) animationSpeed.value = settings.animationSpeed;
  }

  function readControls() {
    if (themeSelect) settings.theme = themeSelect.value;

    if (accentColor && /^#[0-9a-f]{6}$/i.test(accentColor.value)) {
      settings.accent = accentColor.value;
    }

    if (brightnessControl) {
      settings.brightness = Math.max(
        50,
        Math.min(100, Number(brightnessControl.value) || 100)
      );
    }

    if (animationSpeed) {
      settings.animationSpeed = Math.max(
        0.5,
        Math.min(2, Number(animationSpeed.value) || 1)
      );
    }
  }

  function saveCustomization() {
    readControls();
    applySettings();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      addNotification("Your customization has been saved.", "success");
    } catch {
      addNotification("Could not save customization on this device.", "warning");
    }

    window.dispatchEvent(
      new CustomEvent("akrona:customization-changed", {
        detail: { ...settings }
      })
    );
  }

  [themeSelect, accentColor, brightnessControl, animationSpeed]
    .filter(Boolean)
    .forEach(control => {
      control.addEventListener("input", () => {
        readControls();
        applySettings();
      });

      control.addEventListener("change", () => {
        readControls();
        applySettings();
      });
    });

  if (saveButton) {
    saveButton.addEventListener("click", saveCustomization);
  }

  loadSettings();
  applySettings();

  window.AKRONACustomizer = {
    applySettings,
    saveCustomization,
    getSettings: () => ({ ...settings }),
    reset: () => {
      settings = { ...defaults };
      applySettings();
      saveCustomization();
    }
  };

  console.log("A.KRONA customizer initialized.");
}
