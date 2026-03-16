const SkillChip = ({ skill, type = "default", onRemove = null }) => {
    const colors = {
        default: "bg-surface border-border text-text-primary",
        success: "bg-success/10 border-success/30 text-success",
        accent: "bg-accent/10 border-accent/30 text-accent",
        danger: "bg-danger/10 border-danger/30 text-danger",
        warning: "bg-accent2/10 border-accent2/30 text-accent2"
    };

    return (
        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-sm font-medium ${colors[type]}`}>
            {skill}
            {onRemove && (
                <button
                    onClick={() => onRemove(skill)}
                    className="ml-1 hover:text-white transition-colors"
                >
                    &times;
                </button>
            )}
        </span>
    );
};

export default SkillChip;
