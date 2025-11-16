# 🚀 Trello Real-Time API - cURL Examples

Complete cURL examples for testing all Trello API endpoints with real-time synchronization.

## 📋 Prerequisites

1. **Start the backend server:**
   ```bash
   cd backend && npm start
   ```

2. **Set your Trello credentials in `.env`:**
   ```env
   TRELLO_API_KEY=your_api_key
   TRELLO_API_TOKEN=your_api_token
   WEBHOOK_BASE_URL=https://your-tunnel-url.ngrok.io
   ```

3. **Register webhooks:**
   ```bash
   cd backend && npm run register-webhooks
   ```

---

## 🎯 1. Boards API

### **Get All Boards**
```bash
curl -X GET "http://localhost:5000/api/boards" \
  -H "Content-Type: application/json"
```

**Response:**
```json
[
  {
    "id": "board_id_1",
    "name": "My Project Board",
    "closed": false,
    "url": "https://trello.com/b/board_id_1"
  }
]
```

### **Create New Board**
```bash
curl -X POST "http://localhost:5000/api/boards" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "New Project Board",
    "defaultLists": true
  }'
```

**Response:**
```json
{
  "id": "new_board_id",
  "name": "New Project Board",
  "closed": false,
  "url": "https://trello.com/b/new_board_id"
}
```

---

## 📝 2. Lists API

### **Get Board Lists**
```bash
curl -X GET "http://localhost:5000/api/boards/YOUR_BOARD_ID/lists" \
  -H "Content-Type: application/json"
```

**Response:**
```json
[
  {
    "id": "list_id_1",
    "name": "To Do",
    "closed": false,
    "idBoard": "board_id",
    "pos": 65535
  },
  {
    "id": "list_id_2",
    "name": "In Progress",
    "closed": false,
    "idBoard": "board_id",
    "pos": 131071
  }
]
```

### **Create New List**
```bash
curl -X POST "http://localhost:5000/api/lists" \
  -H "Content-Type: application/json" \
  -d '{
    "boardId": "YOUR_BOARD_ID",
    "name": "Done"
  }'
```

**Response:**
```json
{
  "id": "new_list_id",
  "name": "Done",
  "closed": false,
  "idBoard": "board_id",
  "pos": 196607
}
```

---

## 🎴 3. Cards (Tasks) API

### **Get List Cards**
```bash
curl -X GET "http://localhost:5000/api/lists/YOUR_LIST_ID/cards" \
  -H "Content-Type: application/json"
```

**Response:**
```json
[
  {
    "id": "card_id_1",
    "name": "Design homepage mockup",
    "desc": "Create wireframes and high-fidelity designs",
    "idList": "list_id",
    "idBoard": "board_id",
    "pos": 65535,
    "closed": false
  }
]
```

### **Create New Card**
```bash
curl -X POST "http://localhost:5000/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{
    "boardId": "YOUR_BOARD_ID",
    "listId": "YOUR_LIST_ID",
    "name": "Implement user authentication",
    "desc": "Add login, signup, and password reset functionality"
  }'
```

**Response:**
```json
{
  "id": "new_card_id",
  "name": "Implement user authentication",
  "desc": "Add login, signup, and password reset functionality",
  "idList": "list_id",
  "idBoard": "board_id",
  "pos": 131071,
  "closed": false
}
```

### **Update Card**
```bash
curl -X PUT "http://localhost:5000/api/tasks/YOUR_CARD_ID" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Implement user authentication - UPDATED",
    "desc": "Add login, signup, password reset, and email verification",
    "idList": "NEW_LIST_ID"
  }'
```

**Response:**
```json
{
  "id": "card_id",
  "name": "Implement user authentication - UPDATED",
  "desc": "Add login, signup, password reset, and email verification",
  "idList": "new_list_id",
  "idBoard": "board_id",
  "pos": 131071,
  "closed": false
}
```

### **Delete Card**
```bash
curl -X DELETE "http://localhost:5000/api/tasks/YOUR_CARD_ID" \
  -H "Content-Type: application/json"
```

**Response:**
```json
{
  "message": "Card deleted successfully"
}
```

---

## 🔄 4. Real-Time Testing

### **Test WebSocket Connection**
```bash
# Check if Socket.IO is responding
curl "http://localhost:5000/socket.io/?EIO=4&transport=polling"
```

### **Monitor Real-Time Events**
1. **Open two terminals**
2. **Terminal 1: Start backend**
3. **Terminal 2: Start frontend**
4. **Create/update cards in one browser window**
5. **Watch real-time updates in the other window**

---

## 📊 Complete Testing Workflow

### **Step 1: Setup**
```bash
# 1. Start backend
cd backend && npm start

# 2. Register webhooks (in another terminal)
cd backend && npm run register-webhooks

# 3. Start frontend
cd frontend && npm run dev
```

### **Step 2: Create Resources**
```bash
# Create a board
curl -X POST "http://localhost:5000/api/boards" \
  -H "Content-Type: application/json" \
  -d '{"name": "Test Board", "defaultLists": true}'

# Get the board ID from response, then get lists
curl -X GET "http://localhost:5000/api/boards/BOARD_ID/lists"

# Create a card
curl -X POST "http://localhost:5000/api/tasks" \
  -H "Content-Type: application/json" \
  -d '{
    "boardId": "BOARD_ID",
    "listId": "LIST_ID",
    "name": "Test Card",
    "desc": "Testing real-time sync"
  }'
```

### **Step 3: Test Real-Time Sync**
1. **Open two browser windows** to `http://localhost:5173`
2. **Select the same board** in both windows
3. **Create/update cards** in one window
4. **Watch instant updates** in the other window

---

## 🔧 Troubleshooting

### **Common Issues:**

**1. Webhook not working:**
```bash
# Check webhook registration
cd backend && npm run register-webhooks

# Verify tunnel URL in .env
cat backend/.env
```

**2. API returns 500 error:**
```bash
# Check Trello credentials
cat backend/.env

# Verify API key and token are valid
curl "https://api.trello.com/1/members/me?key=YOUR_KEY&token=YOUR_TOKEN"
```

**3. Real-time not updating:**
```bash
# Check WebSocket connection
curl "http://localhost:5000/socket.io/?EIO=4&transport=polling"

# Verify board ID in URL matches
# Frontend should show "Real-time Connected"
```

---

## 📈 API Response Codes

- **200**: Success
- **201**: Created
- **400**: Bad Request
- **404**: Not Found
- **500**: Server Error (check Trello API credentials)

## 🎯 Four Main API Operations

1. **Boards Management**: `GET /api/boards`, `POST /api/boards`
2. **Lists Management**: `GET /api/boards/:id/lists`, `POST /api/lists`
3. **Cards Management**: `GET /api/lists/:id/cards`, `POST /api/tasks`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id`
4. **Real-Time Sync**: WebSocket events for live updates

Use these cURL examples to thoroughly test your Trello clone's API functionality and real-time synchronization! 🚀