import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApi } from '../../hooks/useApi';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import SkillChip from '../../components/UI/SkillChip';

const ProfileSetup = () => {
    const [step, setStep] = useState(1);
    const { loading, execute } = useApi(api.post);
    const { execute: fetchProfile } = useApi(api.get);
    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        phone: '', location: '', experience_years: '',
        education: [{ degree: '', institution: '', year: '' }],
        skills: [], resume_text: ''
    });

    const [skillInput, setSkillInput] = useState('');

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const res = await fetchProfile('/profile');
                if (res.data) {
                    setFormData(prev => ({
                        ...prev,
                        ...res.data,
                        education: res.data.education?.length ? res.data.education : [{ degree: '', institution: '', year: '' }]
                    }));
                }
            } catch (e) {
                // Ignore 404 (no profile yet)
            }
        };
        loadProfile();
    }, [fetchProfile]);

    const handleNext = () => setStep(s => Math.min(s + 1, 3));
    const handlePrev = () => setStep(s => Math.max(s - 1, 1));

    const handleSave = async () => {
        try {
            await execute('/profile', formData);
            toast.success('Profile saved successfully');
            navigate('/seeker/analysis');
        } catch (e) {
            // Error handled by hook
        }
    };

    const addSkill = (e) => {
        if (e.key === 'Enter' && skillInput.trim()) {
            e.preventDefault();
            if (!formData.skills.includes(skillInput.trim())) {
                setFormData({ ...formData, skills: [...formData.skills, skillInput.trim()] });
            }
            setSkillInput('');
        }
    };

    const removeSkill = (skill) => {
        setFormData({ ...formData, skills: formData.skills.filter(s => s !== skill) });
    };

    const handleEdChange = (index, field, value) => {
        const newEd = [...formData.education];
        newEd[index][field] = value;
        setFormData({ ...formData, education: newEd });
    };

    const addEducation = () => {
        setFormData({ ...formData, education: [...formData.education, { degree: '', institution: '', year: '' }] });
    };

    const slideVariants = {
        enter: (direction) => ({ x: direction > 0 ? 50 : -50, opacity: 0 }),
        center: { zIndex: 1, x: 0, opacity: 1 },
        exit: (direction) => ({ zIndex: 0, x: direction < 0 ? 50 : -50, opacity: 0 })
    };

    return (
        <div className="max-w-2xl mx-auto py-8">
            <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Profile Setup</h1>
            <p className="text-text-muted mb-8">Complete your profile to get personalized AI matching.</p>

            {/* Progress bar */}
            <div className="mb-8 relative">
                <div className="h-2 bg-border rounded-full w-full overflow-hidden">
                    <motion.div
                        className="h-full bg-accent"
                        initial={{ width: '33.3%' }}
                        animate={{ width: `${(step / 3) * 100}%` }}
                        transition={{ duration: 0.3 }}
                    />
                </div>
                <div className="flex justify-between mt-2 text-xs font-medium text-text-muted">
                    <span className={step >= 1 ? 'text-accent' : ''}>Personal Info</span>
                    <span className={step >= 2 ? 'text-accent' : ''}>Skills & Edu</span>
                    <span className={step >= 3 ? 'text-accent' : ''}>Resume Text</span>
                </div>
            </div>

            <div className="glass-card p-6 md:p-10 min-h-[400px] relative overflow-hidden">
                <AnimatePresence mode="wait" custom={step}>
                    {step === 1 && (
                        <motion.div key="step1" custom={1} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-4">
                            <h2 className="text-xl font-bold mb-4">Personal Details</h2>
                            <div>
                                <label className="block text-sm text-text-muted mb-1">Phone Number</label>
                                <input value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} className="w-full bg-background border border-border rounded-lg px-4 py-2 text-white outline-none focus:border-accent" placeholder="+1 234 567 890" />
                            </div>
                            <div>
                                <label className="block text-sm text-text-muted mb-1">Location</label>
                                <input value={formData.location} onChange={e => setFormData({ ...formData, location: e.target.value })} className="w-full bg-background border border-border rounded-lg px-4 py-2 text-white outline-none focus:border-accent" placeholder="City, Country" />
                            </div>
                            <div>
                                <label className="block text-sm text-text-muted mb-1">Years of Experience</label>
                                <input type="number" value={formData.experience_years} onChange={e => setFormData({ ...formData, experience_years: e.target.value })} className="w-full bg-background border border-border rounded-lg px-4 py-2 text-white outline-none focus:border-accent" placeholder="e.g. 3" />
                            </div>
                        </motion.div>
                    )}

                    {step === 2 && (
                        <motion.div key="step2" custom={1} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-6">
                            <div>
                                <h2 className="text-xl font-bold mb-2">Skills</h2>
                                <p className="text-sm text-text-muted mb-4">Type a skill and press Enter</p>
                                <input
                                    value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={addSkill}
                                    className="w-full bg-background border border-border rounded-lg px-4 py-2 text-white outline-none focus:border-accent mb-3"
                                    placeholder="e.g. React, Node.js..."
                                />
                                <div className="flex flex-wrap gap-2">
                                    {formData.skills.map(s => <SkillChip key={s} skill={s} type="accent" onRemove={removeSkill} />)}
                                </div>
                            </div>
                            <hr className="border-border" />
                            <div>
                                <h2 className="text-xl font-bold mb-4">Education</h2>
                                {formData.education.map((ed, idx) => (
                                    <div key={idx} className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-3 bg-background/50 p-3 rounded-xl border border-border">
                                        <input value={ed.degree} onChange={e => handleEdChange(idx, 'degree', e.target.value)} placeholder="Degree" className="bg-transparent border-b border-border text-white text-sm outline-none px-1 py-1" />
                                        <input value={ed.institution} onChange={e => handleEdChange(idx, 'institution', e.target.value)} placeholder="Institution" className="bg-transparent border-b border-border text-white text-sm outline-none px-1 py-1" />
                                        <input value={ed.year} onChange={e => handleEdChange(idx, 'year', e.target.value)} placeholder="Year" type="number" className="bg-transparent border-b border-border text-white text-sm outline-none px-1 py-1" />
                                    </div>
                                ))}
                                <button onClick={addEducation} className="text-sm text-accent hover:underline">+ Add another</button>
                            </div>
                        </motion.div>
                    )}

                    {step === 3 && (
                        <motion.div key="step3" custom={1} variants={slideVariants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.3 }} className="space-y-4">
                            <h2 className="text-xl font-bold mb-2">Resume Copy</h2>
                            <p className="text-sm text-text-muted mb-4">Paste the full text of your resume here. This is crucial for AI analysis.</p>
                            <textarea
                                value={formData.resume_text}
                                onChange={e => setFormData({ ...formData, resume_text: e.target.value })}
                                className="w-full h-48 bg-background border border-border rounded-lg p-4 text-white text-sm outline-none focus:border-accent resize-none custom-scrollbar"
                                placeholder="Paste your resume text here..."
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="flex justify-between mt-6">
                <button
                    onClick={handlePrev}
                    disabled={step === 1}
                    className={`px-6 py-2 rounded-xl font-medium border border-border transition-colors ${step === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-surface/50 text-white'}`}
                >
                    Back
                </button>
                {step < 3 ? (
                    <button onClick={handleNext} className="px-6 py-2 rounded-xl font-medium bg-accent text-surface hover:bg-[#00a3d6] transition-colors">
                        Continue
                    </button>
                ) : (
                    <button onClick={handleSave} disabled={loading} className="px-6 py-2 rounded-xl font-bold bg-success text-surface hover:bg-success/80 transition-colors flex items-center">
                        {loading ? 'Saving...' : 'Save & Analyze ->'}
                    </button>
                )}
            </div>
        </div>
    );
};

export default ProfileSetup;
