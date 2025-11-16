const ngrok = require('ngrok');
const fs = require('fs');
require('dotenv').config();

let tunnelUrl = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 10;
const reconnectDelay = 5000; // 5 seconds

async function startNgrok() {
  try {
    console.log('🚀 Starting ngrok tunnel with auto-restart...\n');
    const authToken = process.env.NGROK_AUTHTOKEN;

    if (!authToken || authToken === 'your_ngrok_authtoken_here') {
      console.log('❌ Ngrok authtoken not found!');
      console.log('\n🔑 Please get your free ngrok authtoken:');
      console.log('   1. Visit: https://dashboard.ngrok.com/signup');
      console.log('   2. Sign up for free account');
      console.log('   3. Get authtoken from: https://dashboard.ngrok.com/get-started/your-authtoken');
      console.log('   4. Add to .env file: NGROK_AUTHTOKEN=your_authtoken_here');
      return;
    }

    console.log('✅ Ngrok authtoken found');
    console.log('📡 Connecting to ngrok...');

    const url = await ngrok.connect({
      addr: process.env.PORT || 5000,
      authtoken: authToken,
      region: 'us',
      heartbeatInterval: 30000,
      heartbeatTolerance: 3,
      onStatusChange: (status) => {
        console.log(`🔄 Ngrok status: ${status}`);
        if (status === 'closed' || status === 'reconnecting') {
          console.log('🔄 Tunnel connection lost, attempting to reconnect...');
          setTimeout(() => reconnectTunnel(), reconnectDelay);
        }
      },
      onLogEvent: (log) => {
        if (log.includes('tunnel session expires') || log.includes('connection closed')) {
          console.log('⚠️ Ngrok session expired, will auto-restart');
        }
      }
    });

    tunnelUrl = url;
    reconnectAttempts = 0; // Reset on successful connection

    console.log('\n🎉 Ngrok tunnel created successfully!');
    console.log(`🌐 Public URL: ${url}`);
    console.log(`🔗 Webhook callback URL: ${url}/webhooks/trello`);
    updateEnvFile(url);

    console.log('\n📝 Next steps:');
    console.log('   1. Keep this terminal open (auto-restart enabled)');
    console.log('   2. Register webhook with the URL above');
    console.log('   3. Start frontend: cd ../frontend && npm run dev');
    console.log('   4. Tunnel will auto-restart if connection drops');

    process.on('SIGINT', async () => {
      console.log('\n🛑 Stopping ngrok...');
      await ngrok.disconnect();
      await ngrok.kill();
      process.exit(0);
    });

    setInterval(async () => {
      try {
        const tunnels = await ngrok.list();
        if (!tunnels || tunnels.length === 0) {
          console.log('⚠️ No active tunnels detected, attempting restart...');
          await reconnectTunnel();
        }
      } catch (error) {
        console.log('⚠️ Error checking tunnel status:', error.message);
      }
    }, 60000);

  } catch (error) {
    console.error('\n❌ Failed to create ngrok tunnel:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Check your authtoken is correct');
    console.log('   • Try different region: eu, ap, au');
    console.log('   • Use LocalTunnel instead: npm run tunnel');
    console.log('   • Free tier has 8-hour daily limit and 40-minute connection limit');

    if (reconnectAttempts < maxReconnectAttempts) {
      console.log(`🔄 Attempting to reconnect in ${reconnectDelay/1000} seconds... (${reconnectAttempts + 1}/${maxReconnectAttempts})`);
      setTimeout(() => startNgrok(), reconnectDelay);
      reconnectAttempts++;
    } else {
      console.log('❌ Max reconnection attempts reached. Please restart manually.');
    }
  }
}

async function reconnectTunnel() {
  if (reconnectAttempts >= maxReconnectAttempts) {
    console.log('❌ Max reconnection attempts reached. Please restart manually.');
    return;
  }

  console.log(`🔄 Reconnecting tunnel... (attempt ${reconnectAttempts + 1}/${maxReconnectAttempts})`);

  try {
    await ngrok.disconnect();
    await ngrok.kill();
  } catch (error) {
    console.log('⚠️ Error cleaning up previous tunnel:', error.message);
  }

  setTimeout(() => {
    reconnectAttempts++;
    startNgrok();
  }, 2000);
}

function updateEnvFile(url) {
  try {
    const envPath = '.env';
    let envContent = fs.readFileSync(envPath, 'utf8');

    if (envContent.includes('WEBHOOK_BASE_URL=')) {
      envContent = envContent.replace(
        /WEBHOOK_BASE_URL=.*/,
        `WEBHOOK_BASE_URL=${url}`
      );
    } else {
      envContent += `\nWEBHOOK_BASE_URL=${url}`;
    }

    fs.writeFileSync(envPath, envContent);
    console.log('✅ Updated .env file with webhook URL');
  } catch (error) {
    console.log('⚠️ Could not update .env file:', error.message);
  }
}

startNgrok();