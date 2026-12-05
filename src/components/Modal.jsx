import { useEffect, useRef } from "react";
import { X } from "lucide-react";

/**
 * Accessible modal: ESC to close, click-outside to close, focus moved into the
 * dialog on open and restored to the opener on close.
 *
 * @param {object} props
 * @param {string} props.title
 * @param {boolean} props.open
 * @param {() => void} props.onClose
 * @param {React.ReactNode} props.children
 * @param {React.ReactNode} [props.footer]
 */
export default function Modal({ title, open, onClose, children, footer }) {
  const dialogRef = useRef(null);
  const lastFocusedRef = useRef(null);
  // Parents pass inline handlers, so onClose gets a new identity on every
  // render (i.e. on every keystroke typed into a field inside the modal).
  // Keeping it in a ref lets the effect below depend on `open` alone; otherwise
  // its cleanup/rerun cycle yanked focus out of the input after each character.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return undefined;
    lastFocusedRef.current = document.activeElement;
    const node = dialogRef.current;
    if (node) {
      // Prefer a text field (naming/typing is the common case) over the first
      // focusable element, which is the close button in this dialog's markup.
      const target =
        node.querySelector(
          'input:not([disabled]):not([type="hidden"]), textarea:not([disabled]), select:not([disabled]), [contenteditable="true"]'
        ) || node.querySelector('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])');
      target?.focus();
    }

    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current?.();
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      if (lastFocusedRef.current instanceof HTMLElement) {
        lastFocusedRef.current.focus();
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="notebook-modal-overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className="notebook-modal-content"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="notebook-modal-head">
          <h3>{title}</h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        {children}
        {footer ? <div className="notebook-modal-foot">{footer}</div> : null}
      </div>
    </div>
  );
}
