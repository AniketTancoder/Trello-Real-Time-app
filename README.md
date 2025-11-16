# 🎯 Trello Real-Time Clone with WebSocket Sync

A modern, glass-morphism Trello-like application featuring real-time synchronization, WebSocket connectivity, and seamless Trello API integration.

## ✨ Features

- 🔄 **Real-time synchronization** using WebSockets and webhooks
- 📋 **Full Trello API integration** (boards, lists, cards)
- 🎨 **Glass morphism UI** with gradient accents and smooth animations
- 📱 **Responsive design** with mobile-friendly interface
- ⚡ **Instant updates** across all connected clients
- 🎭 **Advanced animations** with 3D effects and transitions
- 🔐 **Secure authentication** with Trello OAuth

## 📋 Prerequisites

- **Node.js** (v16 or higher)
- **Trello Account** with API access
- **Tunneling Service** (ngrok/LocalTunnel) for webhook testing
- **Modern Browser** with WebSocket support

---

## 🚀 Quick Start Guide

### Step 1: Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd trello-real-time-app

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Return to root
cd ..
```

### Step 2: Get Trello API Credentials

#### 🔑 **Obtain API Key**
1. Visit [Trello Developer API Keys](https://trello.com/app-key)
2. Sign in with your Trello account
3. Copy your **API Key** (save this for later)

#### 🎫 **Generate API Token**
1. In your browser, visit this URL (replace `YOUR_API_KEY` with the key from step 1):
   ```
   https://trello.com/1/authorize?expiration=never&name=TrelloRealTimeApp&scope=read,write&response_type=token&key=YOUR_API_KEY
   ```
2. Click **"Allow"** to grant permissions
3. Copy the generated **API Token** (save this for later)

#### 📝 **Create Test Board**
1. Go to [Trello](https://trello.com) and create a new board
2. Add some lists and cards for testing
3. Copy the **Board ID** from the URL (the long string after `/b/`)

### Step 3: Configure Environment

```bash
# Copy environment template
cd backend
cp .env.example .env
```

Edit the `.env` file with your credentials:

```env
# Trello API Credentials
TRELLO_API_KEY=your_api_key_here
TRELLO_API_TOKEN=your_api_token_here

# Server Configuration
PORT=5000

# Webhook URL (will be set by tunnel script)
WEBHOOK_BASE_URL=http://localhost:5000
```

### Step 4: Start Tunneling Service

#### Option A: Ngrok (Recommended)
```bash
# Install ngrok from https://ngrok.com/download
# Add authtoken (get from https://dashboard.ngrok.com/get-started/your-authtoken)
ngrok config add-authtoken YOUR_NGROK_TOKEN

# Start tunnel with auto-restart
cd backend
npm run ngrok
```

#### Option B: LocalTunnel (Free)
```bash
cd backend
npm run tunnel
```

**Copy the tunnel URL** (e.g., `https://abc123.ngrok.io`) for webhook setup.

### Step 5: Register Webhooks

#### 🔗 **Automatic Registration**
```bash
cd backend
node register-webhook.js
```

#### 🔧 **Manual Registration** (Alternative)
If automatic registration fails, use this cURL command:

```bash
curl -X POST "https://api.trello.com/1/webhooks?key=YOUR_TRELLO_API_KEY&token=YOUR_TRELLO_API_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "callbackURL": "YOUR_TUNNEL_URL/webhooks/trello",
    "idModel": "YOUR_BOARD_ID",
    "description": "Trello Real-time Sync Webhook"
  }'
```

**Replace the placeholders:**
- `YOUR_TRELLO_API_KEY` → Your API key from Step 2
- `YOUR_TRELLO_API_TOKEN` → Your API token from Step 2
- `YOUR_TUNNEL_URL` → The URL from your tunnel (Step 4)
- `YOUR_BOARD_ID` → Your Trello board ID from Step 2

### Step 6: Start the Application

```bash
# Terminal 1: Start Backend
cd backend
npm start

# Terminal 2: Start Frontend
cd frontend
npm run dev
```

### Step 7: Access the Application

1. Open your browser to `http://localhost:5173`
2. Select your Trello board from the dropdown
3. Start creating lists and cards!
4. Open multiple browser tabs to test real-time sync

---

## 📖 Detailed Setup Instructions

### Backend Configuration

The backend requires these environment variables:

```env
# Required: Trello API Access
TRELLO_API_KEY=your_api_key_here
TRELLO_API_TOKEN=your_api_token_here

# Optional: Server Configuration
PORT=5000
WEBHOOK_BASE_URL=https://your-tunnel-url.ngrok.io
```

### Frontend Configuration

The frontend automatically connects to the backend API. No additional configuration needed.

### Webhook Architecture

The application uses Trello's webhook system for real-time updates:

1. **Webhook Registration**: Registers callback URL with Trello
2. **Event Listening**: Receives notifications when Trello data changes
3. **WebSocket Broadcasting**: Sends updates to all connected clients
4. **State Synchronization**: Frontend updates automatically

---

## 🔧 API Endpoints

