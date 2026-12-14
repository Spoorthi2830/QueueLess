import Icon from './Icon.jsx';

function Toast({ toast, onDismiss }) {
  if (!toast) return null;

  return (
    <div className={`toast toast-${toast.type}`} role={toast.type === 'error' ? 'alert' : 'status'} aria-live="polite">
      <span className="toast-icon"><Icon name={toast.type === 'error' ? 'close' : 'check'} size={17} /></span>
      <p>{toast.message}</p>
      <button className="toast-dismiss" type="button" onClick={onDismiss} aria-label="Dismiss notification">
        <Icon name="close" size={16} />
      </button>
    </div>
  );
}

export default Toast;
