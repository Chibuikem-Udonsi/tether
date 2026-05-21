const tagStyles = {
  project: { bg: 'var(--tag-project-bg)', color: 'var(--tag-project-text)' },
  study:   { bg: 'var(--tag-study-bg)',   color: 'var(--tag-study-text)'   },
  errand:  { bg: 'var(--tag-errand-bg)',  color: 'var(--tag-errand-text)'  },
  family:  { bg: 'var(--tag-family-bg)',  color: 'var(--tag-family-text)'  },
  media:   { bg: 'var(--tag-media-bg)',   color: 'var(--tag-media-text)'   },
};

export default function Tag({ label }) {
  if (!label) return null;
  
  const normLabel = label.toLowerCase();
  const style = tagStyles[normLabel] || { bg: 'var(--border-subtle)', color: 'var(--text-secondary)' };

  return (
    <span 
      className={`tag tag-${normLabel}`} 
      style={{ backgroundColor: style.bg, color: style.color }}
    >
      {normLabel}
    </span>
  );
}
