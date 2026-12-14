import { useEffect, useRef } from 'react';
import Icon from './Icon.jsx';

function ConfirmDialog({ open, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-dialog"
      aria-labelledby="logout-title"
      aria-describedby="logout-description"
      onCancel={(event) => {
        event.preventDefault();
        onCancel();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onCancel();
      }}
    >
      <div className="dialog-mark"><Icon name="logout" size={22} /></div>
      <p className="eyebrow">END THIS SESSION</p>
      <h2 id="logout-title">Ready to sign out?</h2>
      <p id="logout-description" className="dialog-copy">You can sign back in anytime with your email and password.</p>
      <div className="dialog-actions">
        <button className="button button-quiet" type="button" onClick={onCancel}>Stay here</button>
        <button className="button button-danger" type="button" onClick={onConfirm}>Sign out</button>
      </div>
    </dialog>
  );
}

export default ConfirmDialog;
