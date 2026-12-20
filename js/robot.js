export function initializeRobot({ App, addNotification }) {
  const elements = {
    connectionStatus: document.getElementById("connectionStatus"),
    dashboardConnection: document.getElementById("dashboardConnection"),
    batteryStatus: document.getElementById("batteryStatus"),
    dashboardBattery: document.getElementById("dashboardBattery"),
    robotMode: document.getElementById("robotMode"),
    displayToggle: document.getElementById("displayToggleBtn"),
    soundToggle: document.getElementById("soundToggleBtn"),
    restartButton: document.getElementById("restartRobotBtn")
  };

  const state = {
    connected: false,
    displayEnabled: true,
    soundEnabled: true,
    battery: null,
    deviceName: "A.KRONA",
    firmwareVersion: "Not detected",
    transport: null
  };

  const pendingCommands = [];

  function updateInterface() {
    const status = state.connected ? "Connected" : "Not connected";

    if (elements.connectionStatus) {
      elements.connectionStatus.textContent = status;
      elements.connectionStatus.classList.toggle(
        "online",
        state.connected
      );
      elements.connectionStatus.classList.toggle(
        "offline",
        !state.connected
      );
    }

    if (elements.dashboardConnection) {
      elements.dashboardConnection.textContent = status;
    }

    if (elements.batteryStatus) {
      elements.batteryStatus.textContent =
        state.battery === null ? "--" : `${state.battery}%`;
    }

    if (elements.dashboardBattery) {
      elements.dashboardBattery.textContent =
        state.battery === null ? "--" : `${state.battery}%`;
    }

    if (elements.robotMode) {
      elements.robotMode.textContent = state.connected
        ? "Robot connected"
        : "Web preview mode";
    }

    if (elements.displayToggle) {
      elements.displayToggle.textContent = state.displayEnabled
        ? "Turn Display Off"
        : "Turn Display On";
    }

    if (elements.soundToggle) {
      elements.soundToggle.textContent = state.soundEnabled
        ? "Turn Sound Off"
        : "Turn Sound On";
    }
  }

  function setConnectionStatus(connected) {
    state.connected = Boolean(connected);
    updateInterface();

    window.dispatchEvent(
      new CustomEvent("akrona:robot-status", {
        detail: {
          connected: state.connected,
          deviceName: state.deviceName
        }
      })
    );
  }

  function sendCommand(type, data = {}) {
    const command = {
      device: "A.KRONA",
      type,
      data,
      timestamp: new Date().toISOString()
    };

    if (!state.connected || !state.transport) {
      pendingCommands.push(command);

      addNotification(
        "Command saved locally. Connect the robot to send it.",
        "info"
      );

      return false;
    }

    try {
      state.transport.send(JSON.stringify(command));
      return true;
    } catch (error) {
      console.error("A.KRONA command failed:", error);

      addNotification(
        "Could not send the command to A.KRONA.",
        "warning"
      );

      return false;
    }
  }

  function setTransport(transport) {
    if (!transport || typeof transport.send !== "function") {
      throw new Error("Invalid A.KRONA communication transport.");
    }

    state.transport = transport;
    setConnectionStatus(true);

    addNotification("A.KRONA communication transport connected.", "success");
  }

  function disconnect() {
    if (state.transport && typeof state.transport.close === "function") {
      try {
        state.transport.close();
      } catch (error) {
        console.warn("Transport closing error:", error);
      }
    }

    state.transport = null;
    setConnectionStatus(false);

    addNotification("Robot communication disconnected.", "info");
  }

  function sendDisplayMessage(detail) {
    if (!detail || typeof detail.message !== "string") return;

    sendCommand("display_text", {
      message: detail.message,
      size: detail.size || "medium",
      color: detail.color || "#ffffff",
      alignment: detail.alignment || "center"
    });
  }

  function clearDisplay() {
    sendCommand("display_clear");
  }

  function changeExpression(detail) {
    if (!detail || !detail.id) return;

    sendCommand("expression_change", {
      id: detail.id,
      name: detail.name,
      emoji: detail.emoji,
      category: detail.category
    });
  }

  function handleAIAnswer(detail) {
    if (!detail || typeof detail.answer !== "string") return;

    sendCommand("ai_answer", {
      answer: detail.answer
    });
  }

  function toggleDisplay() {
    state.displayEnabled = !state.displayEnabled;

    sendCommand("display_power", {
      enabled: state.displayEnabled
    });

    updateInterface();
  }

  function toggleSound() {
    state.soundEnabled = !state.soundEnabled;

    sendCommand("sound_power", {
      enabled: state.soundEnabled
    });

    updateInterface();
  }

  function restartRobot() {
    if (!state.connected) {
      addNotification(
        "Connect A.KRONA before requesting a restart.",
        "warning"
      );
      return;
    }

    const confirmed = window.confirm(
      "Do you want to request an A.KRONA restart?"
    );

    if (!confirmed) return;

    sendCommand("restart");

    addNotification("Restart request sent.", "info");
  }

  function updateDeviceInformation(info = {}) {
    if (typeof info.battery === "number") {
      state.battery = Math.max(
        0,
        Math.min(100, Math.round(info.battery))
      );
    }

    if (info.deviceName) {
      state.deviceName = String(info.deviceName);
    }

    if (info.firmwareVersion) {
      state.firmwareVersion = String(info.firmwareVersion);
    }

    updateInterface();

    window.dispatchEvent(
      new CustomEvent("akrona:device-information", {
        detail: { ...state }
      })
    );
  }

  function flushPendingCommands() {
    if (!state.connected || !state.transport) return;

    while (pendingCommands.length > 0) {
      const command = pendingCommands[0];

      try {
        state.transport.send(JSON.stringify(command));
        pendingCommands.shift();
      } catch (error) {
        console.error("Pending command failed:", error);
        break;
      }
    }
  }

  window.addEventListener(
    "akrona:display-message",
    event => sendDisplayMessage(event.detail)
  );

  window.addEventListener(
    "akrona:display-clear",
    clearDisplay
  );

  window.addEventListener(
    "akrona:expression-change",
    event => changeExpression(event.detail)
  );

  window.addEventListener(
    "akrona:ai-answer",
    event => handleAIAnswer(event.detail)
  );

  if (elements.displayToggle) {
    elements.displayToggle.addEventListener("click", toggleDisplay);
  }

  if (elements.soundToggle) {
    elements.soundToggle.addEventListener("click", toggleSound);
  }

  if (elements.restartButton) {
    elements.restartButton.addEventListener("click", restartRobot);
  }

  updateInterface();

  window.AKRONARobot = {
    connect: setTransport,
    disconnect,
    sendCommand,
    sendDisplayMessage,
    clearDisplay,
    changeExpression,
    updateDeviceInformation,
    flushPendingCommands,
    getState: () => ({ ...state }),
    getPendingCommands: () => [...pendingCommands]
  };
}
