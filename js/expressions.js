const EXPRESSIONS = [
  { id: "happy", name: "Happy", emoji: "😊", category: "Happy" },
  { id: "very-happy", name: "Very Happy", emoji: "😄", category: "Happy" },
  { id: "laughing", name: "Laughing", emoji: "😂", category: "Happy" },
  { id: "love", name: "Love", emoji: "🥰", category: "Happy" },
  { id: "cool", name: "Cool", emoji: "😎", category: "Happy" },
  { id: "excited", name: "Excited", emoji: "🤩", category: "Happy" },
  { id: "wink", name: "Winking", emoji: "😉", category: "Happy" },
  { id: "silly", name: "Silly", emoji: "😜", category: "Happy" },
  { id: "smiling", name: "Smiling", emoji: "😁", category: "Happy" },

  { id: "sad", name: "Sad", emoji: "😢", category: "Sad" },
  { id: "crying", name: "Crying", emoji: "😭", category: "Sad" },
  { id: "worried", name: "Worried", emoji: "😟", category: "Sad" },
  { id: "disappointed", name: "Disappointed", emoji: "😞", category: "Sad" },
  { id: "confused", name: "Confused", emoji: "😕", category: "Sad" },
  { id: "shy", name: "Shy", emoji: "☺️", category: "Sad" },

  { id: "thinking", name: "Thinking", emoji: "🤔", category: "Thinking" },
  { id: "idea", name: "New Idea", emoji: "💡", category: "Thinking" },
  { id: "curious", name: "Curious", emoji: "🧐", category: "Thinking" },
  { id: "focused", name: "Focused", emoji: "🎯", category: "Thinking" },
  { id: "question", name: "Question", emoji: "❓", category: "Thinking" },
  { id: "surprised", name: "Surprised", emoji: "😮", category: "Thinking" },
  { id: "sleepy", name: "Sleepy", emoji: "😴", category: "Thinking" },

  { id: "listening", name: "Listening", emoji: "👂", category: "Communication" },
  { id: "speaking", name: "Speaking", emoji: "🗣️", category: "Communication" },
  { id: "hello", name: "Hello", emoji: "👋", category: "Communication" },
  { id: "waiting", name: "Waiting", emoji: "⏳", category: "Communication" },
  { id: "answering", name: "Answering", emoji: "💬", category: "Communication" },
  { id: "connected", name: "Connected", emoji: "🔗", category: "Communication" },
  { id: "offline", name: "Offline", emoji: "📴", category: "Communication" },

  { id: "gaming", name: "Gaming", emoji: "🎮", category: "Gaming" },
  { id: "winner", name: "Winner", emoji: "🏆", category: "Gaming" },
  { id: "thinking-game", name: "Game Thinking", emoji: "🧩", category: "Gaming" },
  { id: "surprise-game", name: "Game Surprise", emoji: "🎲", category: "Gaming" },
  { id: "celebration", name: "Celebration", emoji: "🎉", category: "Gaming" },

  { id: "robot", name: "Robot Mode", emoji: "🤖", category: "Technology" },
  { id: "charging", name: "Charging", emoji: "🔋", category: "Technology" },
  { id: "wifi", name: "Wi-Fi", emoji: "📶", category: "Technology" },
  { id: "loading", name: "Loading", emoji: "⚙️", category: "Technology" },
  { id: "update", name: "Updating", emoji: "🔄", category: "Technology" },
  { id: "music", name: "Music", emoji: "🎵", category: "Technology" },
  { id: "camera", name: "Camera", emoji: "📷", category: "Technology" },

  { id: "warning", name: "Warning", emoji: "⚠️", category: "Special" },
  { id: "error", name: "Error", emoji: "❌", category: "Special" },
  { id: "success", name: "Success", emoji: "✅", category: "Special" },
  { id: "sleep", name: "Sleep Mode", emoji: "🌙", category: "Special" },
  { id: "star", name: "Star", emoji: "⭐", category: "Special" },
  { id: "heart", name: "Friendship", emoji: "💙", category: "Special" },
  { id: "rainbow", name: "Rainbow", emoji: "🌈", category: "Special" },
  { id: "fire", name: "Fire", emoji: "🔥", category: "Special" },
  { id: "magic", name: "Magic", emoji: "✨", category: "Special" }
];

