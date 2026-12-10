import React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const FeatureImportanceSection = ({ importanceData }) => {
  // If no data or empty object, don't render
  if (!importanceData || Object.keys(importanceData).length === 0) {
    return null;
  }

  const formattedData = Object.entries(importanceData)
    .map(([name, value]) => ({
      name: name.replace(/_/g, ' '),
      value: typeof value === 'number' ? value : parseFloat(value) || 0
    }))
    .sort((a, b) => b.value - a.value);

  if (formattedData.length === 0) return null;

  return (
    <motion.section
      aria-label="Feature importance"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      className="border-t border-charcoal-50/10 pt-16"
    >
      <div className="mb-10 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
        <div className="md:col-span-6">
          <p className="eyebrow mb-4 flex items-center gap-4"><span className="font-serif text-xl normal-case italic tracking-normal text-wine-400">V</span> What the model listens to</p>
          <h3 className="font-serif text-5xl text-charcoal-50">Feature <span className="italic">importance</span></h3>
        </div>
        <p className="text-sm leading-relaxed text-charcoal-400 md:col-span-5 md:col-start-8">
          Which chemical markers carry the most weight in the trained model overall.
        </p>
      </div>

      <div className="h-[420px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={formattedData} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
            <XAxis type="number" hide />
            <YAxis
              dataKey="name"
              type="category"
              tick={{ fill: '#a99a83', fontSize: 12, fontFamily: 'Inter, sans-serif' }}
              width={150}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: 'rgba(242,234,221,0.04)' }}
              contentStyle={{
                backgroundColor: '#140d0f',
                border: '1px solid rgba(242,234,221,0.12)',
                borderRadius: '6px',
                color: '#f2eadd',
                fontFamily: 'Inter, sans-serif',
              }}
              itemStyle={{ color: '#d46a7e' }}
              formatter={(value) => [`${(value * 100).toFixed(1)}%`, 'Weight']}
            />
            <Bar dataKey="value" radius={[0, 2, 2, 0]} barSize={14}>
              {formattedData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === 0 ? '#b8304b' : index < 3 ? '#74172c' : '#3d3731'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-8 border-t border-charcoal-50/10 pt-8 text-sm leading-relaxed text-charcoal-400 md:grid-cols-2">
        <p>
          <strong className="font-serif text-xl font-normal italic text-charcoal-50">{formattedData[0].name}</strong> has the highest overall importance in this trained model.
        </p>
        <p>
          These values describe the model overall. They do not explain how each reading affected this individual prediction or prove cause and effect.
        </p>
      </div>
    </motion.section>
  );
};

export default FeatureImportanceSection;
