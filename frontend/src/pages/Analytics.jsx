import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import api from '../api';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function Analytics() {
  const { shortCode } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get(`/urls/${shortCode}/analytics`)
      .then(({ data }) => { setData(data); setLoading(false); })
      .catch((err) => { setError(err.response?.data?.error || 'Failed to load'); setLoading(false); });
  }, [shortCode]);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-gray-400">Loading analytics...</div>;
  if (error) return (
    <div className="min-h-screen flex items-center justify-center flex-col gap-4">
      <p className="text-red-500">{error}</p>
      <Link to="/" className="text-indigo-600 hover:underline">← Back</Link>
    </div>
  );

  const { analytics } = data;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <nav className="bg-white shadow-sm px-6 py-4 flex justify-between items-center">
        <Link to="/" className="text-indigo-600 hover:underline text-sm">← Back to Dashboard</Link>
        <h1 className="text-lg font-bold text-indigo-600">📊 Link Analytics</h1>
      </nav>

      <main className="max-w-5xl mx-auto p-6">
        {/* Link Info */}
        <div className="bg-white p-5 rounded-xl shadow-sm mb-6">
          <p className="font-mono text-indigo-700 font-bold text-lg">{data.shortUrl}</p>
          <p className="text-sm text-gray-400 truncate mt-1">→ {data.originalUrl}</p>
          <div className="flex gap-4 mt-2 text-sm text-gray-500">
            <span>Created: {new Date(data.createdAt).toLocaleDateString()}</span>
            {data.expiresAt && <span className="text-orange-500">Expires: {new Date(data.expiresAt).toLocaleDateString()}</span>}
          </div>
        </div>

        {/* Total Clicks Card */}
        <div className="bg-white p-6 rounded-xl shadow-sm mb-6 text-center">
          <p className="text-5xl font-bold text-indigo-600">{data.totalClicks}</p>
          <p className="text-gray-500 mt-1">Total Clicks</p>
        </div>

        {data.totalClicks === 0 ? (
          <p className="text-center text-gray-400 py-12">No clicks yet. Share your link to see analytics here.</p>
        ) : (
          <>
            {/* Clicks Over Time */}
            {analytics.clicksByDate.length > 0 && (
              <div className="bg-white p-6 rounded-xl shadow-sm mb-6">
                <h2 className="font-semibold mb-4">Clicks Over Time</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={analytics.clicksByDate}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#6366f1" name="Clicks" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 mb-6">
              {/* Browsers */}
              {analytics.browsers.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h2 className="font-semibold mb-4">Browsers</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={analytics.browsers} dataKey="count" nameKey="name" cx="50%" cy="50%"
                        outerRadius={80} label={({ name, count }) => `${name} (${count})`}>
                        {analytics.browsers.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Devices */}
              {analytics.devices.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h2 className="font-semibold mb-4">Devices</h2>
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={analytics.devices} dataKey="count" nameKey="name" cx="50%" cy="50%"
                        outerRadius={80} label={({ name, count }) => `${name} (${count})`}>
                        {analytics.devices.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* OS */}
              {analytics.os.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h2 className="font-semibold mb-4">Operating Systems</h2>
                  <div className="space-y-2">
                    {analytics.os.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-sm py-1.5 border-b last:border-0">
                        <span className="text-gray-700">{item.name}</span>
                        <span className="text-indigo-600 font-medium">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Referrers */}
              {analytics.referrers.length > 0 && (
                <div className="bg-white p-6 rounded-xl shadow-sm">
                  <h2 className="font-semibold mb-4">Referrers</h2>
                  <div className="space-y-2">
                    {analytics.referrers.map((item, i) => (
                      <div key={i} className="flex justify-between items-center text-sm py-1.5 border-b last:border-0">
                        <span className="text-gray-700 truncate max-w-[200px]">{item.name}</span>
                        <span className="text-indigo-600 font-medium">{item.count}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
