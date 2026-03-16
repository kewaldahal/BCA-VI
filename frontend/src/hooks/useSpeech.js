import { useState, useCallback, useRef } from 'react';

export const useSpeech = () => {
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [transcript, setTranscript] = useState('');

    const recognitionRef = useRef(null);

    // Initialize Recognition
    if (typeof window !== 'undefined' && !recognitionRef.current) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;

            recognition.onresult = (event) => {
                let currentTranscript = '';
                for (let i = event.resultIndex; i < event.results.length; i++) {
                    const tr = event.results[i][0].transcript;
                    if (event.results[i].isFinal) {
                        currentTranscript += tr + ' ';
                    } else {
                        currentTranscript += tr;
                    }
                }
                setTranscript(prev => prev + currentTranscript);
            };

            recognition.onerror = (event) => {
                console.error('Speech recognition error', event.error);
                setIsListening(false);
            };

            recognition.onend = () => {
                setIsListening(false);
            };

            recognitionRef.current = recognition;
        }
    }

    const speak = useCallback((text, onEndCallback) => {
        if (!window.speechSynthesis) {
            console.warn('SpeechSynthesis API not supported');
            if (onEndCallback) onEndCallback();
            return;
        }

        window.speechSynthesis.cancel(); // cancel any ongoing speech
        const utterance = new SpeechSynthesisUtterance(text);

        utterance.onstart = () => setIsSpeaking(true);

        utterance.onend = () => {
            setIsSpeaking(false);
            if (onEndCallback) onEndCallback();
        };

        utterance.onerror = (e) => {
            console.error('SpeechSynthesis error:', e);
            setIsSpeaking(false);
            if (onEndCallback) onEndCallback();
        };

        window.speechSynthesis.speak(utterance);
    }, []);

    const startListening = useCallback(() => {
        if (recognitionRef.current) {
            setTranscript('');
            setIsListening(true);
            try {
                recognitionRef.current.start();
            } catch (e) {
                console.error(e);
            }
        } else {
            console.warn('SpeechRecognition API not supported');
        }
    }, []);

    const stopListening = useCallback(() => {
        if (recognitionRef.current) {
            recognitionRef.current.stop();
            setIsListening(false);
        }
    }, []);

    return {
        isSpeaking,
        isListening,
        transcript,
        setTranscript, // To allow manual editing fallback
        speak,
        startListening,
        stopListening,
        hasRecognitionSupport: !!recognitionRef.current,
        hasSynthesisSupport: 'speechSynthesis' in window
    };
};
