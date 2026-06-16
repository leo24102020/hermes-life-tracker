import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { X, Mail, Lock, User as UserIcon, CloudLightning } from 'lucide-react';

export const AuthModal: React.FC = () => {
  const { 
    isAuthModalOpen, 
    setIsAuthModalOpen, 
    signIn, 
    signUp, 
    user, 
    signOut, 
    syncStatus, 
    triggerSync,
    t 
  } = useApp();

  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);

    try {
      if (mode === 'signin') {
        const { error } = await signIn(email, password);
        if (error) {
          setErrorMsg(error.message);
        } else {
          setSuccessMsg(t('authSuccess'));
          setTimeout(() => {
            setIsAuthModalOpen(false);
            // Сброс полей
            setEmail('');
            setPassword('');
          }, 1500);
        }
      } else {
        if (!name.trim()) {
          setErrorMsg(t('enterValue'));
          setLoading(false);
          return;
        }
        const { error } = await signUp(email, password, name);
        if (error) {
          setErrorMsg(error.message);
        } else {
          setSuccessMsg(t('authSuccess'));
          setTimeout(() => {
            setIsAuthModalOpen(false);
            setEmail('');
            setPassword('');
            setName('');
          }, 1500);
        }
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Произошла непредвиденная ошибка');
    } finally {
      setLoading(false);
    }
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).classList.contains('modal-overlay')) {
      setIsAuthModalOpen(false);
    }
  };

  // Получаем текст статуса синхронизации
  const getSyncStatusText = () => {
    switch (syncStatus) {
      case 'synced':
        return t('syncStatusSynced');
      case 'syncing':
        return t('syncStatusSyncing');
      case 'error':
        return t('syncStatusError');
      case 'offline':
        return t('syncStatusOffline');
      default:
        return t('connectedToCloud');
    }
  };

  return (
    <div className="modal-overlay" onClick={handleOverlayClick} style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'rgba(15, 23, 42, 0.75)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      animation: 'fadeIn 0.2s ease-out'
    }}>
      <div className="modal-content glass-card" style={{
        width: '100%',
        maxWidth: '420px',
        padding: '2rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Кнопка закрытия */}
        <button 
          onClick={() => setIsAuthModalOpen(false)}
          style={{
            position: 'absolute',
            top: '1.25rem',
            right: '1.25rem',
            background: 'none',
            border: 'none',
            color: 'var(--text-secondary)',
            cursor: 'pointer',
            padding: '4px',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'all 0.2s'
          }}
          className="icon-button"
        >
          <X size={20} />
        </button>

        {user ? (
          /* Окно профиля авторизованного пользователя */
          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '60px',
                height: '60px',
                borderRadius: '50%',
                background: 'var(--color-accent-dim)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-accent)',
                boxShadow: '0 0 15px var(--color-accent-dim)'
              }}>
                <CloudLightning size={32} />
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: '1.5rem' }}>
                {user.user_metadata?.full_name || 'Леонид'}
              </h2>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{user.email}</span>
            </div>

            <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.25rem 0' }} />

            {/* Блок статуса синхронизации */}
            <div style={{ 
              background: 'var(--border-color)', 
              padding: '1rem', 
              borderRadius: 'var(--radius-md)', 
              display: 'flex', 
              flexDirection: 'column', 
              gap: '0.75rem',
              textAlign: 'left'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>Статус:</span>
                <span style={{ 
                  fontSize: '0.85rem', 
                  fontWeight: 600, 
                  color: syncStatus === 'synced' ? 'var(--color-success)' : syncStatus === 'error' ? 'var(--color-danger)' : 'var(--color-warning)' 
                }}>
                  {getSyncStatusText()}
                </span>
              </div>
              <button 
                onClick={() => triggerSync()} 
                disabled={syncStatus === 'syncing' || !navigator.onLine}
                className="btn-primary" 
                style={{ 
                  padding: '0.5rem', 
                  fontSize: '0.8rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.5rem'
                }}
              >
                {t('syncNowBtn')}
              </button>
            </div>

            <button 
              onClick={() => {
                signOut();
                setIsAuthModalOpen(false);
              }}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: 'rgba(239, 68, 68, 0.15)',
                border: '1px solid rgba(239, 68, 68, 0.3)',
                borderRadius: 'var(--radius-md)',
                color: '#ef4444',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)'}
            >
              {t('signOutBtn')}
            </button>
          </div>
        ) : (
          /* Форма авторизации / регистрации */
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h2 style={{ 
              fontFamily: 'var(--font-display)', 
              fontWeight: 800, 
              fontSize: '1.5rem',
              color: 'var(--text-primary)',
              textAlign: 'center'
            }}>
              {mode === 'signin' ? t('authTitleSignIn') : t('authTitleSignUp')}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {mode === 'signup' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                    {t('nameLabel')}
                  </label>
                  <div className="input-with-icon" style={{ position: 'relative' }}>
                    <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                      <UserIcon size={18} />
                    </span>
                    <input 
                      type="text" 
                      value={name} 
                      onChange={e => setName(e.target.value)} 
                      placeholder="Леонид"
                      required
                      style={{
                        width: '100%',
                        padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                        background: 'var(--border-color)',
                        border: '1px solid var(--glass-border)',
                        borderRadius: 'var(--radius-md)',
                        color: 'var(--text-primary)',
                        outline: 'none',
                        transition: 'border 0.2s'
                      }}
                      onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                      onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
                    />
                  </div>
                </div>
              )}

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {t('emailLabel')}
                </label>
                <div className="input-with-icon" style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                    <Mail size={18} />
                  </span>
                  <input 
                    type="email" 
                    value={email} 
                    onChange={e => setEmail(e.target.value)} 
                    placeholder="leonid@example.com"
                    required
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                      background: 'var(--border-color)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      transition: 'border 0.2s'
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
                  {t('passwordLabel')}
                </label>
                <div className="input-with-icon" style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', display: 'flex' }}>
                    <Lock size={18} />
                  </span>
                  <input 
                    type="password" 
                    value={password} 
                    onChange={e => setPassword(e.target.value)} 
                    placeholder="••••••••"
                    required
                    minLength={6}
                    style={{
                      width: '100%',
                      padding: '0.75rem 0.75rem 0.75rem 2.5rem',
                      background: 'var(--border-color)',
                      border: '1px solid var(--glass-border)',
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)',
                      outline: 'none',
                      transition: 'border 0.2s'
                    }}
                    onFocus={e => e.target.style.borderColor = 'var(--color-accent)'}
                    onBlur={e => e.target.style.borderColor = 'var(--glass-border)'}
                  />
                </div>
              </div>

              {/* Вывод Ошибок / Успеха */}
              {errorMsg && (
                <div style={{ 
                  color: 'var(--color-danger)', 
                  fontSize: '0.8rem', 
                  background: 'rgba(239, 68, 68, 0.1)', 
                  padding: '8px 12px', 
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '3px solid var(--color-danger)'
                }}>
                  {t('authError')}{errorMsg}
                </div>
              )}

              {successMsg && (
                <div style={{ 
                  color: 'var(--color-success)', 
                  fontSize: '0.8rem', 
                  background: 'rgba(16, 185, 129, 0.1)', 
                  padding: '8px 12px', 
                  borderRadius: 'var(--radius-sm)',
                  borderLeft: '3px solid var(--color-success)'
                }}>
                  {successMsg}
                </div>
              )}

              <button 
                type="submit" 
                disabled={loading}
                className="btn-primary" 
                style={{ 
                  width: '100%', 
                  padding: '0.85rem', 
                  marginTop: '0.5rem',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  fontWeight: 700
                }}
              >
                {loading ? t('authLoading') : mode === 'signin' ? t('signInBtn') : t('signUpBtn')}
              </button>
            </form>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              <span>{mode === 'signin' ? t('noAccount') : t('haveAccount')}</span>
              <button 
                onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: 'var(--color-accent)',
                  fontWeight: 600,
                  cursor: 'pointer',
                  padding: 0
                }}
              >
                {mode === 'signin' ? t('switchToSignUp') : t('switchToSignIn')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
