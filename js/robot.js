export function initializeRobot({ App, addNotification }) {
  const connectButton = document.getElementById("connectRobot");
  const disconnectButton = document.getElementById("disconnectRobot");
  const restartButton = document.getElementById("restartRobot");
  const brightness = document.getElementById("robotBrightness");
  const deviceName = document.getElementById("deviceName");

  // Universal controller selection
  const controllerSelect =
    document.getElementById("controllerSelect");

  const connectionStatus =
    document.getElementById("connectionStatus");

  const controllerInfo =
    document.getElementById("controllerInfo");

  const supportedControllers = {
    esp8266: {
      name: "ESP8266 NodeMCU",
      connection: "Wi-Fi or USB serial",
      transport: "wifi-or-serial"
    },

    pico_h: {
      name: "Raspberry Pi Pico H",
      connection: "USB serial or external wireless module",
      transport: "serial"
    }
  };

  let connected = false;
  let transport = null;

  App.controller = localStorage.getItem("akrona-controller") || "esp8266";
  App.connected = false;

  function selectedController() {
    return supportedControllers[App.controller]
      ? App.controller
      : "esp8266";
  }

  function updateStatus() {
    if (connectionStatus) {
      connectionStatus.textContent = connected
        ? `Connected - ${supportedControllers[App.controller].name}`
        : `Disconnected - ${supportedControllers[App.controller].name}`;

      connectionStatus.classList.toggle("online", connected);
      connectionStatus.classList.toggle("offline", !connected);
    }

    if (controllerInfo) {
      controllerInfo.textContent =
        supportedControllers[App.controller].name;
    }

    App.connected = connected;

    window.dispatchEvent(
      new CustomEvent("akrona:robot-status", {
        detail: {
          connected,
          controller: App.controller
        }
      })
    );
  }

  function selectController(controller) {
    if (!supportedControllers[controller]) {
      addNotification("Unsupported controller selected.");
      return;
    }

    if (connected) {
      addNotification("Disconnect before changing the controller.");
      if (controllerSelect) {
        controllerSelect.value = App.controller;
      }
      return;
    }

    App.controller = controller;
    localStorage.setItem("akrona-controller", controller);

    updateStatus();

    addNotification(
      `${supportedControllers[controller].name} selected.`
    );
  }

  async function connect() {
    if (connected) return;

    const controller = selectedController();

    // USB serial connection, where supported by the browser
    if ("serial" in navigator) {
      try {
        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: 115200 });

        transport = {
          type: "serial",
          port
        };

        connected = true;
        updateStatus();

        addNotification(
          `${supportedControllers[controller].name} connected by USB.`,
          "success"
        );

        return;
      } catch (error) {
        addNotification(
          "USB connection was cancelled or unavailable."
        );
        return;
      }
    }

    addNotification(
      "This browser does not support USB serial. A compatible Wi-Fi connection adapter is needed."
    );
  }

  async function disconnect() {
    connected = false;

    if (transport?.port) {
      try {
        await transport.port.close();
      } catch (error) {
        // Continue updating the website status.
      }
    }

    transport = null;
    updateStatus();

    addNotification("Robot disconnected.");
  }

  async function sendCommand(command, value = null) {
    if (!connected || !transport) {
      addNotification("Connect the robot before sending commands.");
      return false;
    }

    const message = JSON.stringify({
      device: "AKRONA",
      controller: App.controller,
      command,
      value
    }) + "\n";

    if (transport.type === "serial") {
      try {
        const writer = transport.port.writable.getWriter();

        await writer.write(
          new TextEncoder().encode(message)
        );

        writer.releaseLock();
        return true;
      } catch (error) {
        addNotification("Could not send the command.");
        return false;
      }
    }

    return false;
  }

  controllerSelect?.addEventListener("change", () => {
    selectController(controllerSelect.value);
  });

  if (controllerSelect) {
    controllerSelect.value = selectedController();
  }

  connectButton?.addEventListener("click", connect);
  disconnectButton?.addEventListener("click", disconnect);

  restartButton?.addEventListener("click", () => {
    if (confirm("Send a restart command to A.KRONA?")) {
      sendCommand("restart");
    }
  });

  brightness?.addEventListener("input", () => {
    sendCommand("brightness", Number(brightness.value));
  });

  deviceName?.addEventListener("change", () => {
    App.deviceName = deviceName.value.trim() || "A.KRONA";
  });

  window.addEventListener("akrona:display-message", event => {
    sendCommand("display", event.detail);
  });

  window.addEventListener("akrona:expression-changed", event => {
    sendCommand("expression", event.detail.expression);
  });

  window.addEventListener("akrona:robot-status", event => {
    if (event.detail?.connected === false && connected) {
      disconnect();
    }
  });

  updateStatus();

  window.AKRONARobot = {
    connect,
    disconnect,
    sendCommand,
    selectController,
    getController: selectedController,
    isConnected: () => connected,
    supportedControllers
  };
}
