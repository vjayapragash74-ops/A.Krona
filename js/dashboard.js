/* =========================================
   A.KRONA DASHBOARD MODULE
   File: js/dashboard.js
========================================= */

export function initializeDashboard({
    App,
    addNotification,
    updateConnectionStatus
}) {

    console.log("Dashboard initialized");


    /* ROBOT PREVIEW */

    const robotPreview = document.getElementById("robotPreview");

    const leftEye = document.getElementById("robotEyeLeft");

    const rightEye = document.getElementById("robotEyeRight");

    const expressionLabel = document.getElementById("currentExpression");


    function setExpression(expression) {

        if (!robotPreview) return;

        const allowedExpressions = [
            "happy",
            "thinking",
            "listening",
            "connecting",
            "sleeping",
            "excited",
            "warning"
        ];

        const selected = allowedExpressions.includes(expression)
            ? expression
            : "happy";

        robotPreview.className = "robot-preview " + selected;

        if (expressionLabel) {

            expressionLabel.textContent =
                "Expression: " +
                selected.charAt(0).toUpperCase() +
                selected.slice(1);

        }

    }


    setExpression("happy");


    /* CONNECTION BUTTONS */

    const connectButton =
        document.getElementById("connectRobotBtn");

    const disconnectButton =
        document.getElementById("disconnectRobotBtn");


    if (connectButton) {

        connectButton.addEventListener("click", () => {

            addNotification(
                "Starting robot discovery...",
                "info"
            );

            setExpression("connecting");

            // Actual connection will be implemented
            // in the Wi-Fi and robot modules.

            addNotification(
                "Connection service is being prepared.",
                "info"
            );

        });

    }


    if (disconnectButton) {

        disconnectButton.addEventListener("click", () => {

            updateConnectionStatus(false);

            setExpression("sleeping");

            addNotification(
                "Robot disconnected from dashboard.",
                "info"
            );

        });

    }


    /* DISPLAY ON / OFF */

    const displayButton =
        document.getElementById("displayToggleBtn");

    let displayEnabled = true;

    if (displayButton) {

        displayButton.addEventListener("click", () => {

            displayEnabled = !displayEnabled;

            displayButton.textContent = displayEnabled
                ? "Turn Display Off"
                : "Turn Display On";

            addNotification(
                "Display preference changed. Hardware support is required to apply it.",
                "info"
            );

        });

    }


    /* SOUND ON / OFF */

    const soundButton =
        document.getElementById("soundToggleBtn");

    let soundEnabled = true;

    if (soundButton) {

        soundButton.addEventListener("click", () => {

            soundEnabled = !soundEnabled;

            soundButton.textContent = soundEnabled
                ? "Turn Sound Off"
                : "Turn Sound On";

            App.settings.sound = soundEnabled;

            addNotification(
                "Sound preference updated.",
                "success"
            );

        });

    }


    /* PUBLIC DASHBOARD API */

    window.AKRONADashboard = {

        setExpression,

        setBattery(percent) {

            const value = Math.max(
                0,
                Math.min(100, Number(percent))
            );

            const dashboardBattery =
                document.getElementById("dashboardBattery");

            const headerBattery =
                document.getElementById("batteryStatus");

            if (dashboardBattery) {
                dashboardBattery.textContent = value + "%";
            }

            if (headerBattery) {
                headerBattery.textContent = "Battery: " + value + "%";
            }

        },

        setWiFiStatus(status) {

            const dashboardWifi =
                document.getElementById("dashboardWifi");

            const headerWifi =
                document.getElementById("wifiStatus");

            if (dashboardWifi) {
                dashboardWifi.textContent = status;
            }

            if (headerWifi) {
                headerWifi.textContent = "Wi-Fi: " + status;
            }

        },

        setExpression,

        setConnection(connected) {
            updateConnectionStatus(connected);
        }

    };


    // Initial dashboard values.

    updateConnectionStatus(false);

    setExpression("happy");

}
