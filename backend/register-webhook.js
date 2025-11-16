require('dotenv').config();
const trelloService = require('./src/services/trelloService');

async function registerWebhook() {
  try {
    const webhookBaseUrl = process.env.WEBHOOK_BASE_URL;
    if (!webhookBaseUrl) {
      console.error('WEBHOOK_BASE_URL not set in .env file');
      process.exit(1);
    }

    const callbackURL = `${webhookBaseUrl}/webhooks/trello`;
    const boards = await trelloService.getBoards();
    console.log(`Found ${boards.length} boards`);

    for (const board of boards) {
      if (!board.closed) {
        try {
          const webhook = await trelloService.createWebhook(callbackURL, board.id);
          console.log(`✅ Webhook registered for board "${board.name}": ${webhook.id}`);
        } catch (error) {
          console.error(`❌ Failed to register webhook for board "${board.name}":`, error.message);
        }
      }
    }

    console.log('\n🎉 Webhook registration complete!');
    console.log(`Callback URL: ${callbackURL}`);
  } catch (error) {
    console.error('Error registering webhooks:', error.message);
    process.exit(1);
  }
}

registerWebhook();