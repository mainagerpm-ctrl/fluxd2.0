# AI Chatbot Widget

A standalone AI chatbot widget that can be embedded on any website.
Built with Next.js, MongoDB, and OpenAI.

## Features
- 🤖 OpenAI-powered chat (GPT-4o, GPT-4o-mini, etc.)
- 🎨 Fully customizable widget (color, position, name)
- 🖼️ Avatar image upload (stored as base64 in MongoDB) or URL
- 💾 Settings persisted in MongoDB (Vercel-compatible)
- 📋 Embeddable on any website with one script tag
- 📱 Responsive chat widget matching the SAM WordPress plugin UI

## Deploy to Vercel

1. Push this folder to a GitHub repo
2. Import to Vercel
3. Set `MONGODB_URI` environment variable
4. Deploy!

## Embed on Any Website

After deploying, add this to any webpage:

```html
<script>
  window.ChatbotConfig = { baseUrl: 'https://your-app.vercel.app' };
</script>
<script src="https://your-app.vercel.app/widget.js" async></script>
```

## Admin Panel

Visit `/admin` on your deployed app to configure the chatbot.
Set your OpenAI API key, assistant name, welcome message, colors, and upload an avatar.

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | ✅ Yes | MongoDB connection string |
