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

/* =====================================
   A.KRONA MAIN APPLICATION
===================================== */

const App = {
  name: "A.KRONA",
  version: "1.0.0",
  started: false,
  currentSection: "dashboard",
  connected: false,
  notifications: [],
  soundEnabled: true
};

/* =====================================
   NOTIFICATIONS
===================================== */

function addNotification(message, type = "info") {
  const settings = window.AKRONASettings?.getSettings?.();

  if (settings && !settings.notifications) {
    return;
  }

  const notification = {
    id: Date.now() + Math.random(),
    message: String(message),
    type,
    time: new Date()
  };

  App.notifications.unshift(notification);

  if (App.notifications.length > 50) {
    App.notifications.pop();
  }

  const list = document.getElementById("notificationList");

  if (list) {
    const item = document.createElement("div");
    item.className = `notification-item notification-${type}`;
    item.textContent = notification.message;
    item.dataset.notificationId = String(notification.id);

    list.prepend(item);

    while (list.children.length > 50) {
      list.lastElementChild.remove();
    }
  }

  window.dispatchEvent(
    new CustomEvent("akrona:notification", {
      detail: notification
    })
  );
}

/* =====================================
   CONNECTION STATUS
===================================== */

function updateConnectionStatus(connected) {
  App.connected = Boolean(connected);

  const status = App.connected
    ? "Connected"
    : "Not connected";

  ["connectionStatus", "dashboardConnection"].forEach(id => {
    const element = document.getElementById(id);

    if (element) {
      element.textContent = status;
      element.dataset.status = App.connected
        ? "connected"
        : "disconnected";
    }
  });

  window.dispatchEvent(
    new CustomEvent("akrona:connection-changed", {
      detail: { connected: App.connected }
    })
  );
}

/* =====================================
   NAVIGATION
===================================== */

function initializeNavigation() {
  const navigationButtons = document.querySelectorAll(
    "[data-section]"
  );

  function openSection(sectionName) {
    if (!sectionName) return;

    App.currentSection = sectionName;

    navigationButtons.forEach(button => {
      const active =
        button.dataset.section === sectionName;

      button.classList.toggle("active", active);

      if (active) {
        button.setAttribute("aria-current", "page");
      } else {
        button.removeAttribute("aria-current");
      }
    });

    document.querySelectorAll("[data-section-panel]")
      .forEach(section => {
        const active =
          section.dataset.sectionPanel === sectionName;

        section.hidden = !active;
        section.classList.toggle("active", active);
      });

    window.dispatchEvent(
      new CustomEvent("akrona:section-changed", {
        detail: { section: sectionName }
      })
    );
  }

  navigationButtons.forEach(button => {
    button.addEventListener("click", () => {
      openSection(button.dataset.section);
    });
  });

  const initialSection =
    document.querySelector("[data-section-panel].active")
      ?.dataset.sectionPanel || "dashboard";

  openSection(initialSection);

  window.AKRONANavigation = {
    openSection,
    getCurrentSection: () => App.currentSection
  };
}

/* =====================================
   LIVE CLOCK
===================================== */

function initializeClock() {
  const clock = document.getElementById("clock");

  if (!clock) return;

  function updateClock() {
    const now = new Date();

    clock.textContent = now.toLocaleTimeString(
      undefined,
      {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit"
      }
    );

    clock.setAttribute("aria-label", now.toLocaleString());
  }

  updateClock();
  setInterval(updateClock, 1000);
}

/* =====================================
   CLEAR NOTIFICATIONS
===================================== */

function initializeNotifications() {
  const clearButton = document.getElementById(
    "clearNotificationsBtn"
  );

  if (!clearButton) return;

  clearButton.addEventListener("click", () => {
    App.notifications = [];

    const list = document.getElementById("notificationList");

    if (list) {
      list.replaceChildren();
    }

    addNotification("Notification list cleared.", "success");
  });
}

/* =====================================
   MODULE INITIALIZATION
===================================== */

function initializeModule(name, initializer, options) {
  try {
    initializer(options);
    console.log(`A.KRONA: ${name} initialized.`);
  } catch (error) {
    console.error(
      `A.KRONA: ${name} failed to initialize.`,
      error
    );

    addNotification(
      `${name} could not start. Check the browser console.`,
      "warning"
    );
  }
}

/* =====================================
   ERROR HANDLING
===================================== */

function initializeErrorHandling() {
  window.addEventListener("error", event => {
    console.error("A.KRONA application error:", event.error);
  });

  window.addEventListener("unhandledrejection", event => {
    console.error("A.KRONA asynchronous error:", event.reason);
  });
}

/* =====================================
   SERVICE WORKER
===================================== */

async function registerServiceWorker() {
  if (!("serviceWorker" in navigator)) {
    console.info("Service workers are not supported.");
    return;
  }

  try {
    await navigator.serviceWorker.register("./service-worker.js");
    console.log("A.KRONA service worker registered.");
  } catch (error) {
    console.warn("Service worker registration failed:", error);
  }
}

/* =====================================
   START APPLICATION
===================================== */

function startAKRONA() {
  if (App.started) return;

  App.started = true;

  initializeErrorHandling();
  initializeNavigation();
  initializeClock();
  initializeNotifications();

  const options = {
    App,
    addNotification,
    updateConnectionStatus
  };

  initializeModule("Dashboard", initializeDashboard, options);
  initializeModule("Display", initializeDisplay, options);
  initializeModule("Expressions", initializeExpressions, options);
  initializeModule("Music", initializeMusic, options);
  initializeModule("AI Assistant", initializeAI, options);
  initializeModule("Wi-Fi", initializeWiFi, options);
  initializeModule("Robot", initializeRobot, options);
  initializeModule("Games", initializeGames, options);
  initializeModule("Customizer", initializeCustomizer, options);
  initializeModule("Settings", initializeSettings, options);

  window.AKRONA = {
    App,
    addNotification,
    updateConnectionStatus,

    getStatus() {
      return {
        name: App.name,
        version: App.version,
        connected: App.connected,
        currentSection: App.currentSection,
        started: App.started
      };
    }
  };

  registerServiceWorker();

  addNotification("Welcome to A.KRONA!", "success");

  console.log(`A.KRONA ${App.version} started successfully.`);
}

/* =====================================
   WAIT FOR HTML
===================================== */

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    startAKRONA,
    { once: true }
  );
} else {
  startAKRONA();
}
