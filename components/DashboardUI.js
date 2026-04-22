import { cn } from "@/utils/cn";

export function Card({ children, className, title, subtitle, ...props }) {
  return (
    <div 
      className={cn(
        "glass-card rounded-2xl p-6 hover-glow transition-all duration-300",
        className
      )} 
      {...props}
    >
      {(title || subtitle) && (
        <div className="mb-4">
          {title && <h3 className="text-lg font-semibold text-white">{title}</h3>}
          {subtitle && <p className="text-sm text-gray-500">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

export function StatusCard({ label, value, trend, trendValue, icon: Icon, color }) {
  const trendColor = trend === 'up' ? 'text-emerald-400' : 'text-rose-400';
  const bgColor = color || 'bg-indigo-500/10';
  const textColor = color ? color.replace('bg-', 'text-').replace('/10', '') : 'text-indigo-400';

  return (
    <div className="glass-card rounded-2xl p-5 hover-glow transition-all duration-300 relative overflow-hidden group">
      <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-full blur-3xl opacity-20 -mr-8 -mt-8", bgColor)} />
      
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">{label}</p>
          <h3 className="text-2xl font-bold text-white tracking-tight">{value}</h3>
          {(trend || trendValue) && (
            <div className="flex items-center gap-1.5 mt-2">
              <span className={cn("text-xs font-bold px-1.5 py-0.5 rounded bg-white/5", trendColor)}>
                {trend === 'up' ? '▲' : '▼'} {trendValue}
              </span>
              <span className="text-[10px] text-gray-500 font-medium">vs last period</span>
            </div>
          )}
        </div>
        <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110", bgColor)}>
          <Icon className={cn("w-5 h-5", textColor)} />
        </div>
      </div>
    </div>
  );
}
