import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { useApi } from '../../hooks/useApi';
import LoadingSkeleton from '../../components/UI/LoadingSkeleton';

const JobManagement = () => {
    const [jobs, setJobs] = useState([]);
    const { loading, execute: fetchJobs } = useApi(api.get);

    useEffect(() => {
        const load = async () => {
            const res = await fetchJobs('/jobs');
            setJobs(res.data);
        };
        load();
    }, [fetchJobs]);

    return (
        <div className="max-w-5xl mx-auto py-8">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-display font-bold text-text-primary mb-2">Job Management</h1>
                    <p className="text-text-muted">View and manage open positions.</p>
                </div>
                {/* Normally we'd add a "Create Job" button and modal here */}
                <button className="px-6 py-3 rounded-xl font-bold bg-accent text-surface hover:bg-[#00a3d6] transition-all">
                    + Post New Job
                </button>
            </div>

            {loading ? <LoadingSkeleton count={3} /> : (
                <div className="grid gap-6">
                    {jobs.map(job => (
                        <div key={job.id} className="glass-card p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-l-4 border-l-[#FFB800]">
                            <div>
                                <div className="flex items-center gap-3 mb-2">
                                    <h3 className="text-xl font-bold text-text-primary">{job.title}</h3>
                                    <span className="px-2 py-1 text-xs font-bold uppercase bg-success/10 text-success rounded border border-success/30">Active</span>
                                </div>
                                <p className="text-text-muted text-sm mb-3">{job.company} • {job.location} • {job.job_type}</p>
                                <div className="flex gap-2">
                                    {job.required_skills?.map(s => <span key={s} className="text-xs px-2 py-1 border border-border rounded text-text-muted">{s}</span>)}
                                </div>
                            </div>
                            <div className="flex gap-3 w-full md:w-auto mt-4 md:mt-0">
                                <button className="flex-1 md:flex-none px-4 py-2 border border-border hover:bg-surface rounded-lg transition-colors">Edit</button>
                                <button className="flex-1 md:flex-none px-4 py-2 border border-danger/50 text-danger hover:bg-danger/10 rounded-lg transition-colors">Close</button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default JobManagement;
