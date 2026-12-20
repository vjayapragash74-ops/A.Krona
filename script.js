/* =========================================
   A.KRONA MAIN APPLICATION CONTROLLER
   File: script.js
   Version: 1.0
========================================= */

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


/* =========================================
   APPLICATION STATE
========================================= */

const App = {
    version: "1.0.0",

    currentSection: "dashboard",

    connected: false,

    notifications: [],

    settings: {
        sound: true,
        notifications: true,
        language: "en",
        theme: "dark"
    }
};


/* =========================================
   DOM HELPERS
========================================= */

const $ = (selector) => document.querySelector(selector);

const $$ = (selector) => document.querySelectorAll(selector);


/* =========================================
   NAVIGATION
========================================= */

function initializeNavigation() {

    const navigationButtons = $$("[data-section]");

    navigationButtons.forEach(button => {

        button.addEventListener("click", () => {

            const sectionName = button.dataset.section;

            openSection(sectionName);

        });

    });

}


function openSection(sectionName) {

    const target = document.getElementById(sectionName);

    if (!target) {
        console.warn("Section not found:", sectionName);
        return;
    }

    $$(".app-section").forEach(section => {
        section.classList.remove("active");
    });

    target.classList.add("active");

    App.currentSection = sectionName;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* =========================================
   CLOCK
========================================= */

function initializeClock() {

    const clock = $("#clock");

    if (!clock) return;

    function updateClock() {

        const now = new Date();

        clock.textContent = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });

    }

    updateClock();

    setInterval(updateClock, 1000);

}


/* =========================================
   NOTIFICATIONS
========================================= */

function addNotification(message, type = "info") {

    const notification = {
        message,
        type,
        time: new Date()
    };

    App.notifications.unshift(notification);

    if (App.notifications.length > 50) {
        App.notifications.pop();
    }

    renderNotifications();

}


function renderNotifications() {

    const list = $("#notificationList");

    if (!list) return;

    list.innerHTML = "";

    if (App.notifications.length === 0) {

        list.textContent = "No new notifications.";

        return;

    }

    App.notifications.forEach(notification => {

        const item = document.createElement("p");

        item.textContent =
            notification.message +
            " — " +
            notification.time.toLocaleTimeString();

        item.classList.add("notification-item");

        list.appendChild(item);

    });

}


function initializeNotifications() {

    const clearButton = $("#clearNotificationsBtn");

    if (clearButton) {

        clearButton.addEventListener("click", () => {

            App.notifications = [];

            renderNotifications();

        });

    }

}


/* =========================================
   CONNECTION STATUS
========================================= */

function updateConnectionStatus(connected) {

    App.connected = Boolean(connected);

    const status = $("#connectionStatus");
    const dashboardStatus = $("#dashboardConnection");
    const mode = $("#robotMode");

    if (status) {

        status.textContent = connected
            ? "● Connected"
            : "● Disconnected";

        status.style.color = connected
            ? "var(--success)"
            : "var(--danger)";

    }

    if (dashboardStatus) {

        dashboardStatus.textContent = connected
            ? "Robot connected"
            : "Robot not connected";

    }

    if (mode) {

        mode.textContent = connected
            ? "Online"
            : "Offline";

    }

}


/* =========================================
   GLOBAL BUTTON EVENTS
========================================= */

function initializeGlobalButtons() {

    const restartButton = $("#restartRobotBtn");

    if (restartButton) {

        restartButton.addEventListener("click", () => {

            if (!App.connected) {

                addNotification(
                    "Connect A.KRONA before requesting a restart.",
                    "warning"
                );

                return;

            }

            addNotification(
                "Restart request requires robot firmware support.",
                "info"
            );

        });

    }

}


/* =========================================
   ERROR HANDLING
========================================= */

window.addEventListener("error", event => {

    console.error("A.KRONA application error:", event.message);

});

window.addEventListener("unhandledrejection", event => {

    console.error("A.KRONA asynchronous error:", event.reason);

});


/* =========================================
   APPLICATION INITIALIZATION
========================================= */

function initializeApplication() {

    console.log(
        "A.KRONA Application Starting...",
        App.version
    );

    initializeNavigation();

    initializeClock();

    initializeNotifications();

    initializeGlobalButtons();


    // Initialize application modules.

    initializeDashboard({
        App,
        addNotification,
        updateConnectionStatus
    });

    initializeDisplay({
        App,
        addNotification
    });

    initializeExpressions({
        App,
        addNotification
    });

    initializeMusic({
        App,
        addNotification
    });

    initializeAI({
        App,
        addNotification
    });

    initializeWiFi({
        App,
        addNotification,
        updateConnectionStatus
    });

    initializeRobot({
        App,
        addNotification,
        updateConnectionStatus
    });

    initializeGames({
        App,
        addNotification
    });

    initializeCustomizer({
        App,
        addNotification
    });

    initializeSettings({
        App,
        addNotification
    });


    // Open the dashboard first.

    openSection("dashboard");

    addNotification(
        "Welcome to A.KRONA!",
        "success"
    );

    console.log("A.KRONA Ready!");

}


/* =========================================
   START APPLICATION
========================================= */

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApplication,
        { once: true }
    );

} else {

    initializeApplication();

}


/* =========================================
   PUBLIC APPLICATION API
========================================= */

window.AKRONA = {

    version: App.version,

    openSection,

    addNotification,

    updateConnectionStatus,

    getState: () => ({
        connected: App.connected,
        currentSection: App.currentSection
    })

};
