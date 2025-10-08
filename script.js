// AIzaSyAdculNFzKNIe6MUY3ptn3I9yQ8TT_hlXs

document.addEventListener('DOMContentLoaded', ()=>{

    const chatForm = document.getElementById('chatForm');
    const userInput = document.getElementById('userInput');
    const chatMessages = document.getElementById('chatMessages');
    const sendButton = document.getElementById('sendButton');
    

    chatForm.addEventListener('submit', async (event)=>{

        // to prevent browser default
        event.preventDefault();

        const prompt = userInput.value.trim();
        if(!prompt)
            return;

        // adding prompt to chat
        addMessage(prompt, true);
        userInput.value = "";
        userInput.style.height = "auto";
        sendButton.disabled=true;

        const typingIndicator = displayTyping();
        const yourAPIKey = process.env.API_KEY;
        
        const requestOptions = {
            method: "POST",
            headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': yourAPIKey
        },
        body: JSON.stringify({
            "contents": [
                {
                    "parts": [
                        {
                            "text": prompt
                        }
                    ]
                }
            ]
        })
    }

    try {
        const AIResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`, requestOptions);
        if(!AIResponse.ok)
            throw new Error('Error requesting for prompt');
        const response = await AIResponse.json();
        // console.log(response);
        const text = response.candidates[0].content.parts[0].text;
        typingIndicator.remove();
        addMessage(text, false);
        
    } catch (error) {
        typingIndicator.remove();
        console.log('Error ', error.message);
        addErrorMessage(error.message);
    }

    });

    function addMessage(text, isUser){
        const message = document.createElement('div');
        const formattedText = isUser ? text : marked.parse(text);
        message.className = `message ${isUser ? "user-message" : ""}`
        message.innerHTML = `
        <div class="avatar ${isUser ? "user-avatar" : ""}">
        ${isUser ? 'U' : 'AI'}</div>
        <div class="message-content" style="${!isUser ? 'padding:40px' : ''}">${formattedText}</div>`
        chatMessages.appendChild(message);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    function displayTyping(){
        const indicator = document.createElement('div');
        indicator.className = "message";
        indicator.innerHTML = `
        <div class='avatar'>AI</div>
        <div class='typing-indicator'>
        <div class='dot'></div>
        <div class='dot'></div>
        <div class='dot'></div>
        </div>
        `;
        chatMessages.appendChild(indicator);
        return indicator;
    }

    function addErrorMessage(error){
        const message = document.createElement('div');
        message.className="message";
        message.innerHTML=`
        <div class='avatar'>AI</div>
        <div class='message-content' style="color:red">
        Error: ${error}
        </div>
        `
    }
})