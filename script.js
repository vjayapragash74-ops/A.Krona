import { initializeDashboard } from "./js/dashboard.js";
import { initializeDisplay } from "./js/display.js";
import { initializeExpressions } from "./js/expressions.js";
import { initializeMusic } from "./js/music.js";
import { initializeAI } from "./js/ai.js";
import { initializeWiFi } from "./js/wifi.js";
import { initializeRobot } from "./js/robot.js";
import { initializeGames } from "./js/games.js";
import { initializeCustomizer } from "./js/customizer.js";
import { initializeSettings } from "./js/settings.js";
import { initializeNotifications } from "./js/notifications.js";

const App = {
  connected: false,
  controller: "esp8266",
  deviceName: "A.KRONA",
  soundEnabled: true
};

function addNotification(message, type = "info") {
  if (window.AKRONANotifications) {
    window.AKRONANotifications.add(message, type);
  } else {
    console.log(`[${type}] ${message}`);
  }
}

const modules = [
  ["Notifications", initializeNotifications],
  ["Dashboard", initializeDashboard],
  ["Display", initializeDisplay],
  ["Expressions", initializeExpressions],
  ["Music", initializeMusic],
  ["AI Assistant", initializeAI],
  ["Wi-Fi", initializeWiFi],
  ["Robot", initializeRobot],
  ["Games", initializeGames],
  ["Customizer", initializeCustomizer],
  ["Settings", initializeSettings]
];

function initializeApp() {
  modules.forEach(([name, initialize]) => {
    try {
      initialize({ App, addNotification });
      console.log(`${name} initialized.`);
    } catch (error) {
      console.error(`${name} initialization failed:`, error);
    }
  });

  initializeNavigation();
  initializeClock();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js")
      .catch(error => console.warn("Service worker:", error));
  }

  addNotification("A.KRONA dashboard initialized.", "success");
}

function initializeNavigation() {
  const buttons = document.querySelectorAll("[data-section]");

  buttons.forEach(button => {
    button.addEventListener("click", () => {
      openSection(button.dataset.section);
    });
  });

  openSection("dashboard");
}

function openSection(sectionName) {
  const target = document.getElementById(sectionName);

  if (!target) {
    console.warn(`Section not found: ${sectionName}`);
    return;
  }

  document.querySelectorAll(".app-section").forEach(section => {
    section.classList.remove("active");
    section.hidden = true;
  });

  target.hidden = false;
  target.classList.add("active");

  document.querySelectorAll("[data-section]").forEach(button => {
    const selected = button.dataset.section === sectionName;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
  });
}

function initializeClock() {
  const clock = document.getElementById("currentTime");
  const date = document.getElementById("currentDate");

  function update() {
    const now = new Date();

    if (clock) {
      clock.textContent = now.toLocaleTimeString();
    }

    if (date) {
      date.textContent = now.toLocaleDateString();
    }
  }

  update();
  setInterval(update, 1000);
}

window.AKRONA = {
  App,
  addNotification,
  openSection
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp);
} else {
  initializeApp();
}
