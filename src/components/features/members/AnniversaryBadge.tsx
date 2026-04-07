import { Badge, type BadgeProps } from '@/components/ui/data-display';

interface AnniversaryBadgeProps extends Omit<BadgeProps, 'variant' | 'children'> {
  sobrietyDate: string;
}

const getTimeDisplay = (dateStr: string): string => {
  if (dateStr.startsWith('0000')) {
    return 'Aniversario';
  }
  const start = new Date(dateStr);
  const now = new Date();
  const diff = new Date(now.getTime() - start.getTime());
  const years = diff.getUTCFullYear() - 1970;
  return years > 0 ? `${years} Años` : 'Reciente';
};

const getTimeVariant = (dateStr: string): BadgeProps['variant'] => {
  if (dateStr.startsWith('0000')) {
    return 'default';
  }
  return 'info';
};

export function AnniversaryBadge({ sobrietyDate, className, ...props }: AnniversaryBadgeProps) {
  const display = getTimeDisplay(sobrietyDate);
  const variant = getTimeVariant(sobrietyDate);

  return (
    <Badge variant={variant} className={className} {...props}>
      {display}
    </Badge>
  );
}