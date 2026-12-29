import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';

// Auto-recover once if browser cached an old index.html pointing to stale JS chunks after deploy
const CHUNK_RELOAD_KEY = 'onetouch_chunk_reload_v1';
window.addEventListener('vite:preloadError', (event) => {
  event.preventDefault();
  try {
    if (!sessionStorage.getItem(CHUNK_RELOAD_KEY)) {
      sessionStorage.setItem(CHUNK_RELOAD_KEY, '1');
      window.location.reload();
    }
  } catch {
    window.location.reload();
  }
});

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Lỗi hiển thị giao diện',
    };
  }

  componentDidCatch(error, info) {
    console.error('OneTouch ErrorBoundary caught:', error, info);
  }

  handleResetAndReload = () => {
    try {
      localStorage.removeItem('onehub_ecosystem_state_v2');
      localStorage.removeItem('tmg_claimed_voucher_500k_v1');
      sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    } catch {
      // Ignore storage errors
    }
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: '#090D14',
            color: '#F8FAFC',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
          }}
        >
          <div
            style={{
              maxWidth: '460px',
              width: '100%',
              backgroundColor: '#0F172A',
              border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: '24px',
              padding: '28px',
              textAlign: 'center',
            }}
          >
            <h1 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>
              Đang cập nhật phiên bản mới
            </h1>
            <p style={{ fontSize: '14px', color: '#94A3B8', lineHeight: 1.6, marginBottom: '20px' }}>
              Trình duyệt vừa giữ dữ liệu bộ nhớ đệm cũ của OneTouch. Nhấn nút bên dưới để làm mới trang ngay.
            </p>
            <button
              type="button"
              onClick={this.handleResetAndReload}
              style={{
                backgroundColor: '#FF5722',
                color: '#FFFFFF',
                border: 'none',
                borderRadius: '9999px',
                padding: '12px 24px',
                fontSize: '14px',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              Làm mới &amp; Tải lại trang
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
);
