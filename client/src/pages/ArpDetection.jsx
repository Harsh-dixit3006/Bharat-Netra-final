import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';

const ArpDetection = () => {
  const [data, setData] = useState({ alerts: [], is_under_attack: false });
  const [loading, setLoading] = useState(true);

  const fetchAlerts = async () => {
    try {
      // With proxy, /api/security/arp-alerts routes to backend port 4000
      const response = await axios.get('/api/security/arp-alerts');
      setData(response.data);
      setLoading(false);
    } catch (error) {
      console.error("Failed to fetch ARP alerts:", error);
      toast.error("Error fetching data from IDS service");
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 2000); // Polling every 2s
    return () => clearInterval(interval);
  }, []);

  const { alerts, is_under_attack } = data;

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8 font-sans">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header Section */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-700">
          <div>
            <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-teal-400">
              ARP Spoofing IDS
            </h1>
            <p className="text-gray-400 mt-2">Real-time monitoring of local network cache poisoning</p>
          </div>
          <div className="mt-4 md:mt-0 flex items-center space-x-4">
            <span className="text-lg font-medium text-gray-300">System Status:</span>
            {is_under_attack ? (
              <div className="px-5 py-2 rounded-full bg-red-500/20 text-red-500 border border-red-500/50 flex items-center shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 mr-2 shadow-[0_0_8px_rgba(239,68,68,1)]"></span>
                Under Attack
              </div>
            ) : (
              <div className="px-5 py-2 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 flex items-center">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 mr-2"></span>
                Safe
              </div>
            )}
          </div>
        </div>

        {/* Analytics/Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-md transform hover:scale-105 transition duration-300">
            <div className="text-gray-400text-sm font-semibold tracking-wide uppercase">Total Alerts</div>
            <div className="text-4xl font-bold text-white mt-2">{alerts.length}</div>
          </div>
          <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-md transform hover:scale-105 transition duration-300">
            <div className="text-gray-400 text-sm font-semibold tracking-wide uppercase">High Severity</div>
            <div className="text-4xl font-bold text-red-400 mt-2">
              {alerts.filter(a => a.severity === "HIGH").length}
            </div>
          </div>
          <div className="bg-gray-800 p-6 rounded-2xl border border-gray-700 shadow-md transform hover:scale-105 transition duration-300">
            <div className="text-gray-400 text-sm font-semibold tracking-wide uppercase">Medium Severity</div>
            <div className="text-4xl font-bold text-yellow-400 mt-2">
              {alerts.filter(a => a.severity === "MEDIUM").length}
            </div>
          </div>
        </div>

        {/* Alerts Table */}
        <div className="bg-gray-800 rounded-2xl border border-gray-700 shadow-xl overflow-hidden">
          <div className="px-6 py-5 border-b border-gray-700 bg-gray-800/50 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-200">Alert History</h2>
            {loading && <div className="text-sm text-blue-400 animate-pulse">Connecting...</div>}
          </div>
          <div className="overflow-x-auto">
            {alerts.length === 0 ? (
              <div className="p-10 text-center text-gray-400">
                <svg className="w-16 h-16 mx-auto mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <p className="text-lg">No malicious ARP broadcasts detected.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-900/50 text-gray-400 text-sm tracking-wider uppercase">
                    <th className="px-6 py-4 font-medium">Timestamp</th>
                    <th className="px-6 py-4 font-medium">IP Addr</th>
                    <th className="px-6 py-4 font-medium">Original MAC</th>
                    <th className="px-6 py-4 font-medium">Fake MAC</th>
                    <th className="px-6 py-4 font-medium">Real MAC</th>
                    <th className="px-6 py-4 font-medium text-center">Severity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-700">
                  {/* Reverse array to show newest first */}
                  {[...alerts].reverse().map((alert, idx) => (
                    <tr key={idx} className="hover:bg-gray-700/50 transition duration-150">
                      <td className="px-6 py-4 text-sm text-gray-300">{alert.time_str}</td>
                      <td className="px-6 py-4 font-mono text-sm text-blue-400">{alert.ip}</td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-400">{alert.original_mac}</td>
                      <td className="px-6 py-4 font-mono text-xs text-red-400">{alert.fake_mac}</td>
                      <td className="px-6 py-4 font-mono text-xs text-emerald-400">{alert.real_mac || 'N/A'}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded text-xs font-bold uppercase ${
                          alert.severity === 'HIGH' ? 'bg-red-500/20 text-red-500 border border-red-500/30' :
                          alert.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                          'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                        }`}>
                          {alert.severity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArpDetection;
