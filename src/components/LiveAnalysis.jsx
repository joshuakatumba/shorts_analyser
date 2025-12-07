import React, { useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { Radio, Zap, Activity } from 'lucide-react';

const LiveAnalysis = () => {
    const [messages, setMessages] = useState([]);
    const [isConnected, setIsConnected] = useState(false);
    const bottomRef = useRef(null);

    useEffect(() => {
        const socket = io('http://localhost:3001');

        socket.on('connect', () => {
            setIsConnected(true);
            addMessage({ type: 'system', text: 'Connected to Real-Time Intelligence Stream' });
        });

        socket.on('disconnect', () => {
            setIsConnected(false);
            addMessage({ type: 'system', text: 'Disconnected from stream' });
        });

        socket.on('video_discovered', (data) => {
            addMessage({ type: 'discovery', data });
        });

        socket.on('new_analysis', (data) => {
            addMessage({ type: 'analysis', data });
        });

        return () => {
            socket.disconnect();
        };
    }, []);

    const addMessage = (msg) => {
        setMessages((prev) => [...prev.slice(-19), { ...msg, id: Date.now() }]);
    };

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    return (
        <div className="w-full bg-theme-surface/50 border border-theme-accent/20 rounded-3xl p-6 overflow-hidden flex flex-col h-[500px] mb-8 relative">
            <div className="flex justify-between items-center mb-4 pb-2 border-b border-theme-accent/10">
                <h2 className="text-xl font-bold text-theme-text-main flex items-center gap-2">
                    <Activity className="w-5 h-5 text-theme-accent" />
                    Real-Time Intelligence
                </h2>
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-xs text-theme-text-muted font-mono">
                        {isConnected ? 'LIVE' : 'OFFLINE'}
                    </span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin">
                {messages.length === 0 && (
                    <div className="text-center text-theme-text-muted italic py-10 opacity-50">
                        Waiting for incoming signals...
                    </div>
                )}

                {messages.map((msg) => (
                    <div key={msg.id} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
                        {msg.type === 'system' && (
                            <div className="text-xs text-theme-text-muted font-mono text-center border-b border-theme-accent/5 pb-1 mb-1">
                                -- {msg.text} --
                            </div>
                        )}

                        {msg.type === 'discovery' && (
                            <div className="flex items-start gap-3 p-3 rounded-xl bg-theme-surface/30 border border-theme-accent/10 opacity-70">
                                <Radio className="w-4 h-4 text-theme-text-muted mt-0.5" />
                                <div>
                                    <div className="text-xs text-theme-text-muted uppercase font-bold tracking-wider">Discovered</div>
                                    <div className="text-sm text-theme-text-main truncate">{msg.data.title}</div>
                                </div>
                            </div>
                        )}

                        {msg.type === 'analysis' && (
                            <div className="flex items-start gap-3 p-4 rounded-xl bg-theme-accent/10 border border-theme-accent/30 shadow-lg shadow-theme-accent/5">
                                <Zap className="w-5 h-5 text-theme-accent mt-0.5 shrink-0" />
                                <div className="flex-1">
                                    <div className="flex justify-between items-start">
                                        <div className="text-xs text-theme-accent uppercase font-bold tracking-wider mb-1">Video Analyzed</div>
                                        <a
                                            href={`https://youtube.com/shorts/${msg.data.video.id}`}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="text-[10px] text-theme-text-muted hover:text-white underline decoration-theme-accent/30"
                                        >
                                            Watch
                                        </a>
                                    </div>
                                    <h4 className="font-bold text-theme-text-main text-sm mb-2">{msg.data.video.title}</h4>
                                    <div className="text-sm text-theme-text-muted/90 bg-black/20 p-3 rounded-lg border-l-2 border-theme-accent">
                                        {msg.data.analysis.summary}
                                    </div>
                                    {msg.data.analysis.sentiment && (
                                        <div className="mt-2 text-xs font-mono text-theme-text-muted">
                                            Mood: <span className="text-theme-text-main">{msg.data.analysis.sentiment}</span>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>
                ))}
                <div ref={bottomRef} />
            </div>

            {/* Decorative scan line */}
            <div className="absolute top-0 left-0 w-full h-1 bg-theme-accent/20 blur-sm animate-[scan_2s_linear_infinite] pointer-events-none opacity-20" />
        </div>
    );
};

export default LiveAnalysis;
