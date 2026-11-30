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
      whileHover={{ y: -4, borderColor: 'rgba(214,180,119,0.45)' }}
      transition={{ type: 'spring', stiffness: 260, damping: 20 }}
      className="group relative overflow-hidden rounded-2xl border border-[#543D34]/70 bg-[#34231F] p-6 backdrop-blur-xl transition-all duration-300 shadow-sm hover:shadow-lg hover:shadow-[#211511]/50 cursor-default"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] font-mono tracking-widest text-[#D6B477] uppercase font-semibold">{title}</p>
          <div className="mt-2.5 flex items-baseline gap-2">
            <motion.span
              className="text-3xl font-serif font-bold tracking-tight text-[#F5EBDD]"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18 }}
            >
              {value}
            </motion.span>
            {trend && (
              <span
                className={`text-xs font-mono font-medium ${
                  trend.positive ? 'text-[#D6B477]' : 'text-[#C97A8B]'
                }`}
              >
                {trend.value}
              </span>
            )}
          </div>
          {subtitle && <p className="mt-1.5 text-xs text-[#C6B8AA] font-sans">{subtitle}</p>}
        </div>
        {Icon && (
          <motion.div
            className="p-3 rounded-xl border border-[#543D34] bg-[#40302A] text-[#D6B477] shadow-inner"
            whileHover={{ rotate: 8, scale: 1.08 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            <Icon className="w-4 h-4" />
          </motion.div>
        )}
      </div>
      <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-[#D6B477]/30 to-transparent group-hover:via-[#D6B477]/60 transition-all" />
    </motion.div>
  );
};
