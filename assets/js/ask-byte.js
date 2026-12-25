// Keep the assistant out of the reading path until a visitor asks for it.
(() => {
  const buttons = document.querySelectorAll('[data-ask]');
  if (!buttons.length || !window.HTMLDialogElement) return;
  const chat = document.createElement('dialog');
  chat.className = 'byte-dock assistant-dialog';
  chat.setAttribute('aria-label','Ask Byte about Jancee');
  chat.innerHTML = `      <div class="byte-panel__heading"><strong>BYTE <span>/ portfolio assistant</span></strong><button type="button" data-byte-action="close" aria-label="Close chat">&times;</button></div>
      <div class="byte-chat__messages" role="log" aria-label="Conversation with Byte" aria-live="polite" aria-relevant="additions text">
        <p class="byte-chat__message" data-role="assistant">Hi, I’m Byte. Explore Jancee’s projects, compare tech stacks, or ask about his contribution to a project.</p>
      </div>
      <div class="byte-chat__suggestions" aria-label="Suggested questions">
        <button type="button" data-byte-question="Which projects best demonstrate Jancee’s full-stack development work, and why?">Explore projects</button>
        <button type="button" data-byte-question="Compare PesoLens and DEJAVOTE: users, Jancee’s contribution, technologies and documented outcomes.">Compare projects</button>
        <button type="button" data-byte-question="What AI and IoT work has Jancee done?">AI &amp; IoT work</button>
        <button type="button" data-byte-question="What programming languages and frameworks does Jancee use? Connect the main tools to specific projects.">Skills &amp; stack</button>
        <button type="button" data-byte-question="Summarize Jancee’s software development experience with dates.">Work experience</button>
        <button type="button" data-byte-question="What is Jancee’s education and academic recognition?">Education</button>
        <button type="button" data-byte-question="What leadership and community service has Jancee done?">Leadership</button>
        <button type="button" data-byte-question="What certificates and credentials does Jancee have?">Certificates</button>
        <button type="button" data-byte-question="How can I contact Jancee about a junior role?">Contact Jancee</button>
      </div>
      <form class="byte-chat__form">
        <label class="byte-chat__label" for="byte-question">Ask Byte about Jancee</label>
        <div class="byte-chat__composer"><textarea id="byte-question" name="question" rows="2" maxlength="900" placeholder="Ask about Jancee…" required></textarea><button type="submit" aria-label="Send question to Byte">Send <span aria-hidden="true">↗</span></button></div>
      </form>
      <p class="byte-chat__status" role="status" aria-live="polite"></p>
      <div class="byte-chat__request-actions"><button type="button" class="byte-chat__stop" hidden>Stop response</button><button type="button" class="byte-chat__retry" hidden>Try again ↗</button></div>
      <p class="byte-chat__note">AI answers may contain mistakes. This tab saves your chat history. Groq processes your messages.</p>
      <div class="byte-chat__links"><a href="/about">About ↗</a><a href="/projects">Projects ↗</a><a href="/experience">Experience ↗</a><a href="mailto:abonita.jancee@gmail.com">Contact ↗</a><button type="button" class="byte-chat__clear">Clear chat</button></div>
`;
  document.body.append(chat);
  for (const trigger of buttons) {
    trigger.hidden = false;
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.addEventListener('click', () => chat.showModal());
  }
  chat.querySelector('[data-byte-action="close"]').addEventListener('click', () => chat.close());
  chat.addEventListener('click', e => {
    if (e.target.closest('a')) chat.close();
    if (e.target !== chat) return;
    const rect = chat.getBoundingClientRect();
    if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) chat.close();
  });
})();
