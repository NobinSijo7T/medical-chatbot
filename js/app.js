document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const chatContainer = document.getElementById('chat-container');
    const userInput = document.getElementById('user-input');
    const sendButton = document.getElementById('send-btn');
    const fileUpload = document.getElementById('file-upload');
    const imagePreview = document.getElementById('image-preview');

    // API key is pre-configured in the GeminiAPI class

    // Helper function to create message elements
    function createMessageElement(content, isUser = false) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${isUser ? 'user-message' : 'ai-message'}`;
        messageDiv.textContent = content;
        return messageDiv;
    }

    // Helper function to create loading indicator
    function createLoadingIndicator() {
        const loadingDiv = document.createElement('div');
        loadingDiv.className = 'loading';
        return loadingDiv;
    }

    // Helper function to scroll chat to bottom
    function scrollToBottom() {
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    // Handle text input submission
    async function handleTextSubmission(text) {
        if (!text.trim()) return;

        // Add user message
        chatContainer.appendChild(createMessageElement(text, true));
        scrollToBottom();

        // Clear input
        userInput.value = '';

        // Show loading
        const loadingIndicator = createLoadingIndicator();
        chatContainer.appendChild(loadingIndicator);
        scrollToBottom();

        try {
            // Get AI response
            const response = await geminiAPI.sendTextRequest(text);
            
            // Remove loading indicator and add AI response
            loadingIndicator.remove();
            chatContainer.appendChild(createMessageElement(response));
            scrollToBottom();
        } catch (error) {
            // Remove loading indicator and show error
            loadingIndicator.remove();
            chatContainer.appendChild(createMessageElement(error.message));
            scrollToBottom();
        }
    }

    // Handle image submission
    async function handleImageSubmission(file) {
        // Validate file type and size
        if (!file.type.match('image/jpeg|image/png')) {
            chatContainer.appendChild(createMessageElement('Please upload a JPEG or PNG image only.'));
            scrollToBottom();
            return;
        }

        const MAX_FILE_SIZE = 4 * 1024 * 1024; // 4MB
        if (file.size > MAX_FILE_SIZE) {
            chatContainer.appendChild(createMessageElement('Image size must be less than 4MB.'));
            scrollToBottom();
            return;
        }

        // Show image preview
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                // Display preview
                imagePreview.style.display = 'block';
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Uploaded image">`;

                // Add user's image message
                chatContainer.appendChild(createMessageElement('Image uploaded for analysis', true));
                scrollToBottom();

                // Get base64 string (remove data URL prefix)
                const base64Image = e.target.result.split(',')[1];

                // Show loading
                const loadingIndicator = createLoadingIndicator();
                chatContainer.appendChild(loadingIndicator);
                scrollToBottom();

                try {
                    // Get AI response
                    const response = await geminiAPI.sendImageRequest(
                        base64Image,
                        'Please analyze this medical image and provide detailed observations and potential implications.'
                    );
                    
                    // Remove loading indicator and add AI response
                    loadingIndicator.remove();
                    chatContainer.appendChild(createMessageElement(response));
                    scrollToBottom();
                } catch (error) {
                    // Remove loading indicator and show error
                    loadingIndicator.remove();
                    chatContainer.appendChild(createMessageElement(error.message));
                    scrollToBottom();
                }
            } catch (error) {
                chatContainer.appendChild(createMessageElement('Error processing the image. Please try again.'));
                scrollToBottom();
            } finally {
                // Clear preview
                setTimeout(() => {
                    imagePreview.style.display = 'none';
                    imagePreview.innerHTML = '';
                }, 5000);
            }
        };

        reader.readAsDataURL(file);
    }

    // Event Listeners
    sendButton.addEventListener('click', () => {
        handleTextSubmission(userInput.value);
    });

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleTextSubmission(userInput.value);
        }
    });

    fileUpload.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleImageSubmission(e.target.files[0]);
        }
    });

    // Initial greeting
    chatContainer.appendChild(createMessageElement('Hello! I\'m your AI medical assistant. Please describe your symptoms or upload a relevant image for analysis. Remember, I provide general information only and do not replace professional medical advice.'));
});