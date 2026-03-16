const StatusBadge = ({ status }) => {
    const config = {
        'applied': { color: 'text-text-primary bg-surface border-border', label: 'Applied' },
        'pending': { color: 'text-text-muted bg-surface border-border', label: 'Pending' },
        'in_progress': { color: 'text-accent bg-accent/10 border-accent/30', label: 'In Progress' },
        'evaluated': { color: 'text-success bg-success/10 border-success/30', label: 'Evaluated' },
        'accepted': { color: 'text-success bg-success/10 border-success/30', label: 'Accepted' },
        'rejected': { color: 'text-danger bg-danger/10 border-danger/30', label: 'Rejected' },
        'Strong Hire': { color: 'text-success bg-success/10 border-success/30', label: 'Strong Hire' },
        'Hire': { color: 'text-accent bg-accent/10 border-accent/30', label: 'Hire' },
        'Maybe': { color: 'text-accent2 bg-accent2/10 border-accent2/30', label: 'Maybe' },
        'No Hire': { color: 'text-danger bg-danger/10 border-danger/30', label: 'No Hire' },
    };

    const style = config[status] || { color: 'text-text-muted bg-surface border-border', label: status };

    return (
        <span className={`px-2.5 py-1 text-xs font-semibold rounded-full border ${style.color} whitespace-nowrap`}>
            {style.label}
        </span>
    );
};

export default StatusBadge;
