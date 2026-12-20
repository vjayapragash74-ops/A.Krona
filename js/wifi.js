export function initializeWiFi({ App, addNotification }) {
  const status = document.getElementById("wifiStatus");
  const onlineStatus = document.getElementById("onlineStatus");
  const checkButton = document.getElementById("checkWiFi");
  const details = document.getElementById("wifiDetails");

  function updateWiFiStatus() {
    const online = navigator.onLine;

    App.internetConnected = online;

    if (status) {
      status.textContent = online ? "● Online" : "● Offline";
      status.classList.toggle("online", online);
      status.classList.toggle("offline", !online);
    }

    if (onlineStatus) {
      onlineStatus.textContent = online ? "Online" : "Offline";
    }

    if (details) {
      details.textContent = online
        ? "Your browser has an internet connection."
        : "No internet connection. Local dashboard features remain available.";
    }

    window.dispatchEvent(
      new CustomEvent("akrona:internet-status", {
        detail: { online }
      })
    );
  }

  checkButton?.addEventListener("click", () => {
    updateWiFiStatus();
    addNotification(
      navigator.onLine
        ? "Internet connection detected."
        : "Browser is currently offline."
    );
  });

  window.addEventListener("online", updateWiFiStatus);
  window.addEventListener("offline", updateWiFiStatus);

  updateWiFiStatus();

  window.AKRONAWiFi = {
    check: updateWiFiStatus,
    isOnline: () => navigator.onLine
  };
}
