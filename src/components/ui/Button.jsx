export function Button({ children, className = "", ...props }) {
  return (
    <button
      className={`px-6 py-2 rounded-full font-semibold bg-[#636CCB] text-white hover:bg-[#4E54B0] transition-all duration-300 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
