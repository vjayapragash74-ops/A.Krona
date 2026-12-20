export function initializeDisplay({ App, addNotification }) {
  const displayText = document.getElementById("displayText");
  const displaySize = document.getElementById("displaySize");
  const displayColor = document.getElementById("displayColor");
  const displayAlignment = document.getElementById("displayAlignment");

  const sendButton = document.getElementById("sendDisplayBtn");
  const clearButton = document.getElementById("clearDisplayBtn");
  const preview = document.getElementById("displayPreview");

  let lastMessage = "";

  function updatePreview() {
    if (!preview) return;

    preview.textContent = displayText?.value || "A.KRONA";

    if (displaySize) {
      preview.style.fontSize = `${displaySize.value}px`;
    }

    if (displayColor) {
      preview.style.color = displayColor.value;
    }

    if (displayAlignment) {
      preview.style.textAlign = displayAlignment.value;
    }
  }

  function sendDisplayMessage() {
    const message = displayText?.value.trim();

    if (!message) {
      addNotification("Please type a message first.", "warning");
      return;
    }

    lastMessage = message;
    updatePreview();

    window.dispatchEvent(
      new CustomEvent("akrona:display-message", {
        detail: {
          text: message,
          size: displaySize?.value || 20,
          color: displayColor?.value || "#ffffff",
          alignment: displayAlignment?.value || "center"
        }
      })
    );

    addNotification(
      "Message prepared in the local display preview.",
      "success"
    );
  }

  function clearDisplay() {
    if (displayText) displayText.value = "";

    lastMessage = "";
    updatePreview();

    window.dispatchEvent(
      new CustomEvent("akrona:display-clear")
    );

    addNotification("Display preview cleared.", "info");
  }

  [
    displayText,
    displaySize,
    displayColor,
    displayAlignment
  ].filter(Boolean).forEach(control => {
    control.addEventListener("input", updatePreview);
    control.addEventListener("change", updatePreview);
  });

  sendButton?.addEventListener("click", sendDisplayMessage);
  clearButton?.addEventListener("click", clearDisplay);

  updatePreview();

  window.AKRONADisplay = {
    updatePreview,
    send: sendDisplayMessage,
    clear: clearDisplay,
    getLastMessage: () => lastMessage
  };

  console.log("A.KRONA display module initialized.");
}
