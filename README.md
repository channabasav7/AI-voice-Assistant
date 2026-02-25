# CyberCore - NEXUS AI Assistant

A cyberpunk-themed AI chat interface with voice assistant capabilities, file upload support, and n8n webhook integration.

![CyberCore Interface](https://img.shields.io/badge/Status-Active-00f3ff?style=for-the-badge)
![Node.js](https://img.shields.io/badge/Node.js-Required-success?style=for-the-badge)
![n8n](https://img.shields.io/badge/n8n-Integration-ff2a6d?style=for-the-badge)

## ✨ Features

- 🎨 **Cyberpunk UI** - Futuristic interface with neon effects and particle animations
- 💬 **Chat Interface** - Real-time messaging with AI assistant
- 🎤 **Voice Assistant** - Speech recognition for hands-free interaction
- 📎 **File Upload** - Support for multiple file attachments with drag-and-drop
- 🔗 **n8n Integration** - Direct webhook connection to n8n workflows
- 🌐 **CORS Proxy** - Built-in proxy server to bypass CORS restrictions

## 📋 Prerequisites

- **Node.js** (v14 or higher) - [Download here](https://nodejs.org/)
- **n8n** (optional) - [Install n8n](https://docs.n8n.io/getting-started/installation/)
- **Modern Web Browser** - Chrome, Edge, or Firefox (for voice recognition)

## 🚀 Quick Start

### 1. Start the Proxy Server

The proxy server handles CORS and forwards requests to your n8n webhook.

**Windows (PowerShell):**
```powershell
node proxy-server.js
```

**Windows (Command Prompt):**
```cmd
node proxy-server.js
```

**Linux/Mac:**
```bash
node proxy-server.js
```

You should see:
```
🚀 Proxy server running on http://localhost:3000
📡 Forwarding requests to: http://localhost:5678/webhook-test/bfc2e67d-d8d2-43ea-93fc-fd3c60f9e1bb

✅ CORS enabled - ready to receive requests
```

### 2. Open the Web Interface

Simply open `index.html` in your browser:

**Windows:**
```powershell
Start-Process index.html
```

**Or double-click** `index.html` in File Explorer

**Linux/Mac:**
```bash
open index.html  # Mac
xdg-open index.html  # Linux
```

### 3. Configure n8n Webhook (Optional)

If you're using n8n:

1. Open n8n (usually at `http://localhost:5678`)
2. Create a new workflow with a **Webhook** node
3. Set the webhook path to match the one in `proxy-server.js` (line 4)
4. Configure your AI processing nodes
5. Activate the workflow

## ⚙️ Configuration

### Update Webhook URL

Edit `proxy-server.js` line 4 to change the n8n webhook URL:

```javascript
const N8N_WEBHOOK = 'http://localhost:5678/webhook-test/YOUR-WEBHOOK-ID';
```

### Change Proxy Port

Edit `proxy-server.js` line 3:

```javascript
const PORT = 3000;  // Change to your preferred port
```

Then update `script.js` line 16:

```javascript
this.webhookUrl = 'http://localhost:3000/webhook';  // Match the proxy port
```

## 📡 API Reference

### Message Format (Text)

```json
{
  "message": "Your message here",
  "type": "text",
  "timestamp": "2025-11-19T08:00:00.000Z"
}
```

### Message Format (File Upload)

```json
{
  "message": "File caption",
  "type": "file",
  "timestamp": "2025-11-19T08:00:00.000Z",
  "files": [
    {
      "name": "image.png",
      "type": "image/png",
      "size": 12345,
      "data": "base64encodedstring..."
    }
  ]
}
```

### Expected Response

```json
{
  "message": "AI response text"
}
```

## 🎯 Usage

### Text Chat
1. Type your message in the input field
2. Press **Enter** or click the send button
3. View AI response in the chat window

### Voice Assistant
1. Click the **microphone icon** or voice visualizer
2. Speak clearly in English
3. Voice command is automatically sent when you finish speaking

### File Upload
1. Click the **paperclip icon** to open file upload area
2. **Drag and drop** files or click to browse
3. Add a caption (required)
4. Click send to upload

## 🛠️ Troubleshooting

### Proxy Server Issues

**Error: `Cannot find module 'http'`**
- Install Node.js properly
- Restart your terminal

**Error: `EADDRINUSE` (Port already in use)**
```powershell
# Find and stop the process using port 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Connection Issues

**Error: "Cannot connect to n8n. Is it running on port 5678?"**
- Ensure n8n is running: `n8n start`
- Check if webhook URL is correct
- Verify webhook is activated in n8n

**Error: "422 Unprocessable Entity"**
- n8n webhook might not accept the request format
- Check n8n workflow configuration
- Ensure webhook node is properly set up

### Voice Recognition Issues

**Error: "Speech recognition not supported"**
- Use Chrome, Edge, or Safari
- Ensure microphone permissions are granted
- Check browser console for detailed errors

### File Upload Issues

**Error: "Upload failed with status 422"**
- Files are now sent as base64 JSON
- Check n8n workflow accepts JSON payloads
- Verify file size isn't too large (check n8n limits)

## 📁 Project Structure

```
n8n/
├── index.html           # Main web interface
├── script.js            # Client-side JavaScript
├── styles.css           # Cyberpunk styling
├── proxy-server.js      # CORS proxy server
└── README.md            # This file
```

## 🔧 Advanced Configuration

### Running Proxy Server as Background Service

**Windows (Task Scheduler):**
1. Open Task Scheduler
2. Create Basic Task
3. Set trigger (e.g., "At log on")
4. Action: Start a program
   - Program: `node`
   - Arguments: `"C:\Users\chann\Desktop\n8n\proxy-server.js"`

**Linux/Mac (systemd/launchd):**
Create a service file to run the proxy automatically

### Custom Styling

Edit `styles.css` to customize colors:
- `--cyber-blue`: Primary accent color
- `--cyber-pink`: Secondary accent color
- `--bg-dark`: Background color

### Adding Custom Commands

Edit `script.js` to add custom voice commands or message preprocessing.

## 🤝 n8n Workflow Example

Basic workflow structure:

1. **Webhook Node** - Receives requests from proxy
2. **Code Node** - Process message/files
3. **AI Node** (OpenAI/Claude/etc.) - Generate response
4. **Respond to Webhook** - Send response back

## 📝 Notes

- Files are converted to base64 before sending
- Voice recognition requires HTTPS in production
- Maximum file size depends on n8n configuration
- All requests go through the proxy to avoid CORS

## 🐛 Debug Mode

To enable detailed logging:

**Proxy Server:**
The server automatically logs all requests and responses

**Browser Console:**
Open DevTools (F12) to see client-side logs

## 📄 License

This project is provided as-is for educational and development purposes.

## 🔗 Related Links

- [n8n Documentation](https://docs.n8n.io/)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [Node.js HTTP Module](https://nodejs.org/api/http.html)

---

**Built with** ⚡ Node.js | 🎨 Cyberpunk Design | 🤖 AI Integration
