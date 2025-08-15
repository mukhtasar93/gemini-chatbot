const form = document.getElementById("chat-form");
const input = document.getElementById("user-input");
const chatBox = document.getElementById("chat-box");
/**
 * Appends a message to the chat box.
 * @param {string} sender - The sender of the message ('user' or 'bot').
 * @param {string} text - The message text.
 * @returns {HTMLElement} The created message element.
 */
function appendMessage(sender, text) {
	const msg = document.createElement("div");
	msg.classList.add("message", sender);
	msg.textContent = text;
	chatBox.appendChild(msg);
	chatBox.scrollTop = chatBox.scrollHeight;
	return msg;
}

form.addEventListener("submit", async function (e) {
	e.preventDefault();

	const userMessage = input.value.trim();
	if (!userMessage) return;

	appendMessage("user", userMessage);
	input.value = "";

	// Add a "thinking" message and keep a reference to it for later update
	const thinkingMessage = appendMessage("bot", "Gemini is thinking...");

	try {
		const response = await fetch("/api/chat", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
			},
			body: JSON.stringify({
				messages: [{ role: "user", content: userMessage }],
			}),
		});

		if (!response.ok) {
			// Try to get a specific error message from the server's JSON response
			const errorData = await response.json().catch(() => null);
			const errorMessage =
				errorData?.error || `Server error: ${response.status}`;
			throw new Error(errorMessage);
		}

		const data = await response.json();
		const botReply = data.result;

		if (botReply) {
			thinkingMessage.textContent = botReply;
		} else {
			thinkingMessage.textContent = "Sorry, no response received.";
		}
	} catch (error) {
		console.error("Failed to fetch chat response:", error);
		thinkingMessage.textContent = "Failed to get response from server.";
	}
});
