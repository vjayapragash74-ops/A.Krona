export function initializeDashboard({ App, addNotification }) {
  const connectionStatus = document.getElementById("connectionStatus");
  const dashboardConnection = document.getElementById("dashboardConnection");
  const connectButton = document.getElementById("connectRobotBtn");
  const disconnectButton = document.getElementById("disconnectRobotBtn");
  const robotPreview = document.getElementById("robotPreview");
  const currentExpression = document.getElementById("currentExpression");
  const robotMode = document.getElementById("robotMode");

  let connected = false;

  const expressionStates = [
    "happy",
    "thinking",
    "listening",
    "connecting",
    "sleeping",
    "excited",
    "warning"
  ];

  function updateConnectionStatus(value) {
    connected = Boolean(value);

    const label = connected ? "Connected" : "Not connected";

    if (connectionStatus) {
      connectionStatus.textContent = label;
      connectionStatus.classList.toggle("online", connected);
      connectionStatus.classList.toggle("offline", !connected);
    }

    if (dashboardConnection) {
      dashboardConnection.textContent = label;
    }

    if (robotMode) {
      robotMode.textContent = connected
        ? "Robot connected"
        : "Web preview mode";
    }

    if (connectButton) {
      connectButton.disabled = connected;
    }

    if (disconnectButton) {
      disconnectButton.disabled = !connected;
    }
  }

  function setExpression(expression) {
    const selected = expressionStates.includes(expression)
      ? expression
      : "happy";

    if (robotPreview) {
      expressionStates.forEach(state => {
        robotPreview.classList.remove(state);
      });

      robotPreview.classList.add(selected);
      robotPreview.dataset.expression = selected;
    }

    if (currentExpression) {
      currentExpression.textContent =
        selected.charAt(0).toUpperCase() + selected.slice(1);
    }
  }

  function connectRobot() {
    if (connected) return;

    addNotification(
      "Robot pairing is not configured yet. The website preview is available.",
      "info"
    );
  }

  function disconnectRobot() {
    if (window.AKRONARobot) {
      window.AKRONARobot.disconnect();
    } else {
      updateConnectionStatus(false);
    }
  }

  if (connectButton) {
    connectButton.addEventListener("click", connectRobot);
  }

  if (disconnectButton) {
    disconnectButton.addEventListener("click", disconnectRobot);
  }

  window.addEventListener("akrona:robot-status", event => {
    updateConnectionStatus(event.detail?.connected === true);
  });

  updateConnectionStatus(false);
  setExpression("happy");

  window.AKRONADashboard = {
    updateConnectionStatus,
    setExpression,
    getConnectionStatus: () => connected
  };

  console.log("A.KRONA dashboard initialized.");
}
