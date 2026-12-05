export default function Chip({ icon: Icon, pressed = false, onClick, children }) {
  return (
    <button className="chip" type="button" aria-pressed={pressed} onClick={onClick}>
      {Icon && <Icon size={16} aria-hidden="true" />}
      {children}
    </button>
  );
}
