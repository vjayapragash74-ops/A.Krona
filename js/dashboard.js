export function initializeDashboard({ App, addNotification }) {
  const connectionStatus = document.getElementById("connectionStatus");
  const wifiStatus = document.getElementById("wifiStatus");
  const batteryStatus = document.getElementById("batteryStatus");

  const dashboardConnection = document.getElementById("dashboardConnection");
  const dashboardBattery = document.getElementById("dashboardBattery");
  const dashboardWifi = document.getElementById("dashboardWifi");

  const robotMode = document.getElementById("robotMode");
  const currentExpression = document.getElementById("currentExpression");

  const connectButton = document.getElementById("connectRobotBtn");
  const disconnectButton = document.getElementById("disconnectRobotBtn");

  function updateStatus() {
    if (connectionStatus) {
      connectionStatus.textContent = "● Disconnected";
    }

    if (dashboardConnection) {
      dashboardConnection.textContent = "Not connected";
    }

    if (wifiStatus) {
      wifiStatus.textContent = "Wi-Fi: Not connected";
    }

    if (dashboardWifi) {
      dashboardWifi.textContent = "Not connected";
    }

    if (batteryStatus) {
      batteryStatus.textContent = "Battery: --%";
    }

    if (dashboardBattery) {
      dashboardBattery.textContent = "--%";
    }

    if (robotMode) {
      robotMode.textContent = "Local dashboard mode";
    }

    App.connected = false;
  }

  if (connectButton) {
    connectButton.addEventListener("click", () => {
      addNotification(
        "The dashboard is ready. Physical robot pairing is not configured yet.",
        "info"
      );
    });
  }

  if (disconnectButton) {
    disconnectButton.addEventListener("click", () => {
      updateStatus();
      addNotification("Robot status set to disconnected.", "info");
    });
  }

  if (currentExpression && !currentExpression.textContent.trim()) {
    currentExpression.textContent = "Happy";
  }

  updateStatus();

  window.addEventListener("akrona:robot-status", event => {
    const status = event.detail || {};

    if (status.connected === true) {
      App.connected = true;

      if (connectionStatus) {
        connectionStatus.textContent = "● Connected";
      }

      if (dashboardConnection) {
        dashboardConnection.textContent = "Connected";
      }
    } else {
      updateStatus();
    }
  });

  console.log("A.KRONA dashboard initialized.");
}
