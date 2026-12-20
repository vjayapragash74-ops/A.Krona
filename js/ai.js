export function initializeAI({ App, addNotification }) {
  const input =
    document.getElementById("aiInput") ||
    document.getElementById("chatInput");

  const sendButton =
    document.getElementById("sendAI") ||
    document.getElementById("sendMessage");

  const chatArea =
    document.getElementById("aiMessages") ||
    document.getElementById("chatMessages");

  const voiceButton = document.getElementById("voiceInput");
  const clearButton = document.getElementById("clearChat");

  const knowledge = [
    {
      words: ["hello", "hi", "hey"],
      answer: "Hello! I am A.KRONA. How can I help you?"
    },
    {
      words: ["your name", "who are you"],
      answer: "I am A.KRONA, your friendly robot assistant."
    },
    {
      words: ["how are you"],
      answer: "I am doing great! Ready to help you."
    },
    {
      words: ["time"],
      answer: () => `The current time is ${new Date().toLocaleTimeString()}.`
    },
    {
      words: ["date", "today"],
      answer: () => `Today's date is ${new Date().toLocaleDateString()}.`
    },
    {
      words: ["thank"],
      answer: "You're welcome!"
    },
    {
      words: ["what can you do", "your features"],
      answer: "I can chat, show expressions, play local music and help with basic questions."
    },
    {
      words: ["bye", "goodbye"],
      answer: "Goodbye! Have a wonderful day."
    },
    {
      words: ["robot"],
      answer: "I am A.KRONA. My website dashboard works locally, even when the robot is disconnected."
    },
    {
      words: ["help"],
      answer: "You can ask me about my name, time, date and basic features."
    }
  ];

  function addMessage(message, sender) {
    if (!chatArea) return;

    const bubble = document.createElement("div");
    bubble.className = `chat-message ${sender}`;
    bubble.textContent = message;
    chatArea.appendChild(bubble);
    chatArea.scrollTop = chatArea.scrollHeight;
  }

  function getAnswer(question) {
    const normalized = question.toLowerCase();

    const match = knowledge.find(item =>
      item.words.some(word => normalized.includes(word))
    );

    if (match) {
      return typeof match.answer === "function"
        ? match.answer()
        : match.answer;
    }

    return "I don't know that answer yet. My basic offline knowledge can be expanded with more questions.";
  }

  function speak(message) {
    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(message);
    utterance.lang = "en-IN";
    utterance.rate = 1;

    window.speechSynthesis.speak(utterance);
  }

  function sendMessage() {
    const question = input?.value.trim();

    if (!question) return;

    addMessage(question, "user");
    input.value = "";

    const answer = getAnswer(question);

    setTimeout(() => {
      addMessage(answer, "assistant");
      App.lastAIAnswer = answer;

      window.dispatchEvent(
        new CustomEvent("akrona:ai-answer", {
          detail: { question, answer }
        })
      );
    }, 300);
  }

  sendButton?.addEventListener("click", sendMessage);

  input?.addEventListener("keydown", event => {
    if (event.key === "Enter") sendMessage();
  });

  clearButton?.addEventListener("click", () => {
    if (chatArea) chatArea.replaceChildren();
    addNotification("Chat cleared.");
  });

  if (voiceButton && "SpeechRecognition" in window ||
      voiceButton && "webkitSpeechRecognition" in window) {
    voiceButton.addEventListener("click", () => {
      const SpeechRecognition =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";

      recognition.onresult = event => {
        if (input) {
          input.value = event.results[0][0].transcript;
          sendMessage();
        }
      };

      recognition.onerror = () => {
        addNotification("Voice recognition was unavailable.");
      };

      recognition.start();
    });
  }

  window.AKRONAAI = {
    send: sendMessage,
    answer: getAnswer,
    speak,
    knowledge
  };
}
