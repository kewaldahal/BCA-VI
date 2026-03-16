import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';
import { useSpeech } from '../../hooks/useSpeech';
import toast from 'react-hot-toast';
import VoiceRoom from '../../components/Interview/VoiceRoom';
import QuestionCard from '../../components/Interview/QuestionCard';

const Interview = () => {
    const { interviewId } = useParams();
    const navigate = useNavigate();

    const [questions, setQuestions] = useState([]);
    const [currentIdx, setCurrentIdx] = useState(-1);
    const [answers, setAnswers] = useState([]);

    // UI states
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [interviewEnded, setInterviewEnded] = useState(false);

    const {
        isSpeaking, isListening, transcript, setTranscript,
        speak, startListening, stopListening,
        hasSynthesisSupport, hasRecognitionSupport
    } = useSpeech();

    const currentIdxRef = useRef(currentIdx);
    const questionsRef = useRef(questions);

    useEffect(() => {
        currentIdxRef.current = currentIdx;
        questionsRef.current = questions;
    }, [currentIdx, questions]);

    // 1. Fetch questions on mount
    useEffect(() => {
        const fetchQuestions = async () => {
            try {
                const res = await api.post('/interview/generate-questions', { interviewId });
                setQuestions(res.data.questions);
                setLoading(false);
                setCurrentIdx(0); // This starts the flow
            } catch (err) {
                toast.error("Failed to generate AI questions");
            }
        };
        fetchQuestions();
    }, [interviewId]);

    // 2. Control flow when currentIdx changes
    useEffect(() => {
        if (currentIdx >= 0 && currentIdx < questions.length && !interviewEnded) {
            handleQuestionTurn(currentIdx);
        } else if (currentIdx === questions.length && questions.length > 0) {
            finishInterview();
        }
    }, [currentIdx]);

    const handleQuestionTurn = (idx) => {
        const qText = questions[idx];
        setTranscript(''); // Clear old transcript

        if (hasSynthesisSupport) {
            speak(qText, () => {
                // When AI stops speaking, user starts answering
                if (hasRecognitionSupport) {
                    startListening();
                }
            });
        }
    };

    const nextQuestion = () => {
        // Save current transcript as answer
        setAnswers(prev => [...prev, transcript || 'No answer recorded']);
        stopListening();
        setCurrentIdx(c => c + 1);
    };

    const finishInterview = async () => {
        setInterviewEnded(true);
        setSubmitting(true);
        stopListening();

        try {
            await api.post('/interview/evaluate', { interviewId, answers });
            toast.success("Interview evaluated successfully!");
            // get user id from local auth data to redirect securely
            const userStr = localStorage.getItem('user');
            if (userStr) {
                const userId = JSON.parse(userStr).id;
                navigate(`/seeker/results/${userId}`);
            }
        } catch (err) {
            toast.error("Failed to evaluate interview");
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="h-full flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin mb-4"></div>
                <h2 className="text-xl font-bold">AI is preparing your unique interview questions...</h2>
            </div>
        );
    }

    if (submitting) {
        return (
            <div className="h-full flex flex-col items-center justify-center">
                <div className="w-16 h-16 border-4 border-success border-t-transparent rounded-full animate-spin mb-4"></div>
                <h2 className="text-xl font-bold">Evaluating your responses...</h2>
                <p className="text-text-muted mt-2">Computing composite technical, communication, and confidence scores.</p>
            </div>
        );
    }

    const currentQuestionText = questions[currentIdx] || "All questions completed.";

    return (
        <div className="max-w-5xl mx-auto py-4 flex flex-col h-[calc(100vh-8rem)]">
            {/* Top Bar */}
            <div className="flex justify-between items-center mb-4">
                <h1 className="text-2xl font-display font-bold">Live AI Interview</h1>
                <div className="flex gap-2">
                    {!hasRecognitionSupport && <span className="bg-danger/20 text-danger text-xs px-2 py-1 flex items-center rounded border border-danger/30">No Mic Access</span>}
                </div>
            </div>

            {/* Center Room */}
            <VoiceRoom
                isAIActive={isSpeaking}
                isUserActive={isListening}
                transcript={transcript}
            />

            {/* Question Display */}
            {currentIdx < questions.length && (
                <div className="w-full mt-auto">
                    <QuestionCard
                        currentQuestion={currentIdx + 1}
                        totalQuestions={questions.length}
                        questionText={currentQuestionText}
                    />

                    {/* Controls */}
                    <div className="flex justify-between items-center mt-6">
                        <div className="flex-1">
                            {!hasRecognitionSupport && (
                                <input
                                    className="w-full bg-surface border border-border p-3 rounded-lg text-text-primary"
                                    placeholder="Speech recognition not supported, type here..."
                                    value={transcript}
                                    onChange={e => setTranscript(e.target.value)}
                                />
                            )}
                        </div>
                        <button
                            onClick={nextQuestion}
                            disabled={isSpeaking && !transcript} // AI is still reading and nothing typed
                            className="ml-4 px-8 py-3 rounded-xl font-bold bg-accent text-surface hover:bg-[#00a3d6] transition-colors"
                        >
                            {currentIdx === questions.length - 1 ? 'Submit Interview' : 'Next Question ->'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Interview;
