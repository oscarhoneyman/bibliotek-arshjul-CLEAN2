import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Save, X, Bell, Calendar, Users } from 'lucide-react';
import { db } from './supabaseClient';

const BibliotekArshjul = () => {
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [selectedMonth, setSelectedMonth] = useState(null);
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [userName, setUserName] = useState('');
  const [showNamePrompt, setShowNamePrompt] = useState(true);
  const [loading, setLoading] = useState(true);
  const [hoveredMonth, setHoveredMonth] = useState(null);
  const [hoveredWeek, setHoveredWeek] = useState(null);
  const [yearlyGoal, setYearlyGoal] = useState('');
  const [showYearlyGoalEdit, setShowYearlyGoalEdit] = useState(false);
  const [seasonSummaries, setSeasonSummaries] = useState({});
  const [showSeasonSummary, setShowSeasonSummary] = useState(false);

  const seasons = [
    { name: 'Vinter', color: '#A8D5E2', months: [11, 0, 1] }, // Des, Jan, Feb
    { name: 'Vår', color: '#B8E994', months: [2, 3, 4] },     // Mar, Apr, Mai
    { name: 'Sommer', color: '#FFD93D', months: [5, 6, 7] },   // Jun, Jul, Aug
    { name: 'Høst', color: '#F4A261', months: [8, 9, 10] }     // Sep, Okt, Nov
  ];

  const months = [
    { name: 'Januar', short: 'Jan', color: '#E8F4F8', accent: '#4A90E2', season: 0 },
    { name: 'Februar', short: 'Feb', color: '#F5E6F0', accent: '#B565D8', season: 0 },
    { name: 'Mars', short: 'Mar', color: '#E6F7E6', accent: '#5CB85C', season: 1 },
    { name: 'April', short: 'Apr', color: '#FFF9E6', accent: '#F0C419', season: 1 },
    { name: 'Mai', short: 'Mai', color: '#FFE6F0', accent: '#FF6B9D', season: 1 },
    { name: 'Juni', short: 'Jun', color: '#E6F3FF', accent: '#2E86DE', season: 2 },
    { name: 'Juli', short: 'Jul', color: '#FFF5E6', accent: '#FF9F43', season: 2 },
    { name: 'August', short: 'Aug', color: '#F0E6FF', accent: '#8E44AD', season: 2 },
    { name: 'September', short: 'Sep', color: '#E6F7F7', accent: '#1ABC9C', season: 3 },
    { name: 'Oktober', short: 'Okt', color: '#FFE8D9', accent: '#E67E22', season: 3 },
    { name: 'November', short: 'Nov', color: '#E8E8E8', accent: '#7F8C8D', season: 3 },
    { name: 'Desember', short: 'Des', color: '#FFE6E6', accent: '#E74C3C', season: 0 }
  ];

  // Generate 52 weeks
  const weeks = Array.from({ length: 52 }, (_, i) => ({
    number: i + 1,
    month: Math.floor((i * 12) / 52)
  }));

  const [formData, setFormData] = useState({
    title: '',
    month: 0,
    week: 1,
    description: '',
    responsible: '',
    status: 'planlagt',
    eventType: 'enkelt', // 'enkelt', 'ukentlig', 'tema'
    startDate: '',
    endDate: '',
    startTime: '',
    endTime: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
      const [eventsData, notificationsData, goal, summaries] = await Promise.all([
        db.getEvents().catch(() => []),
        db.getNotifications().catch(() => []),
        db.getYearlyGoal().catch(() => ''),
        db.getSeasonSummaries().catch(() => ({}))
      ]);

      setEvents(eventsData);
      setNotifications(notificationsData);
      setYearlyGoal(goal);
      setSeasonSummaries(summaries);

      const storedName = localStorage.getItem('userName');
      if (storedName) {
        setUserName(storedName);
        setShowNamePrompt(false);
      }

      console.log('📚 Data lastet fra Supabase');
    } catch (error) {
      console.error('❌ Feil ved lasting:', error);
      alert('Kunne ikke laste data. Sjekk Supabase-konfigurasjon.');
    } finally {
      setLoading(false);
    }
  };

  const saveYearlyGoal = async (goal) => {
    if (!window.storage) return;
    
    try {
      await window.storage.set('bibliotek-yearly-goal', goal, true);
      console.log('✅ Årets satsing lagret');
    } catch (error) {
      console.error('❌ Feil ved lagring av årets satsing:', error);
      alert('Kunne ikke lagre årets satsing: ' + error.message);
    }
  };
  
  const saveSeasonSummary = async (seasonIndex, summary) => {
    if (!window.storage) return;
    
    const newSummaries = { ...seasonSummaries, [seasonIndex]: summary };
    setSeasonSummaries(newSummaries);
    
    try {
      await window.storage.set('bibliotek-season-summaries', JSON.stringify(newSummaries), true);
      console.log('✅ Årstidsoppsummering lagret');
    } catch (error) {
      console.error('❌ Feil ved lagring av oppsummering:', error);
      alert('Kunne ikke lagre oppsummering: ' + error.message);
    }
  };

  const saveData = async (newEvents, notification = null) => {
    console.log('🔄 Starter lagring...');
    console.log('📦 Data som skal lagres:', newEvents);
    
    if (!window.storage) {
      console.error('❌ Storage API ikke tilgjengelig');
      alert('Lagring er ikke tilgjengelig. Kontakt administrator.');
      return;
    }

    try {
      console.log('💾 Lagrer arrangementer til storage...');
      const result = await window.storage.set('bibliotek-events', JSON.stringify(newEvents), true);
      console.log('✅ Arrangementer lagret! Resultat:', result);
      
      if (notification) {
        console.log('🔔 Lagrer varsling...');
        const newNotifications = [...notifications, notification];
        setNotifications(newNotifications);
        const notifResult = await window.storage.set('bibliotek-notifications', JSON.stringify(newNotifications), true);
        console.log('✅ Varsling lagret! Resultat:', notifResult);
      }
      
      console.log('✅✅✅ ALT LAGRET VELLYKKET! ✅✅✅');
      
    } catch (error) {
      console.error('❌❌❌ FEIL VED LAGRING:', error);
      console.error('❌ Feilmelding:', error.message);
      console.error('❌ Full feil:', error);
      alert('Kunne ikke lagre endringer: ' + error.message);
      throw error;
    }
  };

  const saveName = async () => {
    if (!userName.trim()) {
      alert('Vennligst skriv inn navnet ditt');
      return;
    }
    
    if (!window.storage) {
      console.error('Storage API ikke tilgjengelig');
      alert('Lagring er ikke tilgjengelig. Kontakt administrator.');
      return;
    }
    
    try {
      const result = await window.storage.set('bibliotek-username', userName.trim(), false);
      console.log('Navn lagret:', result);
      setShowNamePrompt(false);
    } catch (error) {
      console.error('Feil ved lagring av navn:', error);
      alert('Kunne ikke lagre navnet: ' + error.message);
    }
  };

  const addNotification = (action, eventTitle) => {
    return {
      id: Date.now(),
      user: userName,
      action,
      eventTitle,
      timestamp: new Date().toLocaleString('nb-NO')
    };
  };

  const handleSubmit = (e) => {
    console.log('📝 ===== HANDLE SUBMIT CALLED =====');
    
    try {
      if (e && e.preventDefault) {
        e.preventDefault();
        console.log('✅ preventDefault called');
      }
      
      console.log('📋 FormData:', JSON.stringify(formData));
      console.log('👤 UserName:', userName);
      console.log('📊 Events array length:', events.length);
      
      // Ensure we have all required fields
      if (!formData.title || !formData.title.trim()) {
        console.log('❌ Title is empty');
        alert('Tittel er påkrevd');
        return;
      }
      
      console.log('✅ Title validation passed');
      
      const newEvent = {
        id: editingEvent?.id || Date.now(),
        title: formData.title,
        month: Number(formData.month),
        week: Number(formData.week) || 1,
        description: formData.description || '',
        responsible: formData.responsible || '',
        status: formData.status || 'planlagt',
        eventType: formData.eventType || 'enkelt',
        startDate: formData.startDate || '',
        endDate: formData.endDate || '',
        startTime: formData.startTime || '',
        endTime: formData.endTime || '',
        createdBy: editingEvent?.createdBy || userName,
        updatedBy: userName,
        updatedAt: new Date().toISOString()
      };
      
      console.log('🆕 New event created:', JSON.stringify(newEvent));

      let newEvents;
      let notification;

      if (editingEvent) {
        newEvents = events.map(ev => ev.id === editingEvent.id ? newEvent : ev);
        notification = addNotification('redigerte', newEvent.title);
        console.log('✏️ Editing existing event');
      } else {
        newEvents = [...events, newEvent];
        notification = addNotification('la til', newEvent.title);
        console.log('➕ Adding new event');
      }
      
      console.log('📋 New events array length:', newEvents.length);

      // Update state immediately
      console.log('🔄 Updating state...');
      setEvents(newEvents);
      console.log('✅ State updated');
      
      // Try to save
      console.log('💾 Starting save process...');
      saveData(newEvents, notification)
        .then(() => {
          console.log('🎉 SUCCESS! Event saved:', newEvent.title);
          
          // Reset form
          setFormData({ 
            title: '', 
            month: selectedMonth || 0, 
            week: 1, 
            description: '', 
            responsible: '', 
            status: 'planlagt',
            eventType: 'enkelt',
            startDate: '',
            endDate: '',
            startTime: '',
            endTime: ''
          });
          setIsEditing(false);
          setEditingEvent(null);
          
          console.log('✅ Form reset completed');
        })
        .catch((error) => {
          console.error('💥 SAVE FAILED:', error);
          console.error('💥 Error message:', error?.message);
          console.error('💥 Error stack:', error?.stack);
        });
        
      console.log('📝 ===== HANDLE SUBMIT ENDED =====');
      
    } catch (error) {
      console.error('💥💥💥 CRITICAL ERROR IN HANDLE SUBMIT:', error);
      console.error('💥 Error message:', error?.message);
      console.error('💥 Error stack:', error?.stack);
      alert('En feil oppstod: ' + error.message);
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      month: event.month,
      week: event.week || 1,
      description: event.description,
      responsible: event.responsible,
      status: event.status,
      eventType: event.eventType || 'enkelt',
      startDate: event.startDate || '',
      endDate: event.endDate || '',
      startTime: event.startTime || '',
      endTime: event.endTime || ''
    });
    setIsEditing(true);
  };

  const handleDelete = async (eventId) => {
    const event = events.find(e => e.id === eventId);
    if (window.confirm(`Er du sikker på at du vil slette "${event.title}"?`)) {
      const newEvents = events.filter(ev => ev.id !== eventId);
      const notification = addNotification('slettet', event.title);
      setEvents(newEvents);
      await saveData(newEvents, notification);
    }
  };

  const clearNotification = async (notificationId) => {
    const newNotifications = notifications.filter(n => n.id !== notificationId);
    setNotifications(newNotifications);
    
    if (!window.storage) {
      return;
    }
    
    try {
      await window.storage.set('bibliotek-notifications', JSON.stringify(newNotifications), true);
    } catch (error) {
      console.error('Feil ved fjerning av notifikasjon:', error);
    }
  };

  const getMonthEvents = (monthIndex) => {
    return events.filter(event => event.month === monthIndex);
  };

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        fontFamily: "'Playfair Display', serif"
      }}>
        <div style={{ color: 'white', fontSize: '1.5rem' }}>Laster...</div>
      </div>
    );
  }

  if (showNamePrompt) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
        fontFamily: "'Playfair Display', serif",
        padding: '20px'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '50px',
          maxWidth: '500px',
          width: '100%',
          boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
        }}>
          <h2 style={{
            fontSize: '2.5rem',
            marginBottom: '10px',
            color: '#1a1a2e',
            fontWeight: '700'
          }}>
            Velkommen til Bibliotekets Årshjul
          </h2>
          <p style={{
            color: '#7f8c8d',
            marginBottom: '30px',
            fontSize: '1.1rem'
          }}>
            Skriv inn navnet ditt for å komme i gang
          </p>
          <input
            type="text"
            value={userName}
            onChange={(e) => setUserName(e.target.value)}
            placeholder="Ditt navn"
            onKeyPress={(e) => e.key === 'Enter' && saveName()}
            style={{
              width: '100%',
              padding: '15px',
              fontSize: '1.1rem',
              border: '2px solid #e0e0e0',
              borderRadius: '10px',
              marginBottom: '20px',
              fontFamily: "'Playfair Display', serif",
              transition: 'border-color 0.3s'
            }}
            onFocus={(e) => e.target.style.borderColor = '#0f3460'}
            onBlur={(e) => e.target.style.borderColor = '#e0e0e0'}
          />
          <button
            onClick={saveName}
            style={{
              width: '100%',
              padding: '15px',
              background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '10px',
              fontSize: '1.1rem',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'transform 0.2s',
              fontFamily: "'Playfair Display', serif"
            }}
            onMouseEnter={(e) => e.target.style.transform = 'scale(1.02)'}
            onMouseLeave={(e) => e.target.style.transform = 'scale(1)'}
          >
            Start
          </button>
        </div>
      </div>
    );
  }

  // SVG Wheel rendering
  const centerX = 400;
  const centerY = 400;
  const innerRadius = 80;
  const seasonRadius = 180;
  const monthRadius = 280;
  const weekRadius = 370;

  const createArc = (startAngle, endAngle, innerR, outerR) => {
    const startRad = (startAngle - 90) * Math.PI / 180;
    const endRad = (endAngle - 90) * Math.PI / 180;
    
    const x1 = centerX + innerR * Math.cos(startRad);
    const y1 = centerY + innerR * Math.sin(startRad);
    const x2 = centerX + outerR * Math.cos(startRad);
    const y2 = centerY + outerR * Math.sin(startRad);
    const x3 = centerX + outerR * Math.cos(endRad);
    const y3 = centerY + outerR * Math.sin(endRad);
    const x4 = centerX + innerR * Math.cos(endRad);
    const y4 = centerY + innerR * Math.sin(endRad);
    
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    
    return `M ${x1} ${y1} L ${x2} ${y2} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x3} ${y3} L ${x4} ${y4} A ${innerR} ${innerR} 0 ${largeArc} 0 ${x1} ${y1}`;
  };

  const getTextPosition = (angle, radius) => {
    const rad = (angle - 90) * Math.PI / 180;
    return {
      x: centerX + radius * Math.cos(rad),
      y: centerY + radius * Math.sin(rad)
    };
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)',
      fontFamily: "'Playfair Display', serif",
      padding: '40px 20px',
      position: 'relative'
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;900&display=swap');
        
        @keyframes rotate {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.1); }
        }
        
        .wheel-segment {
          transition: all 0.3s ease;
          cursor: pointer;
        }
        
        .wheel-segment:hover {
          filter: brightness(1.2);
        }
        
        .notification-badge {
          animation: pulse 2s infinite;
        }
      `}</style>

      <div style={{
        maxWidth: '1600px',
        margin: '0 auto'
      }}>
        {/* Header */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '40px',
          animation: 'fadeIn 0.6s ease-out'
        }}>
          <div>
            <h1 style={{
              fontSize: '3.5rem',
              color: 'white',
              margin: '0 0 10px 0',
              fontWeight: '900',
              textShadow: '0 4px 6px rgba(0,0,0,0.3)',
              letterSpacing: '1px'
            }}>
              Bibliotekets Årshjul 2025
            </h1>
            <p style={{
              color: 'rgba(255,255,255,0.8)',
              fontSize: '1.2rem',
              margin: 0,
              fontStyle: 'italic'
            }}>
              Velkommen, {userName}
            </p>
          </div>
          
          <div style={{ position: 'relative' }}>
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              style={{
                background: 'white',
                border: 'none',
                borderRadius: '50%',
                width: '60px',
                height: '60px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
                position: 'relative',
                transition: 'transform 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              <Bell size={28} color="#1a1a2e" />
              {notifications.length > 0 && (
                <div className="notification-badge" style={{
                  position: 'absolute',
                  top: '5px',
                  right: '5px',
                  background: '#e74c3c',
                  color: 'white',
                  borderRadius: '50%',
                  width: '24px',
                  height: '24px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.75rem',
                  fontWeight: '700'
                }}>
                  {notifications.length}
                </div>
              )}
            </button>

            {showNotifications && (
              <div style={{
                position: 'absolute',
                top: '70px',
                right: '0',
                background: 'white',
                borderRadius: '15px',
                padding: '20px',
                width: '350px',
                maxHeight: '400px',
                overflowY: 'auto',
                boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
                zIndex: 1000
              }}>
                <h3 style={{
                  margin: '0 0 15px 0',
                  fontSize: '1.3rem',
                  color: '#1a1a2e'
                }}>
                  Varsler
                </h3>
                {notifications.length === 0 ? (
                  <p style={{ color: '#7f8c8d', textAlign: 'center', padding: '20px 0' }}>
                    Ingen nye varsler
                  </p>
                ) : (
                  notifications.slice().reverse().map(notif => (
                    <div key={notif.id} style={{
                      padding: '12px',
                      background: '#f8f9fa',
                      borderRadius: '10px',
                      marginBottom: '10px',
                      position: 'relative'
                    }}>
                      <button
                        onClick={() => clearNotification(notif.id)}
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          background: 'none',
                          border: 'none',
                          cursor: 'pointer',
                          padding: '4px',
                          opacity: 0.6,
                          transition: 'opacity 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.opacity = '1'}
                        onMouseLeave={(e) => e.currentTarget.style.opacity = '0.6'}
                      >
                        <X size={16} />
                      </button>
                      <div style={{ fontSize: '0.95rem', color: '#1a1a2e', marginBottom: '5px', paddingRight: '24px' }}>
                        <strong>{notif.user}</strong> {notif.action} <strong>"{notif.eventTitle}"</strong>
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#7f8c8d' }}>
                        {notif.timestamp}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        </div>

        {/* Main Content Layout */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: selectedMonth !== null ? '800px 1fr' : '1fr',
          gap: '40px',
          alignItems: 'start'
        }}>
          {/* Wheel Container */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center'
          }}>
            <svg width="800" height="800" viewBox="0 0 800 800" style={{
              filter: 'drop-shadow(0 10px 40px rgba(0,0,0,0.3))',
              background: 'rgba(255,255,255,0.05)',
              borderRadius: '50%'
            }}>
              {/* Outermost ring - 52 weeks */}
              {weeks.map((week, i) => {
                const startAngle = (i * 360) / 52;
                const endAngle = ((i + 1) * 360) / 52;
                const monthColor = months[week.month].accent;
                const isHovered = hoveredWeek === i;
                const weekEvents = events.filter(e => e.week === week.number);
                
                return (
                  <g key={`week-${i}`}>
                    <path
                      className="wheel-segment"
                      d={createArc(startAngle, endAngle, monthRadius, weekRadius)}
                      fill={isHovered ? monthColor : `${monthColor}66`}
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="1"
                      onMouseEnter={() => setHoveredWeek(i)}
                      onMouseLeave={() => setHoveredWeek(null)}
                      onClick={() => {
                        setSelectedWeek(week.number);
                        setSelectedMonth(week.month);
                      }}
                    />
                    {weekEvents.length > 0 && (
                      <circle
                        cx={getTextPosition(startAngle + (endAngle - startAngle) / 2, (monthRadius + weekRadius) / 2).x}
                        cy={getTextPosition(startAngle + (endAngle - startAngle) / 2, (monthRadius + weekRadius) / 2).y}
                        r="5"
                        fill="white"
                      />
                    )}
                    {(i % 4 === 0) && (
                      <text
                        x={getTextPosition(startAngle + (endAngle - startAngle) / 2, (monthRadius + weekRadius) / 2).x}
                        y={getTextPosition(startAngle + (endAngle - startAngle) / 2, (monthRadius + weekRadius) / 2).y}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        fill="white"
                        fontSize="10"
                        fontWeight="600"
                        style={{ pointerEvents: 'none' }}
                      >
                        {week.number}
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Middle ring - 12 months */}
              {months.map((month, i) => {
                const startAngle = (i * 360) / 12;
                const endAngle = ((i + 1) * 360) / 12;
                const midAngle = startAngle + (endAngle - startAngle) / 2;
                const isHovered = hoveredMonth === i || selectedMonth === i;
                const monthEvents = events.filter(e => e.month === i);
                
                return (
                  <g key={`month-${i}`}>
                    <path
                      className="wheel-segment"
                      d={createArc(startAngle, endAngle, seasonRadius, monthRadius)}
                      fill={isHovered ? month.accent : month.color}
                      stroke="rgba(255,255,255,0.5)"
                      strokeWidth="2"
                      onMouseEnter={() => setHoveredMonth(i)}
                      onMouseLeave={() => setHoveredMonth(null)}
                      onClick={() => setSelectedMonth(i)}
                    />
                    <text
                      x={getTextPosition(midAngle, (seasonRadius + monthRadius) / 2).x}
                      y={getTextPosition(midAngle, (seasonRadius + monthRadius) / 2).y}
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      fill={isHovered ? 'white' : '#1a1a2e'}
                      fontSize="16"
                      fontWeight="700"
                      style={{ pointerEvents: 'none' }}
                    >
                      {month.short}
                    </text>
                    {monthEvents.length > 0 && (
                      <text
                        x={getTextPosition(midAngle, (seasonRadius + monthRadius) / 2).x}
                        y={getTextPosition(midAngle, (seasonRadius + monthRadius) / 2).y + 20}
                        textAnchor="middle"
                        alignmentBaseline="middle"
                        fill={isHovered ? 'white' : month.accent}
                        fontSize="14"
                        fontWeight="700"
                        style={{ pointerEvents: 'none' }}
                      >
                        ({monthEvents.length})
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Inner ring - 4 seasons */}
              {seasons.map((season, i) => {
                const startAngle = (i * 360) / 4;
                const endAngle = ((i + 1) * 360) / 4;
                const midAngle = startAngle + (endAngle - startAngle) / 2;
                const hasSummary = seasonSummaries[i];
                
                return (
                  <g key={`season-${i}`}>
                    <path
                      className="wheel-segment"
                      d={createArc(startAngle, endAngle, innerRadius, seasonRadius)}
                      fill={season.color}
                      stroke="white"
                      strokeWidth="3"
                      style={{ cursor: 'pointer' }}
                      onClick={() => {
                        setSelectedSeason(i);
                        setShowSeasonSummary(true);
                      }}
                    />
                    <text
                      x={getTextPosition(midAngle, (innerRadius + seasonRadius) / 2).x}
                      y={getTextPosition(midAngle, (innerRadius + seasonRadius) / 2).y}
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      fill="#1a1a2e"
                      fontSize="20"
                      fontWeight="900"
                      style={{ pointerEvents: 'none' }}
                    >
                      {season.name}
                    </text>
                    {hasSummary && (
                      <circle
                        cx={getTextPosition(midAngle, (innerRadius + seasonRadius) / 2).x}
                        cy={getTextPosition(midAngle, (innerRadius + seasonRadius) / 2).y + 25}
                        r="6"
                        fill="#1a1a2e"
                      />
                    )}
                  </g>
                );
              })}

              {/* Center circle */}
              <circle
                cx={centerX}
                cy={centerY}
                r={innerRadius}
                fill="white"
                stroke="#1a1a2e"
                strokeWidth="3"
                style={{ cursor: 'pointer' }}
                onClick={() => setShowYearlyGoalEdit(true)}
              />
              <text
                x={centerX}
                y={centerY - 10}
                textAnchor="middle"
                alignmentBaseline="middle"
                fill="#1a1a2e"
                fontSize="24"
                fontWeight="900"
                style={{ pointerEvents: 'none' }}
              >
                2025
              </text>
              {yearlyGoal && (
                <text
                  x={centerX}
                  y={centerY + 15}
                  textAnchor="middle"
                  alignmentBaseline="middle"
                  fill="#666"
                  fontSize="12"
                  fontWeight="600"
                  style={{ pointerEvents: 'none' }}
                >
                  {yearlyGoal.length > 15 ? yearlyGoal.substring(0, 15) + '...' : yearlyGoal}
                </text>
              )}
            </svg>
          </div>

          {/* Yearly Goal Modal */}
          {showYearlyGoalEdit && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2000
            }}
            onClick={() => setShowYearlyGoalEdit(false)}
            >
              <div style={{
                background: 'white',
                borderRadius: '20px',
                padding: '40px',
                maxWidth: '600px',
                width: '90%',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
              >
                <h2 style={{
                  margin: '0 0 20px 0',
                  fontSize: '2rem',
                  color: '#1a1a2e',
                  fontWeight: '700'
                }}>
                  Årets Satsing 2025
                </h2>
                <p style={{ color: '#7f8c8d', marginBottom: '20px' }}>
                  Hva er bibliotekets hovedfokus i år?
                </p>
                <textarea
                  value={yearlyGoal}
                  onChange={(e) => setYearlyGoal(e.target.value)}
                  placeholder="Skriv inn årets satsing..."
                  rows="5"
                  style={{
                    width: '100%',
                    padding: '15px',
                    fontSize: '1rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '10px',
                    fontFamily: "'Playfair Display', serif",
                    resize: 'vertical',
                    marginBottom: '20px'
                  }}
                />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setShowYearlyGoalEdit(false)}
                    style={{
                      padding: '12px 24px',
                      background: '#95a5a6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      fontFamily: "'Playfair Display', serif"
                    }}
                  >
                    Avbryt
                  </button>
                  <button
                    onClick={() => {
                      saveYearlyGoal(yearlyGoal);
                      setShowYearlyGoalEdit(false);
                    }}
                    style={{
                      padding: '12px 24px',
                      background: '#1a1a2e',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      fontFamily: "'Playfair Display', serif"
                    }}
                  >
                    <Save size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Lagre
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Season Summary Modal */}
          {showSeasonSummary && selectedSeason !== null && (
            <div style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              background: 'rgba(0,0,0,0.7)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 2000
            }}
            onClick={() => setShowSeasonSummary(false)}
            >
              <div style={{
                background: 'white',
                borderRadius: '20px',
                padding: '40px',
                maxWidth: '800px',
                width: '90%',
                maxHeight: '80vh',
                overflowY: 'auto',
                boxShadow: '0 20px 60px rgba(0,0,0,0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
              >
                <h2 style={{
                  margin: '0 0 10px 0',
                  fontSize: '2rem',
                  color: '#1a1a2e',
                  fontWeight: '700'
                }}>
                  {seasons[selectedSeason].name} - Oppsummering
                </h2>
                <p style={{ color: '#7f8c8d', marginBottom: '20px', fontSize: '1rem' }}>
                  Oppsummer aktiviteter og resultater fra denne årstiden
                </p>
                
                {/* Show events from this season */}
                <div style={{
                  background: seasons[selectedSeason].color,
                  padding: '20px',
                  borderRadius: '10px',
                  marginBottom: '20px'
                }}>
                  <h3 style={{ margin: '0 0 15px 0', color: '#1a1a2e' }}>
                    Arrangementer i {seasons[selectedSeason].name.toLowerCase()}
                  </h3>
                  {(() => {
                    const seasonEvents = events.filter(e => 
                      seasons[selectedSeason].months.includes(e.month)
                    );
                    return seasonEvents.length > 0 ? (
                      <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        {seasonEvents.map(event => (
                          <li key={event.id} style={{ marginBottom: '8px', color: '#2c3e50' }}>
                            <strong>{event.title}</strong> - {months[event.month].name}
                            {event.startDate && ` (${event.startDate})`}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p style={{ margin: 0, color: '#7f8c8d' }}>
                        Ingen arrangementer registrert
                      </p>
                    );
                  })()}
                </div>
                
                <textarea
                  value={seasonSummaries[selectedSeason] || ''}
                  onChange={(e) => {
                    const newSummaries = { ...seasonSummaries, [selectedSeason]: e.target.value };
                    setSeasonSummaries(newSummaries);
                  }}
                  placeholder="Skriv oppsummering av årstiden..."
                  rows="10"
                  style={{
                    width: '100%',
                    padding: '15px',
                    fontSize: '1rem',
                    border: '2px solid #e0e0e0',
                    borderRadius: '10px',
                    fontFamily: "'Playfair Display', serif",
                    resize: 'vertical',
                    marginBottom: '20px'
                  }}
                />
                <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                  <button
                    onClick={() => setShowSeasonSummary(false)}
                    style={{
                      padding: '12px 24px',
                      background: '#95a5a6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      fontFamily: "'Playfair Display', serif"
                    }}
                  >
                    Avbryt
                  </button>
                  <button
                    onClick={() => {
                      saveSeasonSummary(selectedSeason, seasonSummaries[selectedSeason] || '');
                      setShowSeasonSummary(false);
                    }}
                    style={{
                      padding: '12px 24px',
                      background: '#1a1a2e',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      fontFamily: "'Playfair Display', serif"
                    }}
                  >
                    <Save size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                    Lagre
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Event Panel */}
          {selectedMonth !== null && (
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '40px',
              animation: 'fadeIn 0.4s ease-out',
              boxShadow: '0 10px 40px rgba(0,0,0,0.3)',
              maxHeight: '800px',
              overflowY: 'auto'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '30px'
              }}>
                <h2 style={{
                  margin: 0,
                  fontSize: '2.2rem',
                  color: months[selectedMonth].accent,
                  fontWeight: '700'
                }}>
                  {months[selectedMonth].name}
                </h2>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    onClick={() => {
                      setIsEditing(!isEditing);
                      if (!isEditing) {
                        setEditingEvent(null);
                        setFormData({
                          title: '',
                          month: selectedMonth,
                          week: selectedWeek || Math.floor((selectedMonth * 52) / 12) + 1,
                          description: '',
                          responsible: '',
                          status: 'planlagt',
                          eventType: 'enkelt',
                          startDate: '',
                          endDate: '',
                          startTime: '',
                          endTime: ''
                        });
                      }
                    }}
                    style={{
                      padding: '12px 24px',
                      background: isEditing ? '#95a5a6' : months[selectedMonth].accent,
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '1rem',
                      fontWeight: '600',
                      transition: 'transform 0.2s',
                      fontFamily: "'Playfair Display', serif"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    {isEditing ? <X size={20} /> : <Plus size={20} />}
                    {isEditing ? 'Avbryt' : 'Nytt'}
                  </button>
                  <button
                    onClick={() => setSelectedMonth(null)}
                    style={{
                      padding: '12px 24px',
                      background: '#7f8c8d',
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      fontSize: '1rem',
                      fontWeight: '600',
                      transition: 'transform 0.2s',
                      fontFamily: "'Playfair Display', serif"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <X size={20} />
                    Lukk
                  </button>
                </div>
              </div>

              {isEditing && (
                <form onSubmit={handleSubmit} style={{
                  background: '#f8f9fa',
                  padding: '30px',
                  borderRadius: '15px',
                  marginBottom: '30px'
                }}>
                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#1a1a2e',
                      fontSize: '1rem'
                    }}>
                      Tittel *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({...formData, title: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '12px',
                        fontSize: '1rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontFamily: "'Playfair Display', serif"
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#1a1a2e',
                      fontSize: '1rem'
                    }}>
                      Beskrivelse
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => setFormData({...formData, description: e.target.value})}
                      rows="3"
                      style={{
                        width: '100%',
                        padding: '12px',
                        fontSize: '1rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontFamily: "'Playfair Display', serif",
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  <div style={{ marginBottom: '20px' }}>
                    <label style={{
                      display: 'block',
                      marginBottom: '8px',
                      fontWeight: '600',
                      color: '#1a1a2e',
                      fontSize: '1rem'
                    }}>
                      Type arrangement
                    </label>
                    <select
                      value={formData.eventType}
                      onChange={(e) => setFormData({...formData, eventType: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '12px',
                        fontSize: '1rem',
                        border: '2px solid #e0e0e0',
                        borderRadius: '8px',
                        fontFamily: "'Playfair Display', serif",
                        background: 'white'
                      }}
                    >
                      <option value="enkelt">Enkeltarrangement</option>
                      <option value="ukentlig">Ukentlig aktivitet</option>
                      <option value="tema">Temasatsing/periode</option>
                    </select>
                  </div>

                  {/* Date and Time fields */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: formData.eventType === 'tema' ? '1fr 1fr' : '1fr',
                    gap: '15px',
                    marginBottom: '20px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontWeight: '600',
                        color: '#1a1a2e',
                        fontSize: '1rem'
                      }}>
                        {formData.eventType === 'tema' ? 'Startdato' : 'Dato'}
                      </label>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                        style={{
                          width: '100%',
                          padding: '12px',
                          fontSize: '1rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontFamily: "'Playfair Display', serif"
                        }}
                      />
                    </div>
                    
                    {formData.eventType === 'tema' && (
                      <div>
                        <label style={{
                          display: 'block',
                          marginBottom: '8px',
                          fontWeight: '600',
                          color: '#1a1a2e',
                          fontSize: '1rem'
                        }}>
                          Sluttdato
                        </label>
                        <input
                          type="date"
                          value={formData.endDate}
                          onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '12px',
                            fontSize: '1rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontFamily: "'Playfair Display', serif"
                          }}
                        />
                      </div>
                    )}
                  </div>

                  {formData.eventType === 'enkelt' && (
                    <div style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '15px',
                      marginBottom: '20px'
                    }}>
                      <div>
                        <label style={{
                          display: 'block',
                          marginBottom: '8px',
                          fontWeight: '600',
                          color: '#1a1a2e',
                          fontSize: '1rem'
                        }}>
                          Starttid
                        </label>
                        <input
                          type="time"
                          value={formData.startTime}
                          onChange={(e) => setFormData({...formData, startTime: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '12px',
                            fontSize: '1rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontFamily: "'Playfair Display', serif"
                          }}
                        />
                      </div>
                      <div>
                        <label style={{
                          display: 'block',
                          marginBottom: '8px',
                          fontWeight: '600',
                          color: '#1a1a2e',
                          fontSize: '1rem'
                        }}>
                          Slutttid
                        </label>
                        <input
                          type="time"
                          value={formData.endTime}
                          onChange={(e) => setFormData({...formData, endTime: e.target.value})}
                          style={{
                            width: '100%',
                            padding: '12px',
                            fontSize: '1rem',
                            border: '2px solid #e0e0e0',
                            borderRadius: '8px',
                            fontFamily: "'Playfair Display', serif"
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr 1fr',
                    gap: '15px',
                    marginBottom: '20px'
                  }}>
                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontWeight: '600',
                        color: '#1a1a2e',
                        fontSize: '1rem'
                      }}>
                        Uke
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="52"
                        value={formData.week}
                        onChange={(e) => setFormData({...formData, week: parseInt(e.target.value)})}
                        style={{
                          width: '100%',
                          padding: '12px',
                          fontSize: '1rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontFamily: "'Playfair Display', serif"
                        }}
                      />
                    </div>

                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontWeight: '600',
                        color: '#1a1a2e',
                        fontSize: '1rem'
                      }}>
                        Ansvarlig
                      </label>
                      <input
                        type="text"
                        value={formData.responsible}
                        onChange={(e) => setFormData({...formData, responsible: e.target.value})}
                        style={{
                          width: '100%',
                          padding: '12px',
                          fontSize: '1rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontFamily: "'Playfair Display', serif"
                        }}
                      />
                    </div>

                    <div>
                      <label style={{
                        display: 'block',
                        marginBottom: '8px',
                        fontWeight: '600',
                        color: '#1a1a2e',
                        fontSize: '1rem'
                      }}>
                        Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({...formData, status: e.target.value})}
                        style={{
                          width: '100%',
                          padding: '12px',
                          fontSize: '1rem',
                          border: '2px solid #e0e0e0',
                          borderRadius: '8px',
                          fontFamily: "'Playfair Display', serif",
                          background: 'white'
                        }}
                      >
                        <option value="planlagt">Planlagt</option>
                        <option value="pågår">Pågår</option>
                        <option value="gjennomført">Gjennomført</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      console.log('🖱️ BUTTON CLICKED!');
                      handleSubmit(e);
                    }}
                    style={{
                      padding: '15px 30px',
                      background: months[selectedMonth].accent,
                      color: 'white',
                      border: 'none',
                      borderRadius: '10px',
                      cursor: 'pointer',
                      fontSize: '1rem',
                      fontWeight: '600',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      transition: 'transform 0.2s',
                      fontFamily: "'Playfair Display', serif"
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                  >
                    <Save size={20} />
                    {editingEvent ? 'Lagre endringer' : 'Legg til'}
                  </button>
                </form>
              )}

              {/* Event List */}
              <div>
                {getMonthEvents(selectedMonth).length === 0 ? (
                  <div style={{
                    textAlign: 'center',
                    padding: '60px 20px',
                    color: '#7f8c8d'
                  }}>
                    <Calendar size={64} style={{ marginBottom: '20px', opacity: 0.3 }} />
                    <p style={{ fontSize: '1.2rem', margin: 0 }}>
                      Ingen arrangementer i {months[selectedMonth].name.toLowerCase()}
                    </p>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {getMonthEvents(selectedMonth)
                      .sort((a, b) => (a.week || 0) - (b.week || 0))
                      .map(event => (
                      <div
                        key={event.id}
                        style={{
                          padding: '20px',
                          background: months[selectedMonth].color,
                          borderRadius: '12px',
                          borderLeft: `5px solid ${months[selectedMonth].accent}`,
                          transition: 'transform 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.transform = 'translateX(5px)'}
                        onMouseLeave={(e) => e.currentTarget.style.transform = 'translateX(0)'}
                      >
                        <div style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                          marginBottom: event.description ? '10px' : '0'
                        }}>
                          <div style={{ flex: 1 }}>
                            <h4 style={{
                              margin: '0 0 8px 0',
                              fontSize: '1.3rem',
                              color: '#1a1a2e',
                              fontWeight: '700'
                            }}>
                              {event.title}
                            </h4>
                            {event.description && (
                              <p style={{
                                margin: '0 0 8px 0',
                                color: '#555',
                                fontSize: '1rem',
                                lineHeight: '1.5'
                              }}>
                                {event.description}
                              </p>
                            )}
                            <div style={{
                              display: 'flex',
                              gap: '15px',
                              fontSize: '0.9rem',
                              color: '#7f8c8d',
                              flexWrap: 'wrap',
                              alignItems: 'center'
                            }}>
                              {/* Event Type Badge */}
                              {event.eventType && (
                                <span style={{
                                  padding: '4px 12px',
                                  background: event.eventType === 'tema' ? '#9b59b6' :
                                              event.eventType === 'ukentlig' ? '#3498db' : '#27ae60',
                                  color: 'white',
                                  borderRadius: '20px',
                                  fontSize: '0.8rem',
                                  fontWeight: '600'
                                }}>
                                  {event.eventType === 'tema' ? '📅 Tema' :
                                   event.eventType === 'ukentlig' ? '🔄 Ukentlig' : '⭐ Enkelt'}
                                </span>
                              )}
                              
                              {/* Date/Time Info */}
                              {event.startDate && (
                                <span style={{ fontWeight: '600' }}>
                                  📆 {event.startDate}
                                  {event.endDate && event.endDate !== event.startDate && ` - ${event.endDate}`}
                                </span>
                              )}
                              {event.startTime && event.eventType === 'enkelt' && (
                                <span>
                                  🕐 {event.startTime}
                                  {event.endTime && ` - ${event.endTime}`}
                                </span>
                              )}
                              
                              {event.week && (
                                <span style={{ fontWeight: '600' }}>
                                  Uke {event.week}
                                </span>
                              )}
                              {event.responsible && (
                                <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                                  <Users size={16} />
                                  {event.responsible}
                                </span>
                              )}
                              <span style={{
                                padding: '4px 12px',
                                background: event.status === 'gjennomført' ? '#27ae60' :
                                            event.status === 'pågår' ? '#f39c12' : '#3498db',
                                color: 'white',
                                borderRadius: '20px',
                                fontSize: '0.85rem',
                                fontWeight: '600'
                              }}>
                                {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                              </span>
                            </div>
                          </div>
                          <div style={{ display: 'flex', gap: '8px', marginLeft: '15px' }}>
                            <button
                              onClick={() => handleEdit(event)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '8px',
                                borderRadius: '6px',
                                transition: 'background 0.2s'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(0,0,0,0.05)'}
                              onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                            >
                              <Edit2 size={20} color={months[selectedMonth].accent} />
                            </button>
                            <button
                              onClick={() => handleDelete(event.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '8px',
                                borderRadius: '6px',
                                transition: 'background 0.2s'
                              }}
                              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(231,76,60,0.1)'}
                              onMouseLeave={(e) => e.currentTarget.style.background = 'none'}
                            >
                              <Trash2 size={20} color="#e74c3c" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BibliotekArshjul;
