export function initializeGames({ App, addNotification }) {
  const gameArea = document.getElementById("gameArea");

  const gameButtons = {
    dino: document.getElementById("dinoGameBtn"),
    memory: document.getElementById("memoryGameBtn"),
    tic: document.getElementById("ticTacToeBtn"),
    reaction: document.getElementById("reactionGameBtn"),
    number: document.getElementById("numberGameBtn")
  };

  if (!gameArea) return;

  let score = 0;
  let timer = null;
  let secretNumber = 0;
  let reactionStart = 0;
  let reactionReady = false;
  let board = Array(9).fill("");
  let currentPlayer = "X";

  function stopGame() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function showGame(title, content) {
    stopGame();
    gameArea.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = title;

    const container = document.createElement("div");
    container.className = "game-content";
    container.appendChild(content);

    gameArea.append(heading, container);
  }

  function makeButton(label, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", callback);
    return button;
  }

  function showText(parent, value) {
    const paragraph = document.createElement("p");
    paragraph.textContent = value;
    parent.appendChild(paragraph);
    return paragraph;
  }

  // DINO-STYLE RUNNER
  function startDinoGame() {
    const content = document.createElement("div");
    const scoreLabel = showText(content, "Score: 0");
    const instruction = showText(content, "Tap Jump to collect points!");

    const jumpButton = makeButton("Jump!", () => {
      score += 1;
      scoreLabel.textContent = `Score: ${score}`;
      instruction.textContent = "Nice jump!";
    });

    score = 0;

    content.appendChild(jumpButton);
    content.appendChild(
      makeButton("Restart", startDinoGame)
    );

    showGame("A.KRONA Runner", content);
  }

  // MEMORY GAME
  function startMemoryGame() {
    const content = document.createElement("div");
    const symbols = ["🤖", "⭐", "💙", "🎮"];
    const cards = [...symbols, ...symbols]
      .sort(() => Math.random() - 0.5);

    let first = null;
    let matched = 0;

    const grid = document.createElement("div");
    grid.className = "memory-grid";

    cards.forEach(symbol => {
      const card = makeButton("?", () => {
        if (card.dataset.matched === "true" ||
            card.textContent !== "?") return;

        card.textContent = symbol;

        if (!first) {
          first = card;
          return;
        }

        if (first.textContent === card.textContent) {
          first.dataset.matched = "true";
          card.dataset.matched = "true";
          matched += 2;
          first = null;

          if (matched === cards.length) {
            showText(content, "Excellent! You matched all pairs!");
          }
        } else {
          const previous = first;
          first = null;

          setTimeout(() => {
            if (previous.dataset.matched !== "true") {
              previous.textContent = "?";
              card.textContent = "?";
            }
          }, 700);
        }
      });

      grid.appendChild(card);
    });

    content.appendChild(grid);
    content.appendChild(makeButton("Restart", startMemoryGame));

    showGame("Memory Match", content);
  }

  // TIC TAC TOE
  function startTicTacToe() {
    board = Array(9).fill("");
    currentPlayer = "X";

    const content = document.createElement("div");
    const status = showText(content, "Player X's turn");

    const grid = document.createElement("div");
    grid.className = "tic-grid";

    function checkWinner() {
      const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
      ];

      return lines.some(([a, b, c]) =>
        board[a] &&
        board[a] === board[b] &&
        board[b] === board[c]
      );
    }

    function render() {
      grid.replaceChildren();

      board.forEach((value, index) => {
        grid.appendChild(
          makeButton(value || " ", () => {
            if (board[index] || status.dataset.finished) return;

            board[index] = currentPlayer;

            if (checkWinner()) {
              status.textContent = `Player ${currentPlayer} wins!`;
              status.dataset.finished = "true";
            } else if (board.every(Boolean)) {
              status.textContent = "It's a draw!";
              status.dataset.finished = "true";
            } else {
              currentPlayer = currentPlayer === "X" ? "O" : "X";
              status.textContent = `Player ${currentPlayer}'s turn`;
            }

            render();
          })
        );
      });
    }

    content.appendChild(grid);
    content.appendChild(makeButton("Restart", startTicTacToe));

    showGame("Tic-Tac-Toe", content);
    render();
  }

  // REACTION GAME
  function startReactionGame() {
    const content = document.createElement("div");
    const status = showText(content, "Press Start and wait for GO!");

    const startButton = makeButton("Start", () => {
      reactionReady = false;
      startButton.disabled = true;
      status.textContent = "Wait for GO...";

      const delay = 1500 + Math.random() * 3000;

      timer = setTimeout(() => {
        reactionReady = true;
        reactionStart = performance.now();
        status.textContent = "GO! Tap the button!";
        startButton.disabled = false;
      }, delay);
    });

    startButton.addEventListener("click", () => {
      if (!reactionReady) return;

      const reactionTime = Math.round(
        performance.now() - reactionStart
      );

      reactionReady = false;
      status.textContent = `Your reaction time: ${reactionTime} ms`;
    });

    content.appendChild(startButton);
    showGame("Reaction Challenge", content);
  }

  // NUMBER GUESSING
  function startNumberGame() {
    secretNumber = Math.floor(Math.random() * 20) + 1;

    const content = document.createElement("div");
    const input = document.createElement("input");
    input.type = "number";
    input.min = "1";
    input.max = "20";
    input.placeholder = "Enter 1–20";

    const status = showText(content, "Guess the secret number!");

    const checkButton = makeButton("Check", () => {
      const guess = Number(input.value);

      if (!Number.isInteger(guess) || guess < 1 || guess > 20) {
        status.textContent = "Enter a number from 1 to 20.";
      } else if (guess === secretNumber) {
        status.textContent = "Correct! You won!";
      } else if (guess < secretNumber) {
        status.textContent = "Try a higher number.";
      } else {
        status.textContent = "Try a lower number.";
      }
    });

    content.append(input, checkButton);
    content.appendChild(makeButton("New Number", startNumberGame));

    showGame("Number Guessing", content);
  }

  gameButtons.dino?.addEventListener("click", startDinoGame);
  gameButtons.memory?.addEventListener("click", startMemoryGame);
  gameButtons.tic?.addEventListener("click", startTicTacToe);
  gameButtons.reaction?.addEventListener("click", startReactionGame);
  gameButtons.number?.addEventListener("click", startNumberGame);

  window.AKRONAGames = {
    startDinoGame,
    startMemoryGame,
    startTicTacToe,
    startReactionGame,
    startNumberGame,
    stopGame
  };

  console.log("A.KRONA games initialized.");
}
