export const LEVELS = { learning: 'Learning', working: 'Working knowledge', proficient: 'Proficient', advanced: 'Advanced' };
export const monthYear = (d) => (d ? new Date(d + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }) : '');
