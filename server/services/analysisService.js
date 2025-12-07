import { YoutubeTranscript } from 'youtube-transcript';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function analyzeVideo(videoId) {
    try {
        // 1. Get Transcript
        // Note: This library scrapes the transcript. It works most of the time but can be blocked.
        const transcriptItems = await YoutubeTranscript.fetchTranscript(videoId).catch(err => {
            console.warn(`Could not fetch transcript for ${videoId}: ${err.message}`);
            return null;
        });

        if (!transcriptItems) {
            return { summary: "No transcript available for this video.", sentiment: "Neutral" };
        }

        const fullText = transcriptItems.map(item => item.text).join(' ');

        // 2. Analyze with Gemini
        if (!process.env.GEMINI_API_KEY) {
            return { summary: "MOCK: Gemini Key missing. " + fullText.substring(0, 50) + "...", sentiment: "Neutral" };
        }

        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const prompt = `
      Analyze this YouTube Short transcript. 
      Tell me what is happening in the video in real-time style.
      
      Transcript: "${fullText.substring(0, 5000)}"
      
      Output format JSON:
      {
        "summary": "One sentence summary of the action.",
        "details": "Bullet points of key events.",
        "sentiment": "Positive/Neutral/Negative/High Energy"
      }
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        try {
            // Clean markdown if present
            const jsonStr = text.replace(/```json/g, '').replace(/```/g, '').trim();
            return JSON.parse(jsonStr);
        } catch (e) {
            return { summary: text, sentiment: "Unknown" };
        }

    } catch (error) {
        console.error("Analysis Error:", error);
        return { summary: "Analysis failed.", error: error.message };
    }
}
