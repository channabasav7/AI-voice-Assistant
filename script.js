// CyberCore - NEXUS AI Assistant
class CyberCore {
    constructor() {
        this.messagesContainer = document.getElementById('messagesContainer');
        this.messageInput = document.getElementById('messageInput');
        this.sendBtn = document.getElementById('sendBtn');
        this.fileInput = document.getElementById('fileInput');
        this.fileBtn = document.getElementById('fileBtn');
        this.voiceBtn = document.getElementById('voiceBtn');
        this.voiceAssistant = document.getElementById('voiceAssistant');
        this.fileUploadArea = document.getElementById('fileUploadArea');
        this.isRecording = false;
        this.recognition = null;
        this.selectedFiles = [];
        this.messageId = 0;
        this.webhookUrl = 'http://localhost:3000/webhook';
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupVoiceRecognition();
        this.setupFileUpload();
        this.setupDragAndDrop();
        this.setupImageHandlers();
        this.addWelcomeMessage();
        this.initParticles();
        this.initNavbar();
    }

    setupEventListeners() {
        this.sendBtn.addEventListener('click', () => this.sendMessage());
        this.messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                this.sendMessage();
            }
        });
        this.messageInput.addEventListener('input', () => this.updateSendButtonState());
        this.voiceBtn.addEventListener('click', () => this.toggleVoiceInput());
        this.voiceAssistant.addEventListener('click', () => this.toggleVoiceAssistant());
        this.fileBtn.addEventListener('click', () => this.fileInput.click());
        this.fileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.messageInput.addEventListener('focus', () => {
            this.messageInput.style.borderColor = 'var(--cyber-pink)';
            this.messageInput.style.boxShadow = '0 0 15px rgba(255, 42, 109, 0.2)';
        });
        this.messageInput.addEventListener('blur', () => {
            this.messageInput.style.borderColor = 'rgba(255, 42, 109, 0.2)';
            this.messageInput.style.boxShadow = 'none';
        });

        // Initialize send button state
        this.updateSendButtonState();
    }

    setupVoiceRecognition() {
        if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = false;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';

            this.recognition.onstart = () => {
                this.isRecording = true;
                this.updateVoiceButton(true);
                document.getElementById('voiceStatus').textContent = 'Listening...';
                this.voiceAssistant.classList.add('active');
            };

            this.recognition.onresult = (event) => {
                const transcript = Array.from(event.results)
                    .map(result => result[0])
                    .map(result => result.transcript)
                    .join('');
                
                document.getElementById('voiceTranscript').textContent = transcript;
                
                if (event.results[0].isFinal) {
                    this.sendVoiceMessage(transcript);
                }
            };

            this.recognition.onerror = (event) => {
                console.error('Speech recognition error:', event.error);
                this.showNotification('Voice recognition error: ' + event.error, 'error');
                this.isRecording = false;
                this.updateVoiceButton(false);
                this.voiceAssistant.classList.remove('active');
            };

            this.recognition.onend = () => {
                this.isRecording = false;
                this.updateVoiceButton(false);
                document.getElementById('voiceStatus').textContent = 'Click to activate voice assistant';
                this.voiceAssistant.classList.remove('active');
            };
        } else {
            this.voiceBtn.disabled = true;
            this.voiceBtn.title = 'Speech recognition not supported';
            this.showNotification('Speech recognition not supported in this browser', 'error');
        }
    }

    setupFileUpload() {
        this.fileBtn.addEventListener('click', () => {
            this.fileUploadArea.classList.toggle('active');
        });
    }

    setupDragAndDrop() {
        const dropZone = this.fileUploadArea;
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, (e) => {
                e.preventDefault();
                e.stopPropagation();
            }, false);
        });

        ['dragenter', 'dragover'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => {
                dropZone.classList.add('dragover');
            }, false);
        });

        ['dragleave', 'drop'].forEach(eventName => {
            dropZone.addEventListener(eventName, () => {
                dropZone.classList.remove('dragover');
            }, false);
        });

        dropZone.addEventListener('drop', (e) => {
            const files = e.dataTransfer.files;
            this.handleFiles(files);
        }, false);

        dropZone.addEventListener('click', () => {
            this.fileInput.click();
        });
    }

    toggleVoiceAssistant() {
        if (this.isRecording) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }

    toggleVoiceInput() {
        if (this.isRecording) {
            this.recognition.stop();
        } else {
            this.recognition.start();
        }
    }

    updateVoiceButton(recording) {
        if (recording) {
            this.voiceBtn.classList.add('active');
            this.voiceBtn.querySelector('.button-text').textContent = 'STOP LISTENING';
        } else {
            this.voiceBtn.classList.remove('active');
            this.voiceBtn.querySelector('.button-text').textContent = 'START LISTENING';
        }
    }

    handleFileSelect(e) {
        const files = e.target.files;
        this.handleFiles(files);
    }

    handleFiles(files) {
        if (files.length > 0) {
            this.selectedFiles = Array.from(files);
            this.displaySelectedFiles();
            this.updateSendButtonState();
        }
    }

    displaySelectedFiles() {
        const container = document.getElementById('selectedFiles');
        container.innerHTML = '';
        
        this.selectedFiles.forEach((file, index) => {
            const chip = document.createElement('div');
            chip.className = 'file-chip';
            chip.innerHTML = `
                <i class="fas fa-file"></i>
                <span>${file.name}</span>
                <i class="fas fa-times remove-file" data-index="${index}"></i>
            `;
            
            chip.querySelector('.remove-file').addEventListener('click', (e) => {
                e.stopPropagation();
                this.selectedFiles.splice(index, 1);
                this.displaySelectedFiles();
            });
            
            container.appendChild(chip);
        });
    }

    async sendFiles(files) {
        // Attach current chat text as caption to the upload
        const caption = (this.messageInput?.value || '').trim();

        // Show a user message summarizing the upload
        try {
            const names = Array.from(files).map(f => f.name).join(', ');
            const summary = caption
                ? `Uploading: ${names}\nCaption: ${caption}`
                : `Uploading: ${names}`;
            this.displayMessage('user', summary, 'text');
        } catch (_) {}

        const formData = new FormData();
        Array.from(files).forEach((file, index) => {
            formData.append(`file${index}`, file);
        });
        if (caption) {
            formData.append('caption', caption);
        }
        formData.append('message', caption || 'File upload');
        formData.append('type', 'file');

        this.showTypingIndicator();

        try {
            // Simulate file upload delay
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            this.hideTypingIndicator();
            
            // Create a summary of uploaded files
            const fileNames = Array.from(files).map(f => f.name).join(', ');
            const caption = caption ? `\n\nCaption: ${caption}` : '';
            const response = `I've received your files: ${fileNames}${caption}`;
            
            this.displayMessage('assistant', response, 'text');
            this.showNotification('Files processed successfully', 'success');
        } catch (error) {
            console.error('Error processing files:', error);
            this.hideTypingIndicator();
            this.displayMessage('assistant', 'Sorry, there was an error processing your files.', 'error');
            this.showNotification('Error processing files', 'error');
        }

        this.selectedFiles = [];
        this.displaySelectedFiles();
        this.fileInput.value = '';
    }

    sendVoiceMessage(transcript) {
        if (transcript.trim()) {
            this.displayMessage('user', transcript, 'text');
            this.sendToWebhook(transcript, 'voice');
            document.getElementById('voiceTranscript').textContent = '';
        }
    }

    async sendMessage() {
        const message = this.messageInput.value.trim();
        const hasFiles = this.selectedFiles && this.selectedFiles.length > 0;
        if (!message && !hasFiles) return;

        // Require caption when files are attached
        if (hasFiles && !message) {
            this.showNotification('please add a caption before sending attached files.', 'error');
            this.messageInput.focus();
            return;
        }

        // Show user echo: message + selected files
        if (hasFiles) {
            const names = this.selectedFiles.map(f => f.name).join(', ');
            const summary = message ? `${message}\n\nAttachments: ${names}` : `Attachments: ${names}`;
            this.displayMessage('user', summary, 'text');
        } else if (message) {
            this.displayMessage('user', message, 'text');
        }

        this.messageInput.value = '';
        this.messageInput.style.height = 'auto';

        if (hasFiles) {
            // Convert files to base64 and send as JSON
            this.showTypingIndicator();
            try {
                const filesData = await Promise.all(
                    this.selectedFiles.map(file => this.fileToBase64(file))
                );

                const payload = {
                    message: message || 'file upload',
                    type: 'file',
                    timestamp: new Date().toISOString(),
                    files: filesData
                };

                const response = await fetch(this.webhookUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(payload)
                });

                this.hideTypingIndicator();
                if (response.ok) {
                    const contentType = response.headers.get('content-type');
                    if (contentType && contentType.includes('application/json')) {
                        const data = await response.json();
                        const content = (data && data.message) ? data.message : ('```json\n' + JSON.stringify(data, null, 2) + '\n```');
                        this.displayMessage('assistant', content, 'text');
                    } else {
                        const text = await response.text();
                        const body = (text || '').trim();
                        this.displayMessage('assistant', body ? this.escapeHtml(body) : 'Files received by webhook', 'text');
                    }
                    this.showNotification('Files uploaded successfully', 'success');
                } else {
                    const errorText = await response.text();
                    console.error('Upload error:', response.status, errorText);
                    throw new Error(`Upload failed with status ${response.status}`);
                }
            } catch (error) {
                console.error('Error uploading files:', error);
                this.hideTypingIndicator();
                this.displayMessage('assistant', `⚠️ Could not send files: ${error.message}`, 'error');
                this.showNotification('Upload failed', 'error');
            } finally {
                // Clear queued files after attempt
                this.selectedFiles = [];
                this.displaySelectedFiles();
                this.fileInput.value = '';
                this.updateSendButtonState();
            }
        } else {
            await this.sendToWebhook(message, 'text');
        }
    }

    // Helper to convert file to base64
    async fileToBase64(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const base64 = reader.result.split(',')[1];
                resolve({
                    name: file.name,
                    type: file.type,
                    size: file.size,
                    data: base64
                });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    // Enable send button only when allowed
    updateSendButtonState() {
        const hasFiles = this.selectedFiles && this.selectedFiles.length > 0;
        const hasText = !!this.messageInput?.value.trim();
        // If files are queued, require text
        const canSend = hasFiles ? hasText : (hasText);
        this.sendBtn.disabled = !canSend;
        this.sendBtn.title = !canSend && hasFiles
            ? 'Add a caption to send attached files'
            : '';
    }

async sendToWebhook(message, type = 'text') {
    this.showTypingIndicator();
    
    try {
        const response = await fetch(this.webhookUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                type: type,
                timestamp: new Date().toISOString()
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const contentType = response.headers.get('content-type');
        this.hideTypingIndicator();
        
        // Process the response from n8n
        if (contentType && contentType.includes('application/json')) {
            const data = await response.json();
            
            // Handle different response structures
            if (data.message) {
                this.displayMessage('assistant', data.message, 'text');
            } else if (data.output) {
                this.displayMessage('assistant', data.output, 'text');
            } else if (typeof data === 'string') {
                this.displayMessage('assistant', data, 'text');
            } else {
                // Display the entire JSON response if no known field
                this.displayMessage('assistant', JSON.stringify(data, null, 2), 'text');
            }
        } else {
            // Handle plain text responses
            const text = await response.text();
            this.displayMessage('assistant', text || '✓ Message processed', 'text');
        }
        return true;
        
    } catch (error) {
        console.error('Webhook Error:', error);
        this.hideTypingIndicator();
        
        let errorMessage = 'Failed to send message. Please try again.';
        if (error.message.includes('404')) {
            errorMessage = 'Webhook not found (404). Please check the URL.';
        } else if (error.message.includes('Failed to fetch')) {
            errorMessage = 'Cannot connect to n8n. Is it running on port 5678?';
        }
        
        this.displayMessage('assistant', `❌ ${errorMessage}`, 'error');
        this.showNotification(errorMessage, 'error');
        return false;
    }
}

    displayMessage(sender, content, type = 'text') {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${sender}-message`;

        const avatar = sender === 'user' 
            ? '<i class="fas fa-user"></i>' 
            : '<i class="fas fa-robot"></i>';
        
        const senderName = sender === 'user' ? 'You' : 'NEXUS';
        const time = this.getCurrentTime();

        let messageContent = content;
        if (type === 'text') {
            messageContent = this.formatMessage(content);
        }

        messageDiv.innerHTML = `
            <div class="message-avatar">${avatar}</div>
            <div class="message-content">
                <div class="message-header">
                    <span class="message-sender">${senderName}</span>
                    <span class="message-time">${time}</span>
                </div>
                <div class="message-bubble">${messageContent}</div>
            </div>
        `;

        this.messagesContainer.appendChild(messageDiv);
        this.scrollToBottom();
    }

    formatMessage(text) {
        if (!text) return '';
        // Preserve original case, just apply formatting
        let formatted = String(text);
        formatted = formatted.replace(/\n/g, '<br>');
        formatted = formatted.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        formatted = formatted.replace(/\*(.+?)\*/g, '<em>$1</em>');
        formatted = formatted.replace(/`(.+?)`/g, '<code>$1</code>');
        formatted = formatted.replace(/```([\s\S]*?)```/g, '<pre><code>$1</code></pre>');
        formatted = formatted.replace(/•/g, '&bull;');
        return formatted;
    }

    // convert text to lowercase and escape HTML
    toLowerSafe(text) {
        if (text == null) return '';
        return String(text)
            .toLowerCase()
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Add click handler for image download buttons
    setupImageHandlers() {
        document.addEventListener('click', (e) => {
            if (e.target.closest('.image-download')) {
                const button = e.target.closest('.image-download');
                const imgUrl = button.getAttribute('data-url');
                
                // Create a temporary link to trigger download
                const link = document.createElement('a');
                link.href = imgUrl;
                link.download = `cybercore-image-${new Date().getTime()}.png`;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            }
        });
    }

    // Escape HTML characters
    escapeHtml(text) {
        if (text == null) return '';
        return String(text)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    showTypingIndicator() {
        document.getElementById('typingIndicator').classList.add('active');
        this.scrollToBottom();
    }

    hideTypingIndicator() {
        document.getElementById('typingIndicator').classList.remove('active');
    }

    addWelcomeMessage() {
        const welcomeMessage = `Welcome to **CyberCore v1.0**

I'm NEXUS, your AI assistant. You can:
• Type a message
• Click the microphone for voice commands
• Upload files using the paperclip icon

All commands are processed through the n8n webhook.`;
        this.displayMessage('assistant', welcomeMessage, 'text');
    }

    scrollToBottom() {
        this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
    }

    getCurrentTime() {
        const now = new Date();
        return now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.classList.add('show');
        }, 100);
        
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    initParticles() {
        const canvas = document.getElementById('particleCanvas');
        const ctx = canvas.getContext('2d');
        
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;

        const particles = [];
        const particleCount = 50;

        class Particle {
            constructor() {
                this.x = Math.random() * canvas.width;
                this.y = Math.random() * canvas.height;
                this.size = Math.random() * 2 + 1;
                this.speedX = Math.random() * 2 - 1;
                this.speedY = Math.random() * 2 - 1;
                this.color = Math.random() > 0.5 ? 'rgba(0, 243, 255, 0.5)' : 'rgba(255, 42, 109, 0.5)';
            }

            update() {
                this.x += this.speedX;
                this.y += this.speedY;

                if (this.x > canvas.width) this.x = 0;
                if (this.x < 0) this.x = canvas.width;
                if (this.y > canvas.height) this.y = 0;
                if (this.y < 0) this.y = canvas.height;
            }

            draw() {
                ctx.fillStyle = this.color;
                ctx.beginPath();
                ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
                ctx.fill();
            }
        }

        for (let i = 0; i < particleCount; i++) {
            particles.push(new Particle());
        }

        function animate() {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach(particle => {
                particle.update();
                particle.draw();
            });
            requestAnimationFrame(animate);
        }

        animate();

        window.addEventListener('resize', () => {
            canvas.width = window.innerWidth;
            canvas.height = window.innerHeight;
        });
    }

    initNavbar() {
        const hamburger = document.querySelector('.cyber-hamburger');
        const navLinks = document.querySelector('.cyber-nav-links');
        const navbar = document.querySelector('.cyber-nav');

        if (hamburger && navLinks) {
            hamburger.addEventListener('click', function() {
                this.classList.toggle('active');
                navLinks.classList.toggle('active');

                const spans = this.querySelectorAll('span');
                if (this.classList.contains('active')) {
                    spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
                    spans[1].style.opacity = '0';
                    spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
                } else {
                    spans[0].style.transform = 'rotate(0) translate(0, 0)';
                    spans[1].style.opacity = '1';
                    spans[2].style.transform = 'rotate(0) translate(0, 0)';
                }
            });
        }

        // Scroll behavior
        let lastScroll = 0;
        window.addEventListener('scroll', function() {
            const currentScroll = window.pageYOffset;

            if (currentScroll <= 0) {
                navbar.style.transform = 'translateY(0)';
                return;
            }

            if (currentScroll > lastScroll && currentScroll > 70) {
                navbar.style.transform = 'translateY(-100%)';
            } else if (currentScroll < lastScroll) {
                navbar.style.transform = 'translateY(0)';
                navbar.style.boxShadow = '0 4px 30px rgba(0, 243, 255, 0.1)';
            }

            lastScroll = currentScroll;
        });
    }
}

// Notification styles
const style = document.createElement('style');
style.textContent = `
    .notification {
        position: fixed;
        top: 100px;
        right: 20px;
        background: rgba(22, 22, 39, 0.95);
        border: 1px solid var(--cyber-blue);
        border-radius: 8px;
        padding: 1rem 1.5rem;
        display: flex;
        align-items: center;
        gap: 1rem;
        color: var(--text-primary);
        font-size: 0.9rem;
        box-shadow: 0 0 30px rgba(0, 243, 255, 0.2);
        z-index: 10000;
        transform: translateX(400px);
        opacity: 0;
        transition: all 0.3s ease;
    }

    .notification.show {
        transform: translateX(0);
        opacity: 1;
    }

    .notification.success {
        border-color: var(--success-neon);
        box-shadow: 0 0 30px rgba(60, 255, 165, 0.2);
    }

    .notification.error {
        border-color: var(--danger-neon);
        box-shadow: 0 0 30px rgba(255, 60, 95, 0.2);
    }

    .notification i {
        font-size: 1.2rem;
    }

    .notification.success i {
        color: var(--success-neon);
    }

    .notification.error i {
        color: var(--danger-neon);
    }

    .notification.info i {
        color: var(--cyber-blue);
    }

    .ripple {
        position: absolute;
        width: 100px;
        height: 100px;
        background: rgba(0, 243, 255, 0.2);
        border-radius: 50%;
        transform: translate(-50%, -50%) scale(0);
        animation: ripple 0.6s ease-out;
        pointer-events: none;
    }

    @keyframes ripple {
        to {
            transform: translate(-50%, -50%) scale(4);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.cyberCore = new CyberCore();
});

