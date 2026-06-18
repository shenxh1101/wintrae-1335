export const formatDistance = (km: number): string => {
  if (km >= 100) return km.toFixed(0);
  if (km >= 10) return km.toFixed(1);
  return km.toFixed(2);
};

export const formatDuration = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = seconds % 60;
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

export const formatDurationShort = (seconds: number): string => {
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours > 0) {
    return `${hours}h${mins > 0 ? `${mins}m` : ''}`;
  }
  return `${mins}m`;
};

export const formatSpeed = (kmh: number): string => {
  return kmh.toFixed(1);
};

export const formatCalories = (kcal: number): string => {
  if (kcal >= 1000) return (kcal / 1000).toFixed(1) + 'k';
  return kcal.toFixed(0);
};

export const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  return `${date.getMonth() + 1}/${date.getDate()}`;
};

export const formatDateFull = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
};

export const calculateDaysUntil = (targetDate: string): number => {
  const target = new Date(targetDate);
  const now = new Date();
  const diff = target.getTime() - now.getTime();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

export const addMonths = (dateStr: string, months: number): string => {
  const date = new Date(dateStr);
  date.setMonth(date.getMonth() + months);
  return date.toISOString();
};

export const getDifficultyLabel = (level: number): string => {
  const labels = ['休闲', '轻松', '中等', '挑战', '极限'];
  return labels[Math.min(level, 4)] || '中等';
};

export const getDifficultyColor = (level: number): string => {
  const colors = ['#22C55E', '#84CC16', '#F59E0B', '#F97316', '#EF4444'];
  return colors[Math.min(level, 4)] || '#F59E0B';
};
