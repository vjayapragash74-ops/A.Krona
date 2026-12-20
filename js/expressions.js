const EXPRESSIONS = {
  happy: ["😊", "😄", "😁", "🙂", "😃", "🥳"],
  sad: ["😢", "😭", "🥺", "😔", "🙁"],
  thinking: ["🤔", "🧐", "💭", "😶", "🫤"],
  love: ["💙", "💖", "💕", "🥰", "😍"],
  reactions: ["😮", "😲", "😎", "🤩", "😴", "😂"],
  communication: ["👋", "🙋", "💬", "📢", "🤖"],
  gaming: ["🎮", "🏆", "🎯", "👾", "🕹️"],
  technology: ["⚙️", "💻", "🔋", "📡", "🛠️"],
  warnings: ["⚠️", "❗", "🚨", "🔴", "🟠"],
  special: ["⭐", "✨", "🌟", "🔥", "🎉", "💫"]
};

export function initializeExpressions({ App, addNotification }) {
  const preview = document.getElementById("expressionPreview");
  const grid = document.getElementById("expressionGrid");
  const categorySelect = document.getElementById("expressionCategory");
  const randomButton = document.getElementById("randomExpression");
  const autoButton = document.getElementById("autoExpression");
  const favoriteButton = document.getElementById("favoriteExpression");

  let currentExpression = "😊";
  let autoMode = false;
  let autoTimer = null;
  const favorites = new Set();

  function showExpression(expression) {
    currentExpression = expression;

    if (preview) {
      preview.textContent = expression;
    }

    App.expression = expression;

    window.dispatchEvent(
      new CustomEvent("akrona:expression-changed", {
        detail: { expression }
      })
    );
  }

  function renderExpressions() {
    if (!grid) return;

    const category = categorySelect?.value || "happy";
    const expressions = EXPRESSIONS[category] || EXPRESSIONS.happy;

    grid.replaceChildren();

    expressions.forEach(expression => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "expression-option";
      button.textContent = expression;
      button.setAttribute("aria-label", `Choose ${expression}`);

      button.addEventListener("click", () => {
        showExpression(expression);
      });

      grid.appendChild(button);
    });
  }

  categorySelect?.addEventListener("change", renderExpressions);

  randomButton?.addEventListener("click", () => {
    const all = Object.values(EXPRESSIONS).flat();
    const expression = all[Math.floor(Math.random() * all.length)];
    showExpression(expression);
    addNotification("Random expression selected.", "success");
  });

  favoriteButton?.addEventListener("click", () => {
    if (favorites.has(currentExpression)) {
      favorites.delete(currentExpression);
      addNotification("Removed from favorites.");
    } else {
      favorites.add(currentExpression);
      addNotification("Added to favorites.", "success");
    }

    window.dispatchEvent(
      new CustomEvent("akrona:favorites-changed", {
        detail: { favorites: [...favorites] }
      })
    );
  });

  autoButton?.addEventListener("click", () => {
    autoMode = !autoMode;

    if (autoMode) {
      autoButton.textContent = "Stop Auto";
      autoTimer = setInterval(() => {
        const all = Object.values(EXPRESSIONS).flat();
        showExpression(all[Math.floor(Math.random() * all.length)]);
      }, 3000);

      addNotification("Automatic expressions started.");
    } else {
      clearInterval(autoTimer);
      autoTimer = null;
      autoButton.textContent = "Auto Expressions";
      addNotification("Automatic expressions stopped.");
    }
  });

  renderExpressions();
  showExpression(currentExpression);

  window.AKRONAExpressions = {
    show: showExpression,
    render: renderExpressions,
    getCurrent: () => currentExpression,
    getFavorites: () => [...favorites],
    categories: EXPRESSIONS
  };
}
