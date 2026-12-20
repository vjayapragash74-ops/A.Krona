export function initializeAI({ App, addNotification }) {
  const messages = document.getElementById("chatMessages");
  const input = document.getElementById("aiInput");
  const sendButton = document.getElementById("sendAIButton");
  const voiceButton = document.getElementById("voiceInputBtn");
  const readButton = document.getElementById("readAnswerBtn");
  const clearButton = document.getElementById("clearChatBtn");
  const status = document.getElementById("aiStatus");

  let conversation = [];
  let lastAnswer = "";
  let recognition = null;

  function updateStatus(message) {
    if (status) status.textContent = message;
  }

  function addMessage(sender, message) {
    if (!messages) return;

    const bubble = document.createElement("div");
    bubble.className = `chat-message ${sender}`;

    const senderLabel = document.createElement("strong");
    senderLabel.textContent = sender === "user" ? "You" : "A.KRONA";

    const content = document.createElement("p");
    content.textContent = message;

    bubble.append(senderLabel, content);
    messages.appendChild(bubble);
    messages.scrollTop = messages.scrollHeight;
  }

  function offlineAnswer(question) {
    const q = question.toLowerCase().trim();

    const answers = [
      {
        keys: ["hello", "hi", "hey"],
        answer: "Hello! I am A.KRONA. How can I help you?"
      },
      {
        keys: ["your name", "who are you"],
        answer: "My name is A.KRONA. I am your friendly robot assistant."
      },
      {
        keys: ["how are you"],
        answer: "I am doing great! Thank you for asking."
      },
      {
        keys: ["time"],
        answer: `The current time is ${new Date().toLocaleTimeString()}.`
      },
      {
        keys: ["date", "today"],
        answer: `Today's date is ${new Date().toLocaleDateString()}.`
      },
      {
        keys: ["thank"],
        answer: "You are welcome!"
      },
      {
        keys: ["bye", "goodbye"],
        answer: "Goodbye! See you again."
      },
      {
        keys: ["robot"],
        answer: "I am A.KRONA, a small interactive robot assistant."
      },
      {
        keys: ["help"],
        answer: "You can ask me simple questions, check the time, or explore my features."
      },
      {
        keys: ["what can you do", "features"],
        answer: "I can chat, display messages, change expressions, play music and help with robot controls."
      }
    ];

    const match = answers.find(item =>
      item.keys.some(key => q.includes(key))
    );

    return match
      ? match.answer
      : "I am currently in offline mode. I can answer my stored basic questions, but I need a secure online AI service for more advanced questions.";
  }

  async function getAnswer(question) {
    // This is a safe offline fallback.
    // Online AI will be connected through a secure backend later.
    return offlineAnswer(question);
  }

  async function sendMessage() {
    const question = input?.value.trim();

    if (!question) {
      addNotification("Please type a question first.", "warning");
      return;
    }

    if (question.length > 1000) {
      addNotification("Please keep your question under 1000 characters.", "warning");
      return;
    }

    input.value = "";
    addMessage("user", question);

    conversation.push({
      role: "user",
      content: question
    });

    updateStatus("A.KRONA is thinking...");

    try {
      const answer = await getAnswer(question);

      lastAnswer = answer;

      conversation.push({
        role: "assistant",
        content: answer
      });

      addMessage("assistant", answer);

      window.dispatchEvent(
        new CustomEvent("akrona:ai-answer", {
          detail: { question, answer }
        })
      );

      updateStatus("Offline assistant ready.");
    } catch {
      updateStatus("AI unavailable.");
      addNotification("Unable to generate a response.", "warning");
    }
  }

  function speakAnswer() {
    if (!lastAnswer) {
      addNotification("There is no answer to read yet.", "warning");
      return;
    }

    if (!("speechSynthesis" in window)) {
      addNotification("Speech output is not supported in this browser.", "warning");
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(lastAnswer);
    speech.lang = "en-IN";
    speech.rate = 1;
    speech.pitch = 1;

    window.speechSynthesis.speak(speech);
  }

  function setupVoiceRecognition() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      addNotification(
        "Voice recognition is not supported in this browser.",
        "warning"
      );
      return;
    }

    recognition = new SpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      updateStatus("Listening...");
      if (voiceButton) voiceButton.classList.add("active");
    };

    recognition.onresult = event => {
      const spokenText = event.results[0][0].transcript;

      if (input) {
        input.value = spokenText;
        sendMessage();
      }
    };

    recognition.onerror = () => {
      updateStatus("Voice recognition unavailable.");
      addNotification("Could not recognize your voice.", "warning");
    };

    recognition.onend = () => {
      if (voiceButton) voiceButton.classList.remove("active");
      updateStatus("Assistant ready.");
    };
  }

  function startVoiceInput() {
    if (!recognition) {
      setupVoiceRecognition();
    }

    if (recognition) {
      try {
        recognition.start();
      } catch {
        addNotification("Voice recognition is already running.", "info");
      }
    }
  }

  function clearConversation() {
    conversation = [];
    lastAnswer = "";

    if (messages) messages.replaceChildren();

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    updateStatus("Conversation cleared.");
    addNotification("Chat history cleared.", "success");
  }

  if (sendButton) {
    sendButton.addEventListener("click", sendMessage);
  }

  if (input) {
    input.addEventListener("keydown", event => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
      }
    });
  }

  if (voiceButton) {
    voiceButton.addEventListener("click", startVoiceInput);
  }

  if (readButton) {
    readButton.addEventListener("click", speakAnswer);
  }

  if (clearButton) {
    clearButton.addEventListener("click", clearConversation);
  }

  updateStatus("Offline assistant ready.");

  window.AKRONAAI = {
    sendMessage,
    speakAnswer,
    clearConversation,
    getConversation: () => [...conversation],
    getLastAnswer: () => lastAnswer
  };
}