export function initializeExpressions({ App, addNotification }) {
  const grid = document.getElementById("expressionGrid");
  const categorySelect = document.getElementById("expressionCategory");
  const randomButton = document.getElementById("randomExpressionBtn");
  const autoButton = document.getElementById("autoExpressionBtn");
  const manualButton = document.getElementById("manualExpressionBtn");

  if (!grid) {
    console.warn("A.KRONA expression grid was not found.");
    return;
  }

  let currentExpression = EXPRESSIONS[0];
  let autoTimer = null;
  let favourites = [];

  try {
    favourites = JSON.parse(
      localStorage.getItem("akrona-expression-favourites") || "[]"
    );
    if (!Array.isArray(favourites)) favourites = [];
  } catch {
    favourites = [];
  }

  function saveFavourites() {
    try {
      localStorage.setItem(
        "akrona-expression-favourites",
        JSON.stringify(favourites)
      );
    } catch {
      addNotification("Could not save favourites on this device.", "warning");
    }
  }

  function applyExpression(expression) {
    if (!expression) return;

    currentExpression = expression;

    const label = document.getElementById("currentExpression");
    if (label) label.textContent = expression.name;

    const preview = document.getElementById("robotPreview");
    if (preview) {
      preview.dataset.expression = expression.id;
      preview.setAttribute("aria-label", expression.name);
    }

    const dashboardExpression = {
      thinking: "thinking",
      listening: "listening",
      connected: "connecting",
      offline: "warning",
      charging: "excited",
      loading: "connecting",
      sleep: "sleeping",
      sleepy: "sleeping",
      warning: "warning",
      error: "warning",
      excited: "excited"
    };

    const previewState = dashboardExpression[expression.id] || "happy";

    if (window.AKRONADashboard?.setExpression) {
      window.AKRONADashboard.setExpression(previewState);
    }

    window.dispatchEvent(
      new CustomEvent("akrona:expression-change", {
        detail: {
          id: expression.id,
          name: expression.name,
          emoji: expression.emoji,
          category: expression.category
        }
      })
    );

    renderExpressions();
  }

  function renderExpressions() {
    const selectedCategory = categorySelect?.value || "all";

    const filtered = EXPRESSIONS.filter(expression => {
      return selectedCategory === "all" ||
        selectedCategory === expression.category.toLowerCase();
    });

    grid.replaceChildren();

    filtered.forEach(expression => {
      const item = document.createElement("div");
      item.className = "expression-item";
      item.dataset.expressionId = expression.id;
      item.setAttribute("role", "group");

      const selectButton = document.createElement("button");
      selectButton.type = "button";
      selectButton.className = "expression-select";
      selectButton.setAttribute(
        "aria-label",
        `Select ${expression.name} expression`
      );

      const emoji = document.createElement("span");
      emoji.className = "expression-emoji";
      emoji.textContent = expression.emoji;

      const name = document.createElement("span");
      name.className = "expression-name";
      name.textContent = expression.name;

      selectButton.append(emoji, name);

      selectButton.addEventListener("click", () => {
        applyExpression(expression);
        addNotification(
          `${expression.name} expression selected.`,
          "success"
        );
      });

      const favouriteButton = document.createElement("button");
      favouriteButton.type = "button";
      favouriteButton.className = "expression-favourite";
      favouriteButton.textContent = favourites.includes(expression.id)
        ? "★"
        : "☆";
      favouriteButton.setAttribute(
        "aria-label",
        favourites.includes(expression.id)
          ? `Remove ${expression.name} from favourites`
          : `Add ${expression.name} to favourites`
      );

      favouriteButton.addEventListener("click", () => {
        if (favourites.includes(expression.id)) {
          favourites = favourites.filter(id => id !== expression.id);
        } else {
          favourites.push(expression.id);
        }

        saveFavourites();
        renderExpressions();
      });

      if (currentExpression.id === expression.id) {
        item.classList.add("active");
      }

      item.append(selectButton, favouriteButton);
      grid.appendChild(item);
    });
  }

  function chooseRandomExpression() {
    const choices = EXPRESSIONS.filter(
      expression => expression.id !== currentExpression.id
    );

    const random = choices[
      Math.floor(Math.random() * choices.length)
    ];

    applyExpression(random);
  }

  function stopAutomaticMode() {
    if (autoTimer !== null) {
      clearInterval(autoTimer);
      autoTimer = null;
    }

    if (autoButton) {
      autoButton.setAttribute("aria-pressed", "false");
      autoButton.classList.remove("active");
    }
  }

  function startAutomaticMode() {
    stopAutomaticMode();

    autoTimer = setInterval(() => {
      chooseRandomExpression();
    }, 4000);

    if (autoButton) {
      autoButton.setAttribute("aria-pressed", "true");
      autoButton.classList.add("active");
    }

    addNotification("Automatic expression mode enabled.", "success");
  }

  if (categorySelect) {
    categorySelect.addEventListener("change", renderExpressions);
  }

  if (randomButton) {
    randomButton.addEventListener("click", chooseRandomExpression);
  }

  if (autoButton) {
    autoButton.addEventListener("click", () => {
      if (autoTimer !== null) {
        stopAutomaticMode();
        addNotification("Automatic expression mode stopped.", "info");
      } else {
        startAutomaticMode();
      }
    });
  }

  if (manualButton) {
    manualButton.addEventListener("click", () => {
      stopAutomaticMode();
      addNotification("Manual expression mode enabled.", "success");
    });
  }

  renderExpressions();
  applyExpression(currentExpression);

  window.AKRONAExpressions = {
    expressions: EXPRESSIONS,
    applyExpression,
    chooseRandomExpression,
    startAutomaticMode,
    stopAutomaticMode,
    getCurrentExpression: () => currentExpression,
    getFavourites: () => [...favourites]
  };
}
