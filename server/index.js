import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { fetchNewShorts } from './services/youtubeService.js';
import { analyzeVideo } from './services/analysisService.js';

dotenv.config();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*", // Allow all connections for dev
        methods: ["GET", "POST"]
    }
});

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const POLL_INTERVAL = 60 * 1000 * 5; // 5 minutes

// Store processed video IDs to avoid re-analyzing
const processedVideos = new Set();
let isPolling = false;

// --- Main Polling Function ---
async function pollYouTube() {
    if (isPolling) return;
    isPolling = true;
    console.log('🔍 Polling YouTube for new Shorts...');

    try {
        // 1. Discovery: Get new potential shorts
        // Default search: "trending shorts" or specific channel if configured
        const query = "trending technology shorts";
        const videos = await fetchNewShorts(query);

        for (const video of videos) {
            if (processedVideos.has(video.id)) continue;

            // Notify frontend: "Found new video"
            io.emit('video_discovered', { id: video.id, title: video.title });

            // 2. Intelligence: Analyze
            console.log(`🤖 Analyzing video: ${video.title} (${video.id})`);
            const analysis = await analyzeVideo(video.id);

            const result = {
                video,
                analysis,
                timestamp: new Date()
            };

            // 3. Transport: Emit to frontend
            console.log(`✅ Analysis complete for ${video.id}`);
            io.emit('new_analysis', result);

            processedVideos.add(video.id);
        }
    } catch (error) {
        console.error('❌ Polling error:', error);
    } finally {
        isPolling = false;
    }
}

// Start polling loop
setInterval(pollYouTube, POLL_INTERVAL);

// Manual trigger for testing
app.post('/api/trigger-poll', async (req, res) => {
    pollYouTube();
    res.json({ message: 'Polling started' });
});

io.on('connection', (socket) => {
    console.log('🔌 Client connected');
    socket.on('disconnect', () => console.log('🔌 Client disconnected'));
});

httpServer.listen(PORT, () => {
    console.log(`🚀 Real-Time Server running on http://localhost:${PORT}`);
    // Initial poll on start
    setTimeout(pollYouTube, 5000);
});
