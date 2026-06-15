EduRank Premium AI Bot - API Setup

1. Upload this whole extracted folder to Netlify.
2. In Netlify, open Site configuration / Environment variables.
3. Add:
   OPENAI_API_KEY = your OpenAI API key
4. Optional:
   OPENAI_MODEL = gpt-5.4-mini
5. Redeploy the site.
6. Open website, sign in, then click Ask AI.

Important: Never paste the API key in index.html or script.js. The key is used only inside netlify/functions/ai-tutor.js.
