import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { EventDetailModal } from '../components/EventDetailModal';
import { Calendar, Users, BookOpen, Image, Sparkles, Activity, Eye, MapPin, FileText, Trophy } from 'lucide-react';

export const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [events, setEvents] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [auditData, eventsData] = await Promise.all([
        api.get('/api/audit-logs/stats'),
        api.get('/api/events/admin/all')
      ]);
      setStats(auditData.stats);
      setLogs(auditData.recentLogs || []);
      setEvents(eventsData.events || []);
    } catch (err) {
      console.error('Failed to load dashboard stats:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-12 text-slate-500 font-medium">Loading Overview Statistics...</div>;
  }

  const statCards = [
    { label: 'Total Events', value: stats?.totalEvents || 0, icon: Calendar, color: 'bg-blue-50 text-blue-600' },
    { label: 'Published Events', value: stats?.publishedEvents || 0, icon: Sparkles, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Draft Events', value: stats?.draftEvents || 0, icon: Activity, color: 'bg-amber-50 text-amber-600' },
    { label: 'Active Committee', value: stats?.committeeMembers || 0, icon: Users, color: 'bg-purple-50 text-purple-600' },
    { label: 'Literary Pieces', value: stats?.literaryPieces || 0, icon: BookOpen, color: 'bg-rose-50 text-rose-600' },
    { label: 'Gallery Albums', value: stats?.galleryAlbums || 0, icon: Image, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Achievements', value: stats?.achievementsCount || 0, icon: Trophy, color: 'bg-yellow-50 text-yellow-600' }
  ];

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white border border-slate-200 rounded-lg p-5 shadow-sm flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">{card.label}</span>
                <span className="text-2xl font-black text-slate-900 mt-1 block">{card.value}</span>
              </div>
              <div className={`p-3 rounded-lg ${card.color}`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Conducted Events Overview Grid */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-500" />
              Conducted Events & Dossiers
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any event card to view its uploaded poster, summary, venue, and full details
            </p>
          </div>
          <span className="text-xs font-mono font-bold bg-slate-100 border border-slate-200 px-2.5 py-1 rounded text-slate-700">
            {events.length} Events Total
          </span>
        </div>

        {events.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">No events registered yet.</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {events.map((ev) => (
              <div
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className="group border border-slate-200 hover:border-slate-900 rounded-lg p-3 bg-slate-50/50 hover:bg-white transition-all cursor-pointer shadow-sm hover:shadow-md flex flex-col justify-between"
              >
                <div>
                  {/* Poster Thumbnail */}
                  <div className="relative w-full h-36 bg-slate-900 rounded border border-slate-200 overflow-hidden mb-3">
                    {ev.poster_url ? (
                      <img
                        src={ev.poster_url}
                        alt={ev.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 font-mono text-xs">
                        <FileText className="w-6 h-6 mb-1 opacity-60" />
                        <span>No Poster Uploaded</span>
                      </div>
                    )}
                    <span className="absolute top-2 left-2 px-2 py-0.5 bg-slate-900/90 text-white font-mono text-[10px] font-bold uppercase rounded border border-slate-700">
                      {ev.category}
                    </span>
                    <span
                      className={`absolute top-2 right-2 px-2 py-0.5 text-[10px] font-bold uppercase rounded border ${
                        ev.status === 'published'
                          ? 'bg-emerald-500 text-white border-emerald-600'
                          : 'bg-amber-500 text-white border-amber-600'
                      }`}
                    >
                      {ev.status}
                    </span>
                  </div>

                  <h4 className="font-serif font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-primary transition-colors">
                    {ev.title}
                  </h4>

                  <div className="flex items-center gap-3 text-[11px] font-mono text-slate-500 my-1.5">
                    <span>📅 {ev.date_start}</span>
                    <span className="truncate max-w-[120px]">📍 {ev.venue}</span>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {ev.short_description}
                  </p>
                </div>

                <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between text-[11px] font-bold text-slate-700 group-hover:text-slate-900">
                  <span className="flex items-center gap-1">
                    <Eye className="w-3.5 h-3.5 text-slate-500 group-hover:text-slate-900" /> View Poster & Dossier
                  </span>
                  <span className="font-mono text-xs text-slate-400">→</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Activity Logs Section */}
      <div className="bg-white border border-slate-200 rounded-lg p-6 shadow-sm">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-slate-500" />
            Recent Administrative Actions
          </h3>
          <span className="text-xs text-slate-500">Live Audit Trail</span>
        </div>

        {logs.length === 0 ? (
          <div className="text-center py-6 text-slate-400 text-xs">No recent administrative logs recorded.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase font-bold">
                  <th className="py-2.5 px-3">Timestamp</th>
                  <th className="py-2.5 px-3">User</th>
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Target Entity</th>
                  <th className="py-2.5 px-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-2.5 px-3 font-mono text-slate-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 font-bold text-slate-900">{log.user_name}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded font-mono font-semibold text-slate-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-600">{log.entity_type}</td>
                    <td className="py-2.5 px-3 text-slate-600 truncate max-w-xs">{log.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Event Detail Modal for Dashboard */}
      {selectedEvent && (
        <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
};
