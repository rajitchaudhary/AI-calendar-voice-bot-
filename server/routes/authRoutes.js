import express from 'express';
import { getAuthUrl, getTokensFromCode } from '../utils/auth.js';

const router = express.Router();

router.get('/google', (req, res) => {
  const authUrl = getAuthUrl();
  res.redirect(authUrl);
});

// Debug endpoint: view the generated URL and env values
router.get('/debug', (req, res) => {
  try {
    const authUrl = getAuthUrl();
    res.json({
      authUrl,
      env: {
        GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID || null,
        GOOGLE_REDIRECT_URI: process.env.GOOGLE_REDIRECT_URI || null
      }
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

router.get('/google/callback', async (req, res) => {
  try {
    const { code } = req.query;

    if (!code) {
      return res.status(400).send('Authorization code not found');
    }

    const tokens = await getTokensFromCode(code);

    res.send(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Authentication Success</title>
          <style>
            body {
              font-family: system-ui, -apple-system, sans-serif;
              display: flex;
              align-items: center;
              justify-content: center;
              min-height: 100vh;
              margin: 0;
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            }
            .container {
              background: white;
              padding: 3rem;
              border-radius: 1rem;
              box-shadow: 0 20px 60px rgba(0,0,0,0.3);
              text-align: center;
              max-width: 400px;
            }
            h1 { color: #10b981; margin-bottom: 1rem; }
            p { color: #6b7280; line-height: 1.6; }
            .tokens {
              background: #f3f4f6;
              padding: 1rem;
              border-radius: 0.5rem;
              margin: 1.5rem 0;
              word-break: break-all;
              font-family: monospace;
              font-size: 0.875rem;
            }
            button {
              background: #3b82f6;
              color: white;
              border: none;
              padding: 0.75rem 1.5rem;
              border-radius: 0.5rem;
              cursor: pointer;
              font-weight: 600;
              margin-top: 1rem;
            }
            button:hover { background: #2563eb; }
          </style>
        </head>
        <body>
          <div class="container">
            <h1>✅ Authentication Successful!</h1>
            <p>You have successfully connected your Google Calendar.</p>
            <p>Copy the tokens below and paste them into the application:</p>
            <div class="tokens" id="tokens">${JSON.stringify(tokens, null, 2)}</div>
            <button onclick="copyTokens()">Copy Tokens</button>
            <p style="margin-top: 1rem; font-size: 0.875rem;">You can close this window and return to the app.</p>
          </div>
          <script>
            function copyTokens() {
              const tokensText = document.getElementById('tokens').textContent;
              navigator.clipboard.writeText(tokensText);
              alert('Tokens copied to clipboard!');
              localStorage.setItem('googleTokens', tokensText);
            }
            // Also auto-send tokens to the main app window
            (function sendToOpener(){
              try {
                const tokensText = document.getElementById('tokens').textContent;
                const tokensObj = JSON.parse(tokensText);
                if (window.opener) {
                  window.opener.postMessage({ type: 'GOOGLE_AUTH', tokens: tokensObj }, '*');
                }
              } catch (e) { /* ignore */ }
            })();
          </script>
        </body>
      </html>
    `);
  } catch (error) {
    console.error('Auth callback error:', error);
    res.status(500).send('Authentication failed');
  }
});

export default router;
