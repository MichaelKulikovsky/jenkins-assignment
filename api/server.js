const express = require('express');
const app = express(); 
const PORT = process.env.PORT || 5000;

// HEALTH
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        build: process.env.BUILD_NUMBER || 'local',
        commit: process.env.GIT_COMMIT || 'local'
    });
});

//  JSON - נתיב נתונים ראשי 
app.get('/data', (req, res) => {
    res.json({
        service: 'api',
        status: 'active',
        items: ['data1', 'data2', 'data3']
    });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`API Service listening on port ${PORT}`);
    });
}

module.exports = app;