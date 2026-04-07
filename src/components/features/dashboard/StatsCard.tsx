import { Card } from '@/components/ui/data-display';

interface StatsCardProps {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  variant?: 'default' | 'highlight';
  suffix?: string;
  className?: string;
}

export function StatsCard({ 
  icon, 
  label, 
  value, 
  variant = 'default',
  suffix,
  className 
}: StatsCardProps) {
  const iconBgColors = {
    default: 'bg-blue-50 dark:bg-blue-900/20 text-primary',
    highlight: 'bg-amber-50 dark:bg-amber-900/20 text-amber-600 dark:text-amber-500',
  };

  return (
    <Card className={className}>
      <Card.Header>
        <div className="flex justify-between items-start">
          <div className={`p-2 rounded-lg ${iconBgColors[variant]}`}>
            {icon}
          </div>
          {variant === 'highlight' && (
            <span className="flex items-center text-xs font-medium text-amber-600 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400 px-2 py-1 rounded-full">
              Este Mes
            </span>
          )}
        </div>
      </Card.Header>
      <Card.Content>
        <p className="text-slate-500 dark:text-slate-400 text-sm font-medium mb-1">{label}</p>
        <p className="text-slate-900 dark:text-white text-3xl font-bold tracking-tight">
          {value}{suffix && <span className="text-lg ml-1">{suffix}</span>}
        </p>
      </Card.Content>
    </Card>
  );
}