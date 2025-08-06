// Create a self-executing function to avoid global scope pollution
const GeminiAPI = (function() {
    class GeminiAPI {
        constructor() {
            this.API_KEY = 'AIzaSyD3dd0deyXAWXShl0qxSrHT-UKhQLzNaIE';
            this.TEXT_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';
            this.VISION_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-vision:generateContent';
        }

    setApiKey(key) {
        this.API_KEY = key;
    }

    async sendTextRequest(userInput) {
        try {
            const response = await fetch(this.TEXT_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': this.API_KEY
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: userInput }]
                    }]
                })
            });

            if (!response.ok) {
                throw new Error(`API request failed with status ${response.status}`);
            }

            const data = await response.json();
            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error('Text API Error:', error);
            throw new Error('Failed to get response from AI. Please try again.');
        }
    }

    async sendImageRequest(imageBase64, prompt = 'Analyze this medical image') {
        try {
            const response = await fetch(this.VISION_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-goog-api-key': this.API_KEY
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [
                            { text: prompt },
                            {
                                inline_data: {
                                    mime_type: 'image/jpeg',
                                    data: imageBase64
                                }
                            }
                        ]
                    }]
                })
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => null);
                throw new Error(
                    errorData?.error?.message ||
                    `API request failed with status ${response.status}`
                );
            }

            const data = await response.json();
            if (!data.candidates || !data.candidates[0]?.content?.parts?.length) {
                throw new Error('Invalid response format from API');
            }
            return data.candidates[0].content.parts[0].text;
        } catch (error) {
            console.error('Vision API Error:', error);
            throw new Error(
                error.message.includes('API request failed') ?
                `Image analysis failed: ${error.message}` :
                'Failed to analyze the image. Please check the image format and try again.'
            );
        }
    }
}

    return new GeminiAPI();
})();

window.geminiAPI = GeminiAPI;