import Waveform from './Waveform';

const VoiceRoom = ({ isAIActive, isUserActive, transcript }) => {
    return (
        <div className="w-full flex-1 flex flex-col md:flex-row gap-6 my-8 min-h-[400px]">
            {/* AI Panel */}
            <div className={`flex-1 glass-card p-8 flex flex-col items-center justify-center relative overflow-hidden transition-all duration-500 ${isAIActive ? 'border-accent/50 shadow-[0_0_30px_rgba(0,194,255,0.15)]' : 'border-border/50 opacity-70'}`}>
                {isAIActive && (
                    <div className="absolute inset-0 bg-accent/5 wave-bg animate-pulse"></div>
                )}

                <div className="relative mb-8">
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center bg-surface border-4 ${isAIActive ? 'border-accent shadow-[0_0_20px_rgba(0,194,255,0.5)]' : 'border-border'} transition-all duration-300 z-10 relative`}>
                        <span className="text-4xl font-display font-bold bg-gradient-to-br from-accent to-success text-transparent bg-clip-text">AI</span>
                    </div>
                    {isAIActive && (
                        <>
                            <div className="absolute inset-0 rounded-full border border-accent/50 animate-[ping_2s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
                            <div className="absolute inset-[-20px] rounded-full border border-accent/20 animate-[ping_3s_cubic-bezier(0,0,0.2,1)_infinite]"></div>
                        </>
                    )}
                </div>

                <h3 className="text-xl font-display font-bold text-text-primary z-10">RecruitMind AI</h3>
                <p className="text-text-muted mt-2 z-10">{isAIActive ? 'Speaking...' : 'Listening to you...'}</p>

                <div className="mt-8 h-12 flex items-center z-10">
                    <Waveform active={isAIActive} color="#00C2FF" />
                </div>
            </div>

            {/* Candidate Panel */}
            <div className={`flex-1 glass-card p-8 flex flex-col items-center justify-center relative transition-all duration-500 ${isUserActive ? 'border-success/50 shadow-[0_0_30px_rgba(0,229,160,0.15)]' : 'border-border/50 opacity-70'}`}>
                <div className="relative mb-8">
                    <div className={`w-32 h-32 rounded-full flex items-center justify-center bg-surface border-4 ${isUserActive ? 'border-success shadow-[0_0_20px_rgba(0,229,160,0.5)]' : 'border-border'} transition-all duration-300 z-10 relative`}>
                        <span className="text-4xl font-display text-text-muted">YOU</span>
                    </div>
                    {isUserActive && (
                        <div className="absolute top-0 right-0 w-4 h-4 rounded-full bg-danger animate-pulse shadow-[0_0_10px_rgba(255,69,102,0.8)] z-20"></div>
                    )}
                </div>

                <h3 className="text-xl font-display font-bold text-text-primary">Candidate</h3>

                <div className="mt-6 w-full max-w-sm h-24 bg-surface/50 border border-border rounded-xl p-4 overflow-y-auto">
                    <p className={`text-sm ${transcript ? 'text-text-primary' : 'text-text-muted italic'}`}>
                        {transcript ? transcript : (isUserActive ? 'Listening...' : 'Waiting for your turn...')}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default VoiceRoom;
