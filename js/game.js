export function initializeGames({ App, addNotification }) {
  const gameArea = document.getElementById("gameArea");
  const gameButtons = document.querySelectorAll("[data-game]");
  const scoreDisplay = document.getElementById("gameScore");

  let score = 0;
  let currentGame = null;
  let reactionStart = 0;
  let reactionTimer = null;

  function updateScore(points) {
    score += points;

    if (scoreDisplay) {
      scoreDisplay.textContent = `Score: ${score}`;
    }
  }

  function createButton(text, callback) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = text;
    button.addEventListener("click", callback);
    return button;
  }

  function prepareGame(title) {
    if (!gameArea) {
      addNotification("Game area was not found in the dashboard.");
      return false;
    }

    clearTimeout(reactionTimer);
    currentGame = title;
    score = 0;

    gameArea.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = title;

    gameArea.appendChild(heading);

    if (scoreDisplay) {
      scoreDisplay.textContent = "Score: 0";
    }

    return true;
  }

  function showMessage(message) {
    const result = document.createElement("p");
    result.textContent = message;
    gameArea?.appendChild(result);
  }

  // 1. Number guessing
  function startNumberGame() {
    if (!prepareGame("Number Guessing")) return;

    const answer = Math.floor(Math.random() * 20) + 1;
    const input = document.createElement("input");

    input.type = "number";
    input.min = "1";
    input.max = "20";
    input.placeholder = "Guess a number from 1 to 20";

    const result = document.createElement("p");

    const check = createButton("Check Guess", () => {
      const guess = Number(input.value);

      if (!Number.isInteger(guess) || guess < 1 || guess > 20) {
        result.textContent = "Enter a number from 1 to 20.";
      } else if (guess === answer) {
        result.textContent = "Correct! You won!";
        updateScore(10);
      } else {
        result.textContent =
          guess < answer ? "Try a higher number!" : "Try a lower number!";
      }
    });

    gameArea.append(input, check, result);
  }

  // 2. Tic-tac-toe
  function startTicTacToe() {
    if (!prepareGame("Tic-Tac-Toe")) return;

    let board = Array(9).fill("");
    let turn = "X";
    let finished = false;

    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(3, 65px)";
    grid.style.gap = "6px";

    const result = document.createElement("p");

    function checkWinner() {
      const lines = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
      ];

      return lines.some(([a, b, c]) =>
        board[a] &&
        board[a] === board[b] &&
        board[a] === board[c]
      );
    }

    function render() {
      grid.replaceChildren();

      board.forEach((value, index) => {
        const cell = createButton(value || " ", () => {
          if (finished || board[index]) return;

          board[index] = turn;

          if (checkWinner()) {
            result.textContent = `${turn} wins!`;
            finished = true;
            if (turn === "X") updateScore(10);
          } else if (board.every(Boolean)) {
            result.textContent = "It's a draw!";
            finished = true;
          } else {
            turn = turn === "X" ? "O" : "X";
            result.textContent = `${turn}'s turn`;
          }

          render();
        });

        cell.style.height = "60px";
        cell.style.fontSize = "24px";
        grid.appendChild(cell);
      });
    }

    result.textContent = "X's turn";
    gameArea.append(grid, result);
    render();
  }

  // 3. Memory game
  function startMemoryGame() {
    if (!prepareGame("Memory Match")) return;

    const symbols = ["⭐", "💙", "🤖", "🎮", "⭐", "💙", "🤖", "🎮"];
    const cards = symbols.sort(() => Math.random() - 0.5);

    let first = null;
    let locked = false;
    let matches = 0;

    const grid = document.createElement("div");
    grid.style.display = "grid";
    grid.style.gridTemplateColumns = "repeat(4, 55px)";
    grid.style.gap = "6px";

    cards.forEach((symbol, index) => {
      const card = createButton("?", () => {
        if (locked || card.dataset.open === "true") return;

        card.textContent = symbol;
        card.dataset.open = "true";

        if (first === null) {
          first = { card, symbol };
          return;
        }

        if (first.symbol === symbol) {
          matches++;
          first = null;
          updateScore(2);

          if (matches === 4) {
            showMessage("You matched every pair!");
          }
        } else {
          locked = true;
          const previous = first.card;
          first = null;

          setTimeout(() => {
            previous.textContent = "?";
            card.textContent = "?";
            previous.dataset.open = "false";
            card.dataset.open = "false";
            locked = false;
          }, 700);
        }
      });

      card.dataset.open = "false";
      card.style.height = "55px";
      card.style.fontSize = "22px";
      grid.appendChild(card);
    });

    gameArea.appendChild(grid);
  }

  // 4. Reaction game
  function startReactionGame() {
    if (!prepareGame("Reaction Challenge")) return;

    const result = document.createElement("p");
    const button = createButton("Wait...", () => {
      if (button.dataset.ready !== "true") {
        result.textContent = "Too early! Start again.";
        clearTimeout(reactionTimer);
        button.disabled = true;
        return;
      }

      const reaction = Date.now() - reactionStart;
      result.textContent = `Your reaction time: ${reaction} ms`;

      if (reaction < 500) updateScore(10);

      button.disabled = true;
    });

    gameArea.append(button, result);

    const delay = 1500 + Math.random() * 3000;

    reactionTimer = setTimeout(() => {
      button.textContent = "CLICK NOW!";
      button.dataset.ready = "true";
      reactionStart = Date.now();
    }, delay);
  }

  // 5. Dino jump game
  function startDinoGame() {
    if (!prepareGame("Dino Jump")) return;

    let points = 0;
    let playing = true;

    const status = document.createElement("p");
    status.textContent = "Press JUMP to collect points.";

    const jump = createButton("JUMP!", () => {
      if (!playing) return;

      points++;
      status.textContent = `Dino score: ${points}`;

      updateScore(1);
    });

    const stop = createButton("Finish Game", () => {
      playing = false;
      jump.disabled = true;
      status.textContent = `Game finished! Final score: ${points}`;
    });

    gameArea.append(status, jump, stop);
  }

  const games = {
    number: startNumberGame,
    tictactoe: startTicTacToe,
    memory: startMemoryGame,
    reaction: startReactionGame,
    dino: startDinoGame
  };

  gameButtons.forEach(button => {
    button.addEventListener("click", () => {
      const game = button.dataset.game;

      if (games[game]) {
        games[game]();
      }
    });
  });

  window.AKRONAGames = {
    start: name => games[name]?.(),
    getScore: () => score,
    available: Object.keys(games)
  };

  App.gamesAvailable = Object.keys(games);
}
