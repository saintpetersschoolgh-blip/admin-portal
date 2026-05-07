import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Analytics() {
  const [smsStats, setSmsStats] = useState({ total: 0, delivered: 0, failed: 0 });
  const [dailySignIns, setDailySignIns] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [smsRes, dailyRes, activityRes] = await Promise.all([
          api.get('/api/analytics/sms-stats').catch(() => null),
          api.get('/api/analytics/daily-signins').catch(() => null),
          api.get('/api/analytics/recent-activity').catch(() => null),
        ]);

        if (smsRes?.data?.data) {
          setSmsStats(smsRes.data.data);
        }
        if (dailyRes?.data?.data) {
          setDailySignIns(dailyRes.data.data);
        }
        if (activityRes?.data?.data) {
          setActivity(activityRes.data.data);
        }
      } catch {
        // keep defaults on error
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const maxCount = dailySignIns.length > 0 ? Math.max(...dailySignIns.map((d) => d.count), 1) : 1;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Platform usage insights and activity</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sign-ins bar chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-6">Sign-ins This Week</h2>
          {dailySignIns.length === 0 ? (
            <div className="flex items-center justify-center h-48 text-sm text-gray-400">
              No sign-in data yet
            </div>
          ) : (
            <div className="flex items-end gap-3 h-48">
              {dailySignIns.map(({ day, count }) => (
                <div key={day} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xs font-medium text-gray-600">{count}</span>
                  <div
                    className="w-full bg-[#4f46e5] rounded-t-md transition-all duration-500"
                    style={{ height: `${(count / maxCount) * 100}%` }}
                  />
                  <span className="text-xs text-gray-500">{day}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SMS Usage */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
          <h2 className="text-sm font-semibold text-gray-900 mb-6">SMS Usage Summary</h2>
          <div className="space-y-5">
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Total Sent</span>
                <span className="font-semibold text-gray-900">{smsStats.total.toLocaleString()}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-[#4f46e5] rounded-full" style={{ width: '100%' }} />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Delivered</span>
                <span className="font-semibold text-emerald-700">{smsStats.delivered.toLocaleString()}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: smsStats.total > 0 ? `${(smsStats.delivered / smsStats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Failed</span>
                <span className="font-semibold text-red-700">{smsStats.failed.toLocaleString()}</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-red-500 rounded-full"
                  style={{ width: smsStats.total > 0 ? `${(smsStats.failed / smsStats.total) * 100}%` : '0%' }}
                />
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Delivery rate:{' '}
              <span className="font-semibold text-emerald-700">
                {smsStats.total > 0 ? ((smsStats.delivered / smsStats.total) * 100).toFixed(1) : '0.0'}%
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-sm font-semibold text-gray-900 mb-4">Recent Activity</h2>
        {activity.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">No activity recorded yet</p>
        ) : (
          <div className="divide-y divide-gray-50">
            {activity.map((item, i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-2 rounded-full bg-[#4f46e5]" />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.action}</p>
                    <p className="text-xs text-gray-500">{item.detail}</p>
                  </div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{item.time}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
