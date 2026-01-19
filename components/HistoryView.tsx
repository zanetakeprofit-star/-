
import React, { useMemo } from 'react';
import { Session, FOCUS_LEVEL_MAP, FocusLevel } from '../types';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie
} from 'recharts';

interface HistoryViewProps {
  sessions: Session[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ sessions }) => {
  const stats = useMemo(() => {
    const focusSessions = sessions.filter(s => s.type === 'focus' && s.completed);
    const totalFocusMinutes = focusSessions.reduce((acc, s) => acc + s.durationMinutes, 0);
    const avgScore = focusSessions.length > 0 
      ? focusSessions.reduce((acc, s) => acc + (s.focusLevel ? FOCUS_LEVEL_MAP[s.focusLevel].score : 0), 0) / focusSessions.length
      : 0;

    // Group by day for chart
    const dailyData: Record<string, number> = {};
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
    }).reverse();

    last7Days.forEach(day => dailyData[day] = 0);
    
    focusSessions.forEach(s => {
      const day = new Date(s.startTime).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
      if (dailyData[day] !== undefined) {
        dailyData[day] += s.durationMinutes;
      }
    });

    const chartData = Object.entries(dailyData).map(([name, minutes]) => ({ name, minutes }));

    // Pie data for focus levels
    const levelCounts: Record<FocusLevel, number> = { A: 0, B: 0, C: 0, D: 0 };
    focusSessions.forEach(s => {
      if (s.focusLevel) levelCounts[s.focusLevel]++;
    });

    const pieData = (Object.keys(FOCUS_LEVEL_MAP) as FocusLevel[]).map(l => ({
      name: FOCUS_LEVEL_MAP[l].label,
      value: levelCounts[l],
      color: l === 'A' ? '#22c55e' : l === 'B' ? '#3b82f6' : l === 'C' ? '#eab308' : '#ef4444'
    })).filter(d => d.value > 0);

    return { totalFocusMinutes, avgScore, chartData, pieData, focusSessions };
  }, [sessions]);

  const exportData = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Date,Goal,Duration,Level,Score\n"
      + sessions.map(s => {
          const date = new Date(s.startTime).toLocaleString();
          const score = s.focusLevel ? FOCUS_LEVEL_MAP[s.focusLevel].score : 0;
          return `${date},"${s.goal}",${s.durationMinutes},${s.focusLevel || ''},${score}`;
        }).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "focus_history.csv");
    document.body.appendChild(link);
    link.click();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold">专注成就</h2>
          <p className="text-gray-400">持续追踪你的高效时刻</p>
        </div>
        <button 
          onClick={exportData}
          className="px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold hover:bg-gray-50 flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
          导出数据
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="apple-card p-6">
          <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">累计专注时长</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-indigo-600">{Math.floor(stats.totalFocusMinutes / 60)}</span>
            <span className="text-lg text-gray-500 font-medium">小时</span>
            <span className="text-4xl font-bold text-indigo-600 ml-2">{stats.totalFocusMinutes % 60}</span>
            <span className="text-lg text-gray-500 font-medium">分钟</span>
          </div>
        </div>
        <div className="apple-card p-6">
          <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">平均专注分</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-blue-500">{stats.avgScore.toFixed(1)}</span>
            <span className="text-lg text-gray-500 font-medium">/ 100</span>
          </div>
        </div>
        <div className="apple-card p-6">
          <p className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-2">完成番茄钟</p>
          <div className="flex items-baseline gap-1">
            <span className="text-4xl font-bold text-green-500">{stats.focusSessions.length}</span>
            <span className="text-lg text-gray-500 font-medium">个</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="apple-card p-6 h-[400px]">
          <h3 className="text-lg font-bold mb-6">近7日专注趋势 (分钟)</h3>
          <ResponsiveContainer width="100%" height="80%">
            <BarChart data={stats.chartData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis hide />
              <Tooltip 
                cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
              <Bar dataKey="minutes" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="apple-card p-6 h-[400px]">
          <h3 className="text-lg font-bold mb-6">状态分布</h3>
          <ResponsiveContainer width="100%" height="80%">
            <PieChart>
              <Pie
                data={stats.pieData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={8}
                dataKey="value"
              >
                {stats.pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="apple-card overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b border-gray-100">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">时间</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">目标</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase">状态</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-400 uppercase text-right">时长</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {stats.focusSessions.slice(0, 10).map((s) => (
              <tr key={s.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4 text-sm text-gray-500">
                  {new Date(s.startTime).toLocaleDateString()} {new Date(s.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </td>
                <td className="px-6 py-4 text-sm font-medium">
                  {s.goal || '未设定目标'}
                </td>
                <td className="px-6 py-4">
                  {s.focusLevel ? (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium text-white ${FOCUS_LEVEL_MAP[s.focusLevel].color}`}>
                      {FOCUS_LEVEL_MAP[s.focusLevel].label}
                    </span>
                  ) : (
                    <span className="text-xs text-gray-300">未评估</span>
                  )}
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 text-right">
                  {s.durationMinutes}m
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {stats.focusSessions.length === 0 && (
          <div className="py-20 text-center text-gray-400">
            尚无专注记录，快开始你的第一个番茄钟吧！
          </div>
        )}
      </div>
    </div>
  );
};

export default HistoryView;
