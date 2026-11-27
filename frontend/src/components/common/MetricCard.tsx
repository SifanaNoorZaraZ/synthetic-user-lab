import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: string;
    positive: boolean;
  };
  accentColor?: 'violet' | 'cyan' | 'emerald' | 'amber' | 'gold';
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  trend,
  accentColor = 'gold',
}) => {
  return (
    <motion.div
      whileHover={{ y: -4, borderColor: 'rgba(212,175,55,0.45)' }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="group relative overflow-hidden rounded-2xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/70 via-espresso-950/80 to-espresso-900/60 p-6 backdrop-blur-xl transition-colors duration-300 shadow-sm hover:shadow-luxury cursor-default"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-mono tracking-widest text-gold-400/90 uppercase">{title}</p>
          <div className="mt-2.5 flex items-baseline gap-2">
            <motion.span
              className="text-3xl font-serif font-bold tracking-tight text-ivory-50"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            >
              {value}
            </motion.span>
            {trend && (
              <span
                className={`text-xs font-mono font-medium ${
                  trend.positive ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {trend.value}
              </span>
            )}
          </div>
          {subtitle && <p className="mt-1.5 text-xs text-ivory-300/70 font-sans">{subtitle}</p>}
        </div>
        {Icon && (
          <motion.div
            className="p-3 rounded-xl border border-gold-500/25 bg-gold-500/10 text-gold-300 shadow-sm"
            whileHover={{ rotate: 10, scale: 1.1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            <Icon className="w-4 h-4" />
          </motion.div>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-gold-500/30 to-transparent group-hover:via-gold-400/60 transition-all" />
    </motion.div>
  );
};