### Boards
- `GET /api/boards` - List all boards
- `POST /api/boards` - Create new board

### Lists
- `GET /api/boards/:boardId/lists` - Get board lists
- `POST /api/lists` - Create new list

### Cards (Tasks)
- `GET /api/lists/:listId/cards` - Get list cards
- `POST /api/tasks` - Create new card
- `PUT /api/tasks/:cardId` - Update card
- `DELETE /api/tasks/:cardId` - Delete card

### Webhooks
- `POST /webhooks/trello` - Trello webhook endpoint

---

## 🐛 Troubleshooting

### Common Issues

#### ❌ **"Invalid API Key" Error**
- Verify your API key is correct
- Ensure no extra spaces in `.env` file
- Check if your Trello account has API access

#### ❌ **"Webhook Registration Failed"**
- Ensure tunnel is running and accessible
- Verify `WEBHOOK_BASE_URL` is set correctly
- Check if board ID is valid
- Try manual webhook registration

#### ❌ **"Connection Refused" Error**
- Ensure backend is running (`npm start`)
- Check if port 5000 is available
- Verify firewall settings

#### ❌ **Real-time Updates Not Working**
- Confirm webhook is registered successfully
- Check browser console for WebSocket errors
- Verify tunnel URL is accessible

#### ❌ **Tunnel Keeps Stopping**
- Use the enhanced tunnel scripts with auto-restart
- Try different tunnel service (ngrok vs localtunnel)
- Check network stability
- Consider paid ngrok plan for reliability

### Debug Commands

```bash
# Check backend logs
cd backend && npm start

# Test API endpoints
curl http://localhost:5000/api/boards

# Check tunnel status
curl YOUR_TUNNEL_URL

# Test webhook endpoint
curl -X POST YOUR_TUNNEL_URL/webhooks/trello \
  -H "Content-Type: application/json" \
  -d '{"test": "webhook"}'
```

### Getting Help

1. Check the console logs for detailed error messages
2. Verify all environment variables are set correctly
3. Test API endpoints individually
4. Ensure Trello board has proper permissions

---

## 📁 Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/     # API route handlers
│   │   ├── routes/         # Express route definitions
│   │   ├── services/       # Trello API integration
│   │   └── server.js       # Main server with Socket.IO
│   ├── ngrok.js           # Enhanced tunnel with auto-restart
│   ├── localtunnel.js     # Alternative tunnel service
│   ├── register-webhook.js # Webhook registration script
│   └── .env.example       # Environment template
├── frontend/
│   ├── src/
│   │   ├── components/     # React components (Board, List, Card)
│   │   ├── hooks/         # Custom hooks (useSocket)
│   │   ├── services/      # API client
│   │   └── styles/        # Glass morphism CSS
│   └── public/
└── README.md
```

---

## 🎨 UI Features

- **Glass Morphism Design**: Semi-transparent panels with blur effects
- **Gradient Accents**: Beautiful color transitions throughout
- **3D Animations**: Hover effects with perspective transforms
- **Responsive Layout**: Works on desktop, tablet, and mobile
- **Dark/Light Theme**: Automatic theme adaptation
- **Smooth Transitions**: 60fps animations with hardware acceleration

---

## 🚀 Deployment

### Production Deployment

1. **Set Environment Variables** on your server
2. **Update Webhook URL** to your production domain
3. **Register Production Webhook** with Trello
4. **Build Frontend**: `cd frontend && npm run build`
5. **Start Backend**: `cd backend && npm start`

### Docker Deployment

```dockerfile
# Build multi-stage Docker image
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:18-alpine
WORKDIR /app
COPY --from=builder /app/node_modules ./node_modules
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

---

## 📄 License

This project is for educational purposes. Please respect Trello's Terms of Service when using their API.

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

**Happy coding! 🎉**

For questions or issues, please check the troubleshooting section or create an issue in the repository.

## API Endpoints

### Boards
- `POST /api/boards` - Create new board
  ```json
  { "name": "Board Name", "defaultLists": true }
  ```

### Tasks (Cards)
- `POST /api/tasks` - Create new task
  ```json
  { "boardId": "board_id", "listId": "list_id", "name": "Task Name", "desc": "Description" }
  ```
- `PUT /api/tasks/:cardId` - Update task
  ```json
  { "name": "New Name", "desc": "New Description", "idList": "new_list_id" }
  ```
- `DELETE /api/tasks/:cardId` - Delete task

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

## Running the Application

1. Start backend: `cd backend && npm start`
2. Start frontend: `cd frontend && npm run dev`
3. Open browser to `http://localhost:5173`
4. Register webhooks using the script above
5. Test real-time synchronization across multiple browser windows

## Project Structure

```
├── backend/
│   ├── src/
│   │   ├── controllers/     # API controllers
│   │   ├── routes/         # Express routes
│   │   ├── services/       # Trello API service
│   │   └── server.js       # Main server file
│   ├── register-webhook.js # Webhook registration script
│   └── .env.example        # Environment template
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── hooks/         # Custom hooks (useSocket)
│   │   └── services/      # API service
│   └── public/
└── README.md
```
