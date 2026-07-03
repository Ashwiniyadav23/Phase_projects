document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('gemini-form');
    const questionInput = document.getElementById('question-input');
    const loadingSpinner = document.getElementById('loading-spinner');
    const errorMessage = document.getElementById('error-message');
    const chatHistory = document.getElementById('chat-history'); 
    addMessageToHistory('ai', 'Hello! I am a large language model, trained by Google. What would you like to know?');
    addMessageToHistory('ai', 'Hello! I am a large language model, trained by Google. What would you like to know?');

    function addMessageToHistory(sender, message, type = 'text') {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('chat-message', sender); 
        if (type === 'text') {
            const p = document.createElement('p');
            p.textContent = message;
            messageDiv.appendChild(p);
        } else if (type === 'error') {
            messageDiv.classList.add('error');
            const p = document.createElement('p');
            p.innerHTML = `<strong>Error:</strong> ${message}`;
            messageDiv.appendChild(p);
        }
        
        chatHistory.appendChild(messageDiv);
        chatHistory.scrollTop = chatHistory.scrollHeight; 
    }

    form.addEventListener('submit', async (event) => {
        event.preventDefault(); // Prevent default form submission

        const question = questionInput.value.trim();
        if (!question) {
            errorMessage.textContent = 'Please enter a question!';
            errorMessage.classList.remove('hidden');
            return;
        }

        // Add user's question to history
        addMessageToHistory('user', question);

        errorMessage.classList.add('hidden'); 
        loadingSpinner.classList.remove('hidden'); // Show loading spinner
        questionInput.disabled = true; // Disable input while loading
        form.querySelector('button[type="submit"]').disabled = true; // Disable submit button

        try {
            // CORRECTED: Changed the fetch URL to point to your Node.js backend
            const response = await fetch('http://localhost:3000/ask-gemini', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ question: question }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ error: 'Unknown server error.' }));
                throw new Error(`HTTP error! Status: ${response.status}. Details: ${errorData.error || errorData.details || 'No specific error message from server.'}`);
            }

            const data = await response.json();
            
            if (data.answer) {
                addMessageToHistory('ai', data.answer); // Add AI's answer to history
            } else if (data.error) {
                errorMessage.textContent = `Server Error: ${data.error}`;
                errorMessage.classList.remove('hidden');
                addMessageToHistory('ai', `Error: ${data.error}`, 'error'); // Add error to chat history
            } else {
                errorMessage.textContent = 'Received an unexpected successful response from the server.';
                errorMessage.classList.remove('hidden');
            }

        } catch (error) {
            console.error('Fetch error:', error);
            const userFacingError = error.message.includes('HTTP error!') 
                                    ? error.message 
                                    : `Failed to connect to the server. Please check your connection and try again. (${error.message})`;
            
            errorMessage.textContent = userFacingError;
            errorMessage.classList.remove('hidden');
            addMessageToHistory('ai', userFacingError, 'error'); // Add error to chat history
        } finally {
            loadingSpinner.classList.add('hidden'); // Hide loading regardless of success/failure
            questionInput.disabled = false; // Re-enable input
            form.querySelector('button[type="submit"]').disabled = false; // Re-enable button
            questionInput.value = ''; // Clear the input field
            questionInput.focus(); // Put focus back on the input
        }
    });
});