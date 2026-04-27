import React, { useState, useRef } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';

const VoiceRecorder = ({ onAudioRecorded }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [audioUrl, setAudioUrl] = useState(null);
    const [error, setError] = useState(null);
    
    const mediaRecorderRef = useRef(null);
    const audioChunksRef = useRef([]);

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const mediaRecorder = new MediaRecorder(stream);
            mediaRecorderRef.current = mediaRecorder;
            audioChunksRef.current = [];

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    audioChunksRef.current.push(event.data);
                }
            };

            mediaRecorder.onstop = () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const url = URL.createObjectURL(audioBlob);
                setAudioUrl(url);
                onAudioRecorded(audioBlob);
                // Stop all tracks
                stream.getTracks().forEach(track => track.stop());
            };

            mediaRecorder.start();
            setIsRecording(true);
            setError(null);
        } catch (err) {
            console.error("Error accessing microphone", err);
            setError("Microphone access denied or not available.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state === "recording") {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const clearRecording = () => {
        setAudioUrl(null);
        onAudioRecorded(null);
    };

    if (error) return <div className="text-danger" style={{ fontSize: '0.9rem' }}>{error}</div>;

    return (
        <div style={{ background: '#f8fafc', padding: '15px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <p style={{ margin: '0 0 10px 0', fontSize: '0.9rem', fontWeight: 500 }}>Voice Description (Optional)</p>
            
            <div className="flex">
                {!isRecording && !audioUrl && (
                    <button type="button" className="btn" style={{ background: '#ef4444', color: 'white' }} onClick={startRecording}>
                        <Mic size={18} /> Record Voice
                    </button>
                )}
                
                {isRecording && (
                    <button type="button" className="btn btn-outline text-danger" style={{ borderColor: '#ef4444' }} onClick={stopRecording}>
                        <Square size={18} /> Stop Recording
                    </button>
                )}

                {audioUrl && (
                    <>
                        <audio src={audioUrl} controls style={{ height: '40px' }} />
                        <button type="button" className="btn btn-outline" style={{ padding: '8px' }} onClick={clearRecording}>
                            <Trash2 size={18} color="#ef4444" />
                        </button>
                    </>
                )}
            </div>
            {isRecording && <p className="text-danger mt-2" style={{ fontSize: '0.85rem' }}>Recording in progress... Speak clearly.</p>}
        </div>
    );
};

export default VoiceRecorder;
