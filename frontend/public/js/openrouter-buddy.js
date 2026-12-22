(() => {
  const panel = document.getElementById("buddy-panel");
  const launcher = document.getElementById("buddy-launcher");
  const closeButton = document.getElementById("buddy-close");
  const form = document.getElementById("buddy-form");
  const input = document.getElementById("buddy-input");
  const sendButton = document.getElementById("buddy-send");
  const messageList = document.getElementById("buddy-messages");
  const suggestions = document.getElementById("buddy-suggestions");

  if (!panel || !launcher || !form || !input || !messageList) return;

  const conversation = [];
  let pending = false;

  function setOpen(isOpen) {
    panel.hidden = !isOpen;
    launcher.setAttribute("aria-expanded", String(isOpen));
    launcher.querySelector("span:last-child").textContent = isOpen ? "Close Buddy" : "Ask Buddy";
    if (isOpen) input.focus();
    else launcher.focus();
  }

  function addMessage(text, role) {
    const message = document.createElement("div");
    message.className = `buddy-message buddy-message-${role}`;
    message.textContent = text;
    messageList.append(message);
    messageList.scrollTop = messageList.scrollHeight;
    return message;
  }

  function setPending(isPending) {
    pending = isPending;
    // Only the send button is disabled while waiting. The textarea stays
    // enabled so the user can keep typing the next message; Enter pressed
    // during the wait is ignored (see sendMessage) and the draft is kept.
    if (sendButton) sendButton.disabled = isPending;
    input.placeholder = isPending ? "Buddy is typing…" : "Ask about stays...";
    if (isPending) {
      const typing = document.createElement("div");
      typing.className = "buddy-message buddy-message-assistant buddy-message-typing";
      typing.setAttribute("aria-label", "Buddy is typing");
      typing.innerHTML = "<span></span><span></span><span></span>";
      typing.id = "buddy-typing";
      messageList.append(typing);
      messageList.scrollTop = messageList.scrollHeight;
    } else {
      document.getElementById("buddy-typing")?.remove();
    }
  }

  async function sendMessage(text) {
    const content = text.trim();
    if (!content || pending) return;

    suggestions?.remove();
    addMessage(content, "user");
    conversation.push({ role: "user", content });
    input.value = "";

    try {
      setPending(true);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35_000);
      const response = await fetch("/api/buddy/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation.slice(-12) }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      const result = await response.json().catch(() => null);
      if (!response.ok) throw new Error(result?.error || "The buddy could not reply right now.");
      if (typeof result?.reply !== "string") throw new Error("The buddy could not reply right now. Please try again.");

      conversation.push({ role: "assistant", content: result.reply });
      // Cap client-side history (the server only ever reads the last 12).
      if (conversation.length > 24)
        conversation.splice(0, conversation.length - 24);
      addMessage(result.reply, "assistant");
    } catch (error) {
      // Pop only the user message this call added, so the next send still
      // ends with a user turn (the server rejects conversations that don't).
      if (conversation[conversation.length - 1]?.content === content) conversation.pop();
      addMessage(
        error.name === "AbortError"
          ? "The buddy took too long to reply. Please try again."
          : error.message || "The buddy could not connect. Please try again.",
        "assistant"
      );
    } finally {
      // Always release the input, even if a step above threw.
      try { setPending(false); } catch {}
      if (!panel.hidden) input.focus();
    }
  }

  launcher.addEventListener("click", () => setOpen(panel.hidden));
  closeButton?.addEventListener("click", () => setOpen(false));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      if (!pending) form.requestSubmit();
    }
  });
  suggestions?.addEventListener("click", (event) => {
    const suggestion = event.target.closest(".buddy-suggestion");
    if (suggestion) sendMessage(suggestion.textContent);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setOpen(false);
    // Keep Tab focus inside the open panel.
    if (event.key === "Tab" && !panel.hidden) {
      const focusable = [...panel.querySelectorAll("button, textarea, input, [href]")].filter(
        (el) => !el.disabled
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
