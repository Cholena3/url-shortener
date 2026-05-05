import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';

export default function Home() {
  const [url, setUrl] = useState('');
  const [alias, setAlias] = useState('');
  const [expiresIn, setExpiresIn] = useState('');
  const [result, setResult] = useState(null);
  const [urls, setUrls] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');

  useEffect(() => {
    fetchUrls();
  }, [page]);

  const fetchUrls = async () => {
    try {
      const { data } = await api.get(`/urls?page=${page}&limit=10`);
      setUrls(data.urls);
      setTotalPages(data.totalPages);
    } catch {
      // silent
    }
  };

  const handleShorten = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.post('/urls/shorten', {
        originalUrl: url,
        customAlias: alias || undefined,
        expiresIn: expiresIn || undefined,
      });
      setResult(data);
      setUrl('');
      setAlias('');
      setExpiresIn('');
      fetchUrls();
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text, id) => {
    navigator.clipboard.writeText(text);
    setCopied(id);
    setTimeout(() => setCopied(''), 2000);
  };

  const handleDelete = async (shortCode) => {
    if (!window.confirm('Delete this link?')) return;
    try {
      await api.delete(`/urls/${shortCode}`);
      fetchUrls();
    } catch {
      setError('Failed to delete');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <nav className="bg-white shadow-sm px-6 py-4">
        <h1 className="text-2xl font-bold text-indigo-600 text-center">✂️ Snip — URL Shortener</h1>
      </nav>

      <main className="max-w-3xl mx-auto p-6">
        {/* Shorten Form */}
        <div className="bg-white p-6 rounded-2xl shadow-sm mb-8">
          <form onSubmit={handleShorten} className="space-y-4">
            <input
              type="url" required placeholder="Paste your long URL here..."
              className="w-full px-4 py-3 border-2 border-indigo-100 rounded-xl focus:border-indigo-400 outline-none text-lg"
              value={url} onChange={(e) => setUrl(e.target.value)}
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text" placeholder="Custom alias (optional)"
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none text-sm"
                value={alias} onChange={(e) => setAlias(e.target.value.replace(/[^a-zA-Z0-9-]/g, ''))}
                maxLength={20}
              />
              <select
                className="px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-400 outline-none text-sm text-gray-600"
                value={expiresIn} onChange={(e) => setExpiresIn(e.target.value)}
              >
                <option value="">Never expires</option>
                <option value="1">1 hour</option>
                <option value="24">24 hours</option>
                <option value="168">7 days</option>
                <option value="720">30 days</option>
              </select>
            </div>
            <button
              type="submit" disabled={loading}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl hover:bg-indigo-700 transition font-medium text-lg disabled:opacity-50"
            >
              {loading ? 'Shortening...' : 'Shorten URL'}
            </button>
          </form>

          {error && <p className="mt-3 text-red-500 text-sm text-center">{error}</p>}

          {/* Result */}
          {result && (
            <div className="mt-6 bg-indigo-50 p-5 rounded-xl">
              <div className="flex items-center justify-between mb-3">
                <a href={result.shortUrl} target="_blank" rel="noreferrer"
                  className="text-indigo-700 font-mono text-lg font-bold hover:underline break-all">
                  {result.shortUrl}
                </a>
                <button
                  onClick={() => handleCopy(result.shortUrl, 'result')}
                  className="ml-3 bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-sm hover:bg-indigo-700 transition shrink-0"
                >
                  {copied === 'result' ? '✓ Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-sm text-gray-500 truncate">→ {result.originalUrl}</p>
              {result.expiresAt && (
                <p className="text-xs text-orange-500 mt-1">Expires: {new Date(result.expiresAt).toLocaleString()}</p>
              )}
              {result.qrCode && (
                <div className="mt-4 text-center">
                  <img src={result.qrCode} alt="QR Code" className="mx-auto w-40 h-40" />
                  <p className="text-xs text-gray-400 mt-1">Scan to visit</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* URL List */}
        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-gray-700">Your Links</h2>
          {urls.length === 0 && (
            <p className="text-gray-400 text-center py-8">No links yet. Shorten one above.</p>
          )}
          {urls.map((u) => (
            <div key={u._id} className="bg-white rounded-xl shadow-sm p-4 hover:shadow-md transition">
              <div className="flex items-center justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <a href={u.shortUrl} target="_blank" rel="noreferrer"
                      className="text-indigo-600 font-mono font-medium hover:underline">
                      {u.shortUrl}
                    </a>
                    <button
                      onClick={() => handleCopy(u.shortUrl, u._id)}
                      className="text-xs bg-gray-100 px-2 py-0.5 rounded hover:bg-gray-200 transition"
                    >
                      {copied === u._id ? '✓' : '📋'}
                    </button>
                  </div>
                  <p className="text-sm text-gray-400 truncate mt-1">{u.originalUrl}</p>
                  <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                    <span>{u.clickCount} clicks</span>
                    <span>{new Date(u.createdAt).toLocaleDateString()}</span>
                    {u.expiresAt && <span className="text-orange-400">expires {new Date(u.expiresAt).toLocaleDateString()}</span>}
                    {u.customAlias && <span className="bg-purple-100 text-purple-600 px-1.5 py-0.5 rounded">custom</span>}
                  </div>
                </div>
                <div className="flex items-center gap-2 ml-4">
                  <Link to={`/analytics/${u.shortCode}`}
                    className="text-sm bg-indigo-50 text-indigo-600 px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition">
                    📊 Stats
                  </Link>
                  <button onClick={() => handleDelete(u.shortCode)}
                    className="text-sm text-red-400 hover:text-red-600 hover:bg-red-50 p-1.5 rounded-lg transition">
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 pt-4">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1 rounded-lg bg-gray-100 text-sm disabled:opacity-40 hover:bg-gray-200"
              >
                ← Prev
              </button>
              <span className="px-3 py-1 text-sm text-gray-500">
                {page} / {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                disabled={page === totalPages}
                className="px-3 py-1 rounded-lg bg-gray-100 text-sm disabled:opacity-40 hover:bg-gray-200"
              >
                Next →
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
