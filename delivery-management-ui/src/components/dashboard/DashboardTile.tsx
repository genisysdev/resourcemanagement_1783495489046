import { LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardTileProps {
  icon: LucideIcon;
  title: string;
  value: number;
  className?: string;
  iconClassName?: string;
  bgClassName?: string;
  onClick?: () => void;
  isClickable?: boolean;
  extraIcon?: LucideIcon;
}

export function DashboardTile({ 
  icon: Icon, 
  title, 
  value, 
  className,
  iconClassName,
  bgClassName = "bg-primary/10",
  onClick,
  isClickable = false,
  extraIcon: ExtraIcon,
}: Readonly<DashboardTileProps>) {
  return (
    <div 
      onClick={isClickable ? onClick : undefined}
      className={cn(
        "group relative overflow-hidden rounded-lg border",
        "transition-all duration-200 ease-in-out",
        isClickable ? "hover:shadow-lg hover:scale-[1.02]" : "",
        "before:absolute before:inset-0 before:-translate-x-full",
        "before:animate-[shimmer_2s_infinite]",
        "before:bg-gradient-to-r",
        "before:from-transparent before:via-white/10 before:to-transparent",
        "h-[140px] w-full",
        bgClassName,
        className,
        isClickable? "cursor-pointer" : "cursor-default"
      )}
    >
      <div className="flex flex-col h-full p-2">
        <div className="flex items-center gap-3 mb-auto">
          <div className={cn(
            "rounded-xl p-2 bg-white/10 backdrop-blur-sm",
            "transition-all duration-200",
            isClickable ? "group-hover:scale-110 group-hover:shadow-md" : "",
          )}>
            <Icon className={cn("h-5 w-5", iconClassName)} />
          </div>
          <p className="text-sm font-medium text-white/80">{title}</p>
        </div>
        <div className="space-y-2">
          <div className="space-y-1 flex items-center justify-between">
            <h3 className="text-2xl font-bold tracking-tight text-white">
              {typeof value === "number" && title.toLowerCase().includes("utilization")
                ? `${value}%`
                : value}
            </h3>
            {ExtraIcon && iconClassName && (
              <div
                className={cn(
                  "rounded-xl p-2 bg-white/10 backdrop-blur-sm",
                  "transition-all duration-200",
                  isClickable ? "group-hover:scale-110 group-hover:shadow-md" : ""
                )}
              >
                <ExtraIcon className={cn("h-5 w-5", iconClassName)} />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}