<!-- src/components/Chatbot.vue -->
<script setup>
import { ref, watch, nextTick } from 'vue';

const isOpen = ref(false);
const userInput = ref('');
const isLoading = ref(false);
const messages = ref([
  { from: 'bot', text: 'Hello! I am the NIFTRON AI assistant. Ask me about today\'s recommendations or financial concepts.' }
]);
const messagesContainer = ref(null); // Ref for the messages div

const handleSendMessage = async () => {
  const userText = userInput.value.trim();
  if (!userText || isLoading.value) return;

  isLoading.value = true;
  messages.value.push({ from: 'user', text: userText });
  userInput.value = '';

  try {
    const response = await fetch('https://niftron-backend.onrender.com/api/v1/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userText })
    });

    if (!response.ok) {
      throw new Error("Sorry, the AI server isn't responding right now.");
    }
    const data = await response.json();
    messages.value.push({ from: 'bot', text: data.reply });

  } catch (error) {
    messages.value.push({ from: 'bot', text: error.message });
  } finally {
    isLoading.value = false;
  }
};

// Auto-scroll to the bottom when a new message is added
watch(messages.value, async () => {
  await nextTick(); // Wait for the DOM to update
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
});
</script>

<template>
  <div class="chatbot-container">
    <!-- Chat Window -->
    <div v-if="isOpen" class="chat-window">
      <div class="chat-header">
        NIFTRON Assistant
        <button @click="isOpen = false" class="close-btn">&times;</button>
      </div>
      <div class="chat-messages" ref="messagesContainer">
        <div v-for="(msg, index) in messages" :key="index" class="message" :class="`message-${msg.from}`">
          <p v-html="msg.text.replace(/\n/g, '<br>')"></p>
        </div>
        <div v-if="isLoading" class="message message-bot">
          <p class="typing-indicator"><span></span><span></span><span></span></p>
        </div>
      </div>
      <div class="chat-input-area">
        <form @submit.prevent="handleSendMessage">
          <input type="text" v-model="userInput" placeholder="Ask a question..." :disabled="isLoading" />
          <button type="submit" :disabled="isLoading">Send</button>
        </form>
      </div>
    </div>

    <!-- Floating Chat Button -->
    <button @click="isOpen = !isOpen" class="chat-button">
      <svg v-if="!isOpen" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
      </svg>
      <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>