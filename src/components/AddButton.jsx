export default function AddButton({ label, onClick }) {
  return (
    <button className="add-button" onClick={onClick}>
      <svg
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M7 1V13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M1 7H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
      <span>{label || 'add item'}</span>
    </button>
  );
}
