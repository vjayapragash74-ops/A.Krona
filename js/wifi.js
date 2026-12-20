export function initializeWiFi({ App, addNotification }) {
  const wifiStatus = document.getElementById("wifiStatus");
  const dashboardWifi = document.getElementById("dashboardWifi");
  const connectionStatus = document.getElementById("connectionStatus");

  let lastOnlineState = navigator.onLine;

  function updateWiFiStatus() {
    const online = navigator.onLine;

    if (wifiStatus) {
      wifiStatus.textContent = online ? "Online" : "Offline";
      wifiStatus.classList.toggle("online", online);
      wifiStatus.classList.toggle("offline", !online);
    }

    if (dashboardWifi) {
      dashboardWifi.textContent = online ? "Connected" : "No Internet";
    }

    if (connectionStatus) {
      connectionStatus.dataset.internet = online ? "online" : "offline";
    }

    if (online !== lastOnlineState) {
      addNotification(
        online
          ? "Internet connection restored."
          : "Internet connection lost. Offline features remain available.",
        online ? "success" : "warning"
      );

      lastOnlineState = online;
    }

    window.dispatchEvent(
      new CustomEvent("akrona:internet-status", {
        detail: {
          online,
          checkedAt: new Date().toISOString()
        }
      })
    );
  }

  function getNetworkInformation() {
    const connection =
      navigator.connection ||
      navigator.mozConnection ||
      navigator.webkitConnection;

    if (!connection) {
      return {
        online: navigator.onLine,
        type: "Not available",
        effectiveType: "Not available",
        downlink: null
      };
    }

    return {
      online: navigator.onLine,
      type: connection.type || "Unknown",
      effectiveType: connection.effectiveType || "Unknown",
      downlink: connection.downlink ?? null
    };
  }

  function showNetworkDetails() {
    const details = getNetworkInformation();

    addNotification(
      `Internet: ${details.online ? "Online" : "Offline"} | Network: ${details.effectiveType}`,
      "info"
    );

    return details;
  }

  function handleOnline() {
    updateWiFiStatus();
  }

  function handleOffline() {
    updateWiFiStatus();
  }

  window.addEventListener("online", handleOnline);
  window.addEventListener("offline", handleOffline);

  const connection =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection;

  if (connection) {
    connection.addEventListener("change", updateWiFiStatus);
  }

  updateWiFiStatus();

  window.AKRONAWiFi = {
    refresh: updateWiFiStatus,
    getNetworkInformation,
    showNetworkDetails,
    isOnline: () => navigator.onLine
  };
}
