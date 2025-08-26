import React from 'react';
import { Link } from 'react-router-dom';
import GradientCard from './Gradientcard.jsx';

export default function StatCard({ icon: Icon, title, value, color, link, subtitle }) {
  const CardComponent = link ? Link : 'div';
  
  return (
    <CardComponent to={link} className={link ? "block" : ""}>
      <GradientCard className="p-4 sm:p-6 h-full cursor-pointer">
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${color} shadow-lg`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium truncate">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white truncate">{value}</p>
            {subtitle && <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{subtitle}</p>}
          </div>
        </div>
      </GradientCard>
    </CardComponent>
  );
}