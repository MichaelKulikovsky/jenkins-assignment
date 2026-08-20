const express = require('express');
const app = express();
const PORT = process.env.PORT || 3000;

// נתיב ה-Health בפורמט הנדרש
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    build: process.env.BUILD_NUMBER || 'local',
    commit: process.env.GIT_COMMIT || 'local'
  });
});

// נתיב תצוגה ראשי
app.get('/', async (req, res) => {
  const apiUrl = process.env.API_URL || 'http://api:5000';
  try {
    const response = await fetch(`${apiUrl}/data`);
    if (!response.ok) {
      throw new Error(`API responded with status ${response.status}`);
    }
    const apiData = await response.json();
    res.send(`
      <!DOCTYPE html>
      <html>
        <head><title>Web Service</title></head>
        <body>
          <h1>Web Dashboard</h1>
          <p>Data from API Service:</p>
          <pre>${JSON.stringify(apiData, null, 2)}</pre>
        </body>
      </html>
    `);
  } catch (error) {
    res.status(500).send(`<h1>Error fetching from API</h1><p>${error.message}</p>`);
  }
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Web Service listening on port ${PORT}`);
  });
}

module.exports = app;