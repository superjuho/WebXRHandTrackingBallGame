const express = require('express');
const path = require('path');
const app = express();
const PORT = 6969;

// Serve static assets out of /public
app.use(express.static(path.join(__dirname, 'public')));

// Fallback to index.html for single page layout
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, '127.0.0.1', () => {
    console.log(`WebXR backend actively listening on http://127.0.0.1:${PORT}`);
});