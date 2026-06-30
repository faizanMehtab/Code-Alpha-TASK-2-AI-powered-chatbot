import { GEMINI_API_KEY } from "./config.js";

const chatBox = document.getElementById("chatBody");
const input = document.getElementById("chatInput");
const btn = document.getElementById("sendChat");

const chatbotBtn = document.getElementById("chatbotBtn");
const chatbotBox = document.getElementById("chatbotBox");
const closeChat = document.getElementById("closeChat");

chatbotBtn.addEventListener("click", () => {
    chatbotBox.style.display = "flex";
});

closeChat.addEventListener("click", () => {
    chatbotBox.style.display = "none";
});

/* =========================
   PREDEFINED RESPONSES (Retrieval-based)
========================= */
const knowledgeBase = {
  "hello": "Hi! How can I help you today?",
  "hi": "Hello! Ask me anything 😊",
  "what is your name": "I am an AI chatbot powered by Gemini.",
  "bye": "Goodbye! Have a nice day 👋"
};

/* =========================
   UI MESSAGE
========================= */
function addMessage(text, type) {
  const div = document.createElement("div");

  div.classList.add("msg");

  if(type === "user"){
    div.classList.add("user-msg");
  } else {
    div.classList.add("bot-msg");
  }

  div.innerText = text;

  chatBox.appendChild(div);
  chatBox.scrollTop = chatBox.scrollHeight;
}
/* =========================
   GEMINI API CALL
========================= */
async function askGemini(prompt){

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`;

    const res = await fetch(url, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            contents: [
                {
                    parts: [{ text: prompt }]
                }
            ]
        })
    });

    const data = await res.json();

    console.log("Gemini response:", data);

    if (!res.ok) {
        return "Error: " + (data.error?.message || "Request failed");
    }

    return data?.candidates?.[0]?.content?.parts?.[0]?.text
        || "No response from AI.";
}
/* =========================
   SEND MESSAGE
========================= */
async function sendMessage() {
 const text = input.value.trim();

  if (!text) return;

  addMessage(text, "user");
  input.value = "";

  /* 1. Check predefined answers first */
  if (knowledgeBase[text]) {
    addMessage(knowledgeBase[text], "bot");
    return;
  }

  /* 2. Call Gemini AI */
  addMessage("Typing...", "bot");

  const response = await askGemini(text);

  // remove "Typing..."
 const messages = chatBox.querySelectorAll(".msg");
messages[messages.length - 1].remove();

  addMessage(response, "bot");
}

/* =========================
   EVENTS
========================= */
btn.addEventListener("click", sendMessage);

input.addEventListener("keypress", (e) => {
  if (e.key === "Enter") sendMessage();
});