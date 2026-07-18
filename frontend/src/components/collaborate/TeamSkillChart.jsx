import React, { useMemo } from 'react';
import { Radar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

const CATEGORIES = {
  Programming: ['Python', 'Java', 'JavaScript', 'C/C++'],
  'Web Dev': ['React', 'Node.js'],
  Backend: ['Flask'],
  'AI/ML': ['ML', 'Deep Learning'],
  Database: ['MongoDB', 'MySQL'],
  DevOps: ['Git', 'Docker', 'AWS'],
};

function avg(arr) {
  if (!arr.length) return 0;
  return arr.reduce((a, b) => a + b, 0) / arr.length;
}

export default function TeamSkillChart({ members }) {
  const data = useMemo(() => {
    const labels = Object.keys(CATEGORIES);
    const scores = labels.map(cat => {
      const skills = CATEGORIES[cat];
      const allVals = members.flatMap(m =>
        skills.map(s => (m.technicalSkills?.[s] || 0))
      );
      return parseFloat(avg(allVals).toFixed(2));
    });

    return {
      labels,
      datasets: [
        {
          label: 'Team Skills',
          data: scores,
          backgroundColor: 'rgba(59,130,246,0.15)',
          borderColor: '#3b82f6',
          borderWidth: 2,
          pointBackgroundColor: '#60a5fa',
          pointBorderColor: '#fff',
          pointRadius: 5,
          fill: true,
        },
      ],
    };
  }, [members]);

  const options = {
    responsive: true,
    scales: {
      r: {
        min: 0,
        max: 5,
        ticks: {
          stepSize: 1,
          color: 'rgba(255,255,255,0.3)',
          backdropColor: 'transparent',
          font: { size: 10 },
        },
        grid: { color: 'rgba(255,255,255,0.1)' },
        angleLines: { color: 'rgba(255,255,255,0.1)' },
        pointLabels: {
          color: 'rgba(255,255,255,0.7)',
          font: { size: 12, weight: '600' },
        },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15,23,42,0.95)',
        borderColor: 'rgba(59,130,246,0.3)',
        borderWidth: 1,
        titleColor: '#fff',
        bodyColor: 'rgba(255,255,255,0.7)',
        callbacks: {
          label: ctx => `Avg: ${ctx.parsed.r} / 5`,
        },
      },
    },
  };

  return <Radar data={data} options={options} />;
}
