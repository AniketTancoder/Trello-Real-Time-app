const localtunnel = require('localtunnel');
const fs = require('fs');
require('dotenv').config();

let currentTunnel = null;
let reconnectAttempts = 0;
const maxReconnectAttempts = 15;
const reconnectDelay = 3000; // 3 seconds

async function startLocalTunnel() {
  try {
    console.log('🚀 Starting LocalTunnel with auto-restart...');
    console.log('💡 No account required - completely free!\n');

    const subdomainOptions = [
      'trello-realtime-app',
      `trello-app-${Date.now()}`,
      undefined
    ];

    let tunnel = null;
    let subdomainUsed = null;

    for (const subdomain of subdomainOptions) {
      try {
        console.log(`📡 Trying to connect${subdomain ? ` with subdomain: ${subdomain}` : ' with random subdomain'}...`);

        const options = {
          port: process.env.PORT || 5000,
          allow_invalid_cert: true,
          local_https: false
        };

        if (subdomain) {
          options.subdomain = subdomain;
        }

        tunnel = await localtunnel(options);
        subdomainUsed = subdomain;
        break;
      } catch (error) {
        console.log(`⚠️ Failed with subdomain ${subdomain}: ${error.message}`);
        continue;
      }
    }

    if (!tunnel) {
      throw new Error('Failed to create tunnel with any subdomain option');
    }

    currentTunnel = tunnel;
    reconnectAttempts = 0; // Reset on successful connection

    console.log('✅ LocalTunnel started successfully!');
    console.log(`🌐 Public URL: ${tunnel.url}`);
    console.log(`🔗 Webhook callback URL: ${tunnel.url}/webhooks/trello`);
    updateEnvFile(tunnel.url);
    console.log('✅ Updated .env file with webhook URL');

    console.log('\n📋 Webhook registration command:');
    console.log(`
curl -X POST "https://api.trello.com/1/webhooks?key=YOUR_TRELLO_KEY&token=YOUR_TRELLO_TOKEN" \\
  -H "Content-Type: application/json" \\
  -d '{
    "callbackURL": "${tunnel.url}/webhooks/trello",
    "idModel": "YOUR_BOARD_ID",
    "description": "Trello Real-time Sync"
  }'
    `);

    tunnel.on('close', () => {
      console.log('\n❌ Tunnel closed unexpectedly');
      if (reconnectAttempts < maxReconnectAttempts) {
        console.log('🔄 Auto-restarting tunnel...');
        setTimeout(() => startLocalTunnel(), reconnectDelay);
      } else {
        console.log('❌ Max reconnection attempts reached. Please restart manually.');
      }
    });

    tunnel.on('error', (err) => {
      console.error('❌ Tunnel error:', err.message);
      if (err.message.includes('subdomain') && subdomainUsed) {
        console.log('🔄 Subdomain taken, trying without subdomain...');
        setTimeout(() => startLocalTunnel(), reconnectDelay);
      }
    });

    const healthCheck = setInterval(() => {
      if (currentTunnel && currentTunnel.url) {
        fetch(currentTunnel.url, { method: 'HEAD', timeout: 5000 })
          .catch(() => {
            console.log('⚠️ Tunnel health check failed, may need restart');
          });
      }
    }, 30000);

    console.log('\n💡 Tunnel is running with auto-restart enabled');
    console.log('   Press Ctrl+C to stop the tunnel');

    process.on('SIGINT', () => {
      console.log('\n🛑 Closing tunnel...');
      clearInterval(healthCheck);
      if (currentTunnel) {
        currentTunnel.close();
      }
      process.exit();
    });

  } catch (error) {
    console.error('❌ Error starting LocalTunnel:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Wait a moment and try again');
    console.log('   • Check if backend is running: npm run dev');
    console.log('   • Try ngrok instead: npm run ngrok');
    console.log('   • Free tunnels can be unstable - consider paid ngrok for reliability');

    if (reconnectAttempts < maxReconnectAttempts) {
      console.log(`🔄 Attempting to reconnect in ${reconnectDelay/1000} seconds... (${reconnectAttempts + 1}/${maxReconnectAttempts})`);
      setTimeout(() => {
        reconnectAttempts++;
        startLocalTunnel();
      }, reconnectDelay);
    } else {
      console.log('❌ Max reconnection attempts reached. Please restart manually.');
    }
  }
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
  } catch (error) {
    console.log('⚠️ Could not update .env file:', error.message);
  }
}

startLocalTunnel();