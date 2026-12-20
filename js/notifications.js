export function initializeNotifications({ App }) {
  const STORAGE_KEY = "akrona-notifications";
  const container =
    document.getElementById("notificationList") ||
    document.getElementById("notificationsList");

  let notifications = [];

  try {
    notifications = JSON.parse(
      localStorage.getItem(STORAGE_KEY) || "[]"
    );
  } catch {
    notifications = [];
  }

  function save() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(notifications.slice(-50))
    );
  }

  function render() {
    if (!container) return;

    container.replaceChildren();

    notifications.slice().reverse().forEach(item => {
      const entry = document.createElement("div");
      entry.className = `notification ${item.type}`;
      entry.textContent = `${item.time} — ${item.message}`;
      container.appendChild(entry);
    });
  }

  function add(message, type = "info") {
    const settings = window.AKRONASettings?.get?.();

    if (settings?.notifications === false) return;

    notifications.push({
      message: String(message),
      type,
      time: new Date().toLocaleTimeString()
    });

    notifications = notifications.slice(-50);
    save();
    render();
  }

  function clear() {
    notifications = [];
    save();
    render();
  }

  document.getElementById("clearNotifications")
    ?.addEventListener("click", clear);

  App.addNotification = add;

  window.AKRONANotifications = {
    add,
    clear,
    getAll: () => [...notifications]
  };

  render();
}
