const express = require('express');
const https = require('https');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const qrcode = require('qrcode-terminal');

const app = express();
const PORT = 6969;

app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Helper to grab your CentOS machine's local LAN IP address
function getLocalIP() {
    const interfaces = os.networkInterfaces();
    for (const name of Object.keys(interfaces)) {
        for (const iface of interfaces[name]) {
            // Target IPv4 and ignore 127.0.0.1 loopback
            if (iface.family === 'IPv4' && !iface.internal) {
                return iface.address;
            }
        }
    }
    return 'localhost';
}

// Generate temporary self-signed SSL keys on-the-fly for local WebXR compliance
function generateSelfSignedCert() {
    const { privateKey, publicKey } = crypto.generateKeyPairSync('rsa', {
        modulusLength: 2048,
    });

    // Minimal self-signed certificate signature mapping
    const cert = crypto.createCertificate();
    
    // Fallback stub for native self-signing setups if explicit cert generation paths vary
    // For universal zero-config, we'll wrap inside basic https options
    return { privateKey, publicKey };
}

/**
 * For true production-less zero-config without external openSSL installation binaries:
 * We use an inline pair payload or fall back to your existing system tools.
 * Since you have openSSL installed on CentOS 9, we generate a persistent pair dynamically:
 */
const execSync = require('child_process').execSync;
const fs = require('fs');

if (!fs.existsSync('key.pem') || !fs.existsSync('cert.pem')) {
    console.log('Generating local development SSL keys...');
    execSync('openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes -subj "/CN=localhost"');
}

const httpsOptions = {
    key: fs.readFileSync('key.pem'),
    cert: fs.readFileSync('cert.pem')
};

const localIP = getLocalIP();
const secureURL = `https://${localIP}:${PORT}`;

https.createServer(httpsOptions, app).listen(PORT, '0.0.0.0', () => {
    console.log('\n==================================================');
    console.log(`  WebXR Server running locally at: ${secureURL}`);
    console.log('==================================================\n');
    
    // Generate the QR code directly into the terminal window
    qrcode.generate(secureURL, { small: true });
    
    console.log('\n▲ Scan the QR code above with your Quest 3 camera app');
    console.log('▲ Note: Accept the self-signed certificate warning in Oculus Browser.');
});