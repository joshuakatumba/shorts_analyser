import { google } from 'googleapis';

const youtube = google.youtube('v3');

export async function fetchNewShorts(query) {
    if (!process.env.YOUTUBE_API_KEY) {
        console.warn("⚠️ No YOUTUBE_API_KEY found. Returning mock data.");
        return mockDiscovery();
    }

    try {
        const response = await youtube.search.list({
            key: process.env.YOUTUBE_API_KEY,
            part: 'snippet',
            q: query,
            type: 'video',
            videoDuration: 'short',
            maxResults: 12
        });

        return response.data.items.map(item => ({
            id: item.id.videoId,
            title: item.snippet.title,
            channel: item.snippet.channelTitle,
            thumbnail: item.snippet.thumbnails.high.url,
            publishedAt: item.snippet.publishedAt
        }));
    } catch (error) {
        console.error("Error fetching YouTube shorts:", error);
        return mockDiscovery();
    }
}

function mockDiscovery() {
    return [
        {
            id: "dQw4w9WgXcQ", // Rick Roll for testing
            title: "Taking over the world with AI",
            channel: "Mock Channel",
            thumbnail: "https://i.ytimg.com/vi/dQw4w9WgXcQ/hqdefault.jpg",
            publishedAt: new Date().toISOString()
        }
    ];
}
