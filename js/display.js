/* =========================================
   A.KRONA DISPLAY CONTROL MODULE
   File: js/display.js
========================================= */

export function initializeDisplay({ App, addNotification }) {

    console.log("Display module initialized");

    const textInput = document.getElementById("displayText");
    const sizeInput = document.getElementById("displaySize");
    const colorInput = document.getElementById("displayColor");
    const alignmentInput = document.getElementById("displayAlignment");

    const preview = document.getElementById("displayPreview");

    const sendButton = document.getElementById("sendDisplayBtn");
    const clearButton = document.getElementById("clearDisplayBtn");


    /* UPDATE DISPLAY PREVIEW */

    function updatePreview() {

        if (!preview) return;

        const message = textInput.value.trim();

        preview.textContent = message || "Display Preview";

        preview.style.color = colorInput.value;

        preview.style.textAlign = alignmentInput.value;

        preview.style.justifyContent =
            alignmentInput.value === "left"
                ? "start"
                : alignmentInput.value === "right"
                    ? "end"
                    : "center";

        const sizes = {
            small: "14px",
            medium: "20px",
            large: "28px"
        };

        preview.style.fontSize =
            sizes[sizeInput.value] || "20px";

    }


    /* LIVE PREVIEW EVENTS */

    textInput.addEventListener("input", updatePreview);

    sizeInput.addEventListener("change", updatePreview);

    colorInput.addEventListener("input", updatePreview);

    alignmentInput.addEventListener("change", updatePreview);


    /* SEND MESSAGE */

    function sendMessage() {

        const message = textInput.value.trim();

        if (!message) {

            addNotification(
                "Please type a message first.",
                "warning"
            );

            return;

        }

        if (message.length > 200) {

            addNotification(
                "Message is too long.",
                "warning"
            );

            return;

        }

        const displayData = {

            type: "display_text",

            message: message,

            size: sizeInput.value,

            color: colorInput.value,

            alignment: alignmentInput.value

        };


        /*
          Hardware communication will be added
          through the secure robot connection module.
        */

        window.dispatchEvent(

            new CustomEvent("akrona:display-message", {

                detail: displayData

            })

        );


        addNotification(
            "Message prepared for A.KRONA. Connect the robot to send it.",
            "info"
        );

    }


    /* CLEAR DISPLAY */

    function clearMessage() {

        textInput.value = "";

        updatePreview();

        window.dispatchEvent(

            new CustomEvent("akrona:display-clear")

        );

        addNotification(
            "Display preview cleared.",
            "success"
        );

    }


    if (sendButton) {

        sendButton.addEventListener(
            "click",
            sendMessage
        );

    }


    if (clearButton) {

        clearButton.addEventListener(
            "click",
            clearMessage
        );

    }


    /* INITIAL PREVIEW */

    updatePreview();


    /* PUBLIC DISPLAY API */

    window.AKRONADisplay = {

        updatePreview,

        sendMessage,

        clearMessage

    };

}
