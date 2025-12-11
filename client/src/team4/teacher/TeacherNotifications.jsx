import React, { useState, useEffect } from 'react';
import { notificationAPI } from '../services/usedAPI.js';
import { formatDate } from './utils';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await notificationAPI.getNotifications();
      
      // Transform API data to match component needs
      const notifsList = (data.items || []).map(notif => ({
        id: notif.id,
        title: notif.title || 'Мэдэгдэл',
        message: notif.message || notif.content || '',
        time: notif.created_at || new Date().toISOString(),
        read: notif.is_read || false,
        type: notif.type || 'system' // system, course, assignment, etc.
      }));

      setNotifications(notifsList);
    } catch (err) {
      console.error('Error loading notifications:', err);
      setError(err.message || 'Мэдэгдэл ачааллахад алдаа гарлаа');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleRead = async (id, currentReadStatus) => {
    try {
      if (!currentReadStatus) {
        await notificationAPI.markAsRead(id);
      }
      
      setNotifications(prev => prev.map(n =>
        n.id === id ? { ...n, read: !currentReadStatus } : n
      ));
    } catch (err) {
      console.error('Error toggling notification read status:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationAPI.markAllAsRead();
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch (err) {
      console.error('Error marking all as read:', err);
      alert('Бүх мэдэгдлийг уншсан гэж тэмдэглэхэд алдаа гарлаа');
    }
  };

  const handleDeleteNotification = async (id) => {
    if (!confirm('Та энэ мэдэгдлийг устгахдаа итгэлтэй байна уу?')) return;

    try {
      await notificationAPI.deleteNotification(id);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error('Error deleting notification:', err);
      alert('Мэдэгдэл устгахад алдаа гарлаа');
    }
  };

  // Filter notifications based on active tab
  const filteredNotifs = notifications
    .filter(n => {
      if (activeTab === 'all') return true;
      if (activeTab === 'unread') return !n.read;
      return n.type === activeTab;
    })
    .sort((a, b) => new Date(b.time) - new Date(a.time));

  const unreadCount = notifications.filter(n => !n.read).length;
  const systemCount = notifications.filter(n => n.type === 'system').length;
  const courseCount = notifications.filter(n => n.type === 'course').length;

  const renderNotificationList = (notifList) => {
    if (notifList.length === 0) {
      return (
        <div className="text-center py-16 text-slate-500">
          <svg className="w-20 h-20 mx-auto mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
          <p className="text-lg font-medium">Мэдэгдэл байхгүй байна</p>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        {notifList.map(notif => (
          <div 
            key={notif.id} 
            className={`bg-white rounded-xl p-5 shadow-sm border transition-all ${
              notif.read 
                ? 'border-slate-200 opacity-75' 
                : 'border-orange-200 bg-orange-50/30'
            }`}
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex items-center gap-3 flex-1">
                {/* Read/Unread Indicator */}
                <div className="flex-shrink-0">
                  {notif.read ? (
                    <div className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                  ) : (
                    <div className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-pulse" />
                  )}
                </div>
                
                {/* Title */}
                <h4 className="text-base font-semibold text-slate-800">
                  {notif.title}
                </h4>
                
                {/* Type Badge */}
                {notif.type && (
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    notif.type === 'system' 
                      ? 'bg-blue-100 text-blue-700'
                      : notif.type === 'course'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-purple-100 text-purple-700'
                  }`}>
                    {notif.type === 'system' ? 'Систем' : notif.type === 'course' ? 'Хичээл' : notif.type}
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-slate-500 whitespace-nowrap">
                  {formatDate(notif.time)}
                </span>
                
                {/* Toggle Read Button */}
                <button
                  onClick={() => handleToggleRead(notif.id, notif.read)}
                  className="p-2 rounded-lg hover:bg-slate-100 transition-colors group"
                  title={notif.read ? 'Уншаагүй болгох' : 'Уншсан гэж тэмдэглэх'}
                >
                  {notif.read ? (
                    <svg className="w-5 h-5 text-slate-400 group-hover:text-slate-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="9" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5 text-green-500 group-hover:text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M20 6L9 17l-5-5" />
                    </svg>
                  )}
                </button>

                {/* Delete Button */}
                <button
                  onClick={() => handleDeleteNotification(notif.id)}
                  className="p-2 rounded-lg hover:bg-red-50 transition-colors group"
                  title="Устгах"
                >
                  <svg className="w-5 h-5 text-slate-400 group-hover:text-red-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                    <polyline points="3 6 5 6 21 6" />
                    <path d="M19 6l-2 14H7L5 6" />
                    <path d="M10 11v6M14 11v6" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Message */}
            <p className="text-slate-600 text-sm leading-relaxed ml-6">
              {notif.message}
            </p>
          </div>
        ))}
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex justify-center items-center">
        <div className="text-center text-slate-500">
          <div className="w-12 h-12 border-4 border-slate-200 border-t-orange-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-lg">Уншиж байна...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="max-w-7xl mx-auto px-4 py-8 min-h-[calc(100vh-200px)] flex flex-col justify-center items-center">
        <div className="text-center text-red-500">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <p className="text-xl mb-2">Алдаа гарлаа</p>
          <p className="text-slate-500 mb-6">{error}</p>
          <button
            onClick={loadNotifications}
            className="px-6 py-3 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors"
          >
            Дахин оролдох
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="max-w-7xl mx-auto px-4 py-6 min-h-[calc(100vh-200px)]">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-3">
            <svg className="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            Мэдэгдэл
            {unreadCount > 0 && (
              <span className="px-3 py-1 bg-orange-500 text-white rounded-full text-base font-semibold">
                {unreadCount}
              </span>
            )}
          </h2>
          <p className="text-slate-600 mt-2">
            Нийт {notifications.length} мэдэгдэл
          </p>
        </div>
        
        {unreadCount > 0 && (
          <button
            onClick={handleMarkAllAsRead}
            className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M20 6L9 17l-5-5" />
            </svg>
            Бүгдийг уншсан гэж тэмдэглэх
          </button>
        )}
      </div>
      
      {/* Tabs */}
      <div className="flex gap-6 border-b-2 border-slate-200 mb-8 overflow-x-auto">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-3 px-1 font-medium transition-colors relative whitespace-nowrap ${
            activeTab === 'all'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}
        >
          Бүгд ({notifications.length})
          {activeTab === 'all' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('unread')}
          className={`pb-3 px-1 font-medium transition-colors relative whitespace-nowrap ${
            activeTab === 'unread'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}
        >
          Уншаагүй ({unreadCount})
          {activeTab === 'unread' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('system')}
          className={`pb-3 px-1 font-medium transition-colors relative whitespace-nowrap ${
            activeTab === 'system'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}
        >
          Систем ({systemCount})
          {activeTab === 'system' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t" />
          )}
        </button>
        <button
          onClick={() => setActiveTab('course')}
          className={`pb-3 px-1 font-medium transition-colors relative whitespace-nowrap ${
            activeTab === 'course'
              ? 'text-orange-500 font-semibold'
              : 'text-slate-500 hover:text-orange-500'
          }`}
        >
          Хичээл ({courseCount})
          {activeTab === 'course' && (
            <span className="absolute left-0 right-0 bottom-[-2px] h-[3px] bg-orange-500 rounded-t" />
          )}
        </button>
      </div>
      
      {/* Notifications List */}
      {renderNotificationList(filteredNotifs)}
    </main>
  );
};

export default Notifications;