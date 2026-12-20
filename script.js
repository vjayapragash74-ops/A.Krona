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

/* =================================
   A.KRONA MAIN APPLICATION
================================= */

const App = {
  name: "A.KRONA",
  version: "1.0.0",
  currentSection: "dashboard",
  connected: false,
  notifications: [],
  soundEnabled: true
};

window.AKRONAApp = App;

/* =================================
   NOTIFICATION SYSTEM
================================= */

function addNotification(message, type = "info") {
  const notification = {
    message,
    type,
    time: new Date().toLocaleTimeString()
  };

  App.notifications.unshift(notification);

  if (App.notifications.length > 50) {
    App.notifications.pop();
  }

  const list = document.getElementById("notificationList");

  if (list) {
    const item = document.createElement("div");
    item.className = `notification notification-${type}`;

    const messageElement = document.createElement("span");
    messageElement.textContent = message;

    const timeElement = document.createElement("small");
    timeElement.textContent = notification.time;

    item.append(messageElement, timeElement);
    list.prepend(item);
  }

  console.log(`[A.KRONA] ${message}`);
}

window.AKRONAAddNotification = addNotification;

/* =================================
   DASHBOARD NAVIGATION
================================= */

function openSection(sectionName) {
  const target = document.getElementById(sectionName);

  if (!target || !target.classList.contains("app-section")) {
    console.warn("Section not found:", sectionName);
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

  App.currentSection = sectionName;

  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });

  window.dispatchEvent(
    new CustomEvent("akrona:section-changed", {
      detail: { section: sectionName }
    })
  );
}

function initializeNavigation() {
  document.addEventListener("click", event => {
    const button = event.target.closest("[data-section]");

    if (!button) return;

    event.preventDefault();
    openSection(button.dataset.section);
  });

  openSection("dashboard");
}

/* =================================
   CLOCK
================================= */

function initializeClock() {
  const clock = document.getElementById("clock");

  function updateClock() {
    if (!clock) return;

    clock.textContent = new Date().toLocaleTimeString(
      "en-IN",
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    );
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* =================================
   CLEAR NOTIFICATIONS
================================= */

function initializeNotifications() {
  const clearButton = document.getElementById("clearNotificationsBtn");

  if (!clearButton) return;

  clearButton.addEventListener("click", () => {
    App.notifications = [];

    const list = document.getElementById("notificationList");

    if (list) {
      list.replaceChildren();
    }

    addNotification("Notifications cleared.", "success");
  });
}

/* =================================
   MODULE INITIALIZATION
================================= */

function initializeModule(name, initializer) {
  try {
    initializer({
      App,
      addNotification
    });

    console.log(`${name} initialized successfully.`);
  } catch (error) {
    console.error(`${name} initialization failed:`, error);
    addNotification(`${name} could not initialize.`, "warning");
  }
}

/* =================================
   SERVICE WORKER
================================= */

function initializeOfflineSupport() {
  if (!("serviceWorker" in navigator)) return;

  if (location.protocol !== "https:" &&
      location.hostname !== "localhost") {
    return;
  }

  navigator.serviceWorker.register("./service-worker.js")
    .then(() => {
      console.log("A.KRONA offline support registered.");
    })
    .catch(error => {
      console.warn("Offline support registration failed:", error);
    });
}

/* =================================
   START APPLICATION
================================= */

function startAKRONA() {
  initializeNavigation();
  initializeClock();
  initializeNotifications();

  initializeModule("Dashboard", initializeDashboard);
  initializeModule("Display", initializeDisplay);
  initializeModule("Expressions", initializeExpressions);
  initializeModule("Music", initializeMusic);
  initializeModule("AI Assistant", initializeAI);
  initializeModule("Wi-Fi Status", initializeWiFi);
  initializeModule("Robot Controls", initializeRobot);
  initializeModule("Games", initializeGames);
  initializeModule("Customizer", initializeCustomizer);
  initializeModule("Settings", initializeSettings);

  initializeOfflineSupport();

  console.log("A.KRONA application started.");
  addNotification("Welcome to A.KRONA!", "success");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", startAKRONA, {
    once: true
  });
} else {
  startAKRONA();
}
