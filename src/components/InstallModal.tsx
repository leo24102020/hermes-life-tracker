import React from 'react';
import { useApp } from '../context/AppContext';
import { X, Share, PlusSquare, Monitor, Smartphone, Download } from 'lucide-react';

export const InstallModal: React.FC = () => {
  const { isInstallModalOpen, setIsInstallModalOpen, deferredPrompt, installPWA, t } = useApp();

  if (!isInstallModalOpen) return null;

  const handleOverlayClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).classList.contains('modal-overlay')) {
      setIsInstallModalOpen(false);
    }
  };

  // Проверяем устройство пользователя
  const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;
  const isIOS = /iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream;
  const isAndroid = /android/i.test(userAgent);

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
        maxWidth: '450px',
        padding: '2rem',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--glass-border)',
        boxShadow: 'var(--shadow-lg)',
        position: 'relative',
        animation: 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
      }}>
        {/* Кнопка закрытия */}
        <button 
          onClick={() => setIsInstallModalOpen(false)}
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

        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'center' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: '50%',
            background: 'var(--color-accent-dim)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'var(--color-accent)',
            margin: '0 auto',
            boxShadow: '0 0 15px var(--color-accent-dim)'
          }}>
            <Download size={28} />
          </div>

          <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1.5rem', color: 'var(--text-primary)' }}>
            {t('installTitle')}
          </h2>
          
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
            {t('installDesc')}
          </p>

          <hr style={{ border: 'none', borderTop: '1px solid var(--border-color)', margin: '0.25rem 0' }} />

          {/* Инструкции по установке в зависимости от платформы */}
          <div style={{ textAlign: 'left', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            
            {/* Блок iOS (Safari) */}
            {(isIOS || (!isAndroid && !deferredPrompt)) && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                gap: '0.75rem'
              }}>
                <div style={{ color: 'var(--color-accent)', marginTop: '2px' }}><Smartphone size={20} /></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Установка на iPhone / iPad (Safari)</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    1. Нажмите на кнопку **«Поделиться»** (<span style={{ display: 'inline-flex', alignSelf: 'center', verticalAlign: 'middle' }}><Share size={14} /></span>) в панели управления Safari.<br/>
                    2. В появившемся меню прокрутите вниз и выберите **«На экран Домой»** (<span style={{ display: 'inline-flex', alignSelf: 'center', verticalAlign: 'middle' }}><PlusSquare size={14} /></span>).
                  </span>
                </div>
              </div>
            )}

            {/* Блок автоматической установки (Android / PC) */}
            {deferredPrompt && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                gap: '0.75rem',
                flexDirection: 'column'
              }}>
                <div style={{ display: 'flex', gap: '0.75rem' }}>
                  <div style={{ color: 'var(--color-accent)', marginTop: '2px' }}>
                    {isAndroid ? <Smartphone size={20} /> : <Monitor size={20} />}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>
                      {isAndroid ? 'Установка на Android' : 'Установка на компьютер'}
                    </span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {isAndroid ? t('installAndroidGuide') : t('installPCGuide')}
                    </span>
                  </div>
                </div>

                <button 
                  onClick={() => {
                    installPWA();
                    setIsInstallModalOpen(false);
                  }}
                  className="btn-primary"
                  style={{
                    width: '100%',
                    padding: '0.65rem',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem'
                  }}
                >
                  <Download size={16} />
                  {t('installAppBtn')}
                </button>
              </div>
            )}

            {/* Запасной блок для прочих систем, если prompt не сработал */}
            {!deferredPrompt && !isIOS && (
              <div style={{
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                borderRadius: 'var(--radius-md)',
                padding: '1rem',
                display: 'flex',
                gap: '0.75rem'
              }}>
                <div style={{ color: 'var(--color-accent)', marginTop: '2px' }}><Monitor size={20} /></div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <span style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--text-primary)' }}>Как установить:</span>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
                    Нажмите на иконку в виде плюса или стрелочки в правом верхнем углу (в адресной строке браузера), чтобы установить приложение Hermes Life на ваш ПК или телефон.
                  </span>
                </div>
              </div>
            )}

          </div>

          <button 
            onClick={() => setIsInstallModalOpen(false)}
            style={{
              width: '100%',
              padding: '0.75rem',
              background: 'var(--border-color)',
              border: '1px solid var(--glass-border)',
              borderRadius: 'var(--radius-md)',
              color: 'var(--text-primary)',
              fontWeight: 600,
              cursor: 'pointer',
              transition: 'all 0.2s',
              marginTop: '0.5rem'
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'var(--border-color)'}
          >
            {t('closeBtn')}
          </button>
        </div>
      </div>
    </div>
  );
};
