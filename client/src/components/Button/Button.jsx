import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function Button({
  label,
  bgColor = "bg-blue-600",
  route,
  onClick,
  disabled = false,
}) {
  const navigate = useNavigate();

  const handleClick = () => {
    // If disabled, do nothing
    if (disabled) return;

    // If onClick prop is provided, use it
    if (onClick) {
      onClick();
      return;
    }

    // If route prop is provided, navigate after delay
    if (route) {
      setTimeout(() => {
        navigate(route);
      }, 500);
    }
  };

  return (
    <motion.button
      whileTap={
        disabled ? {} : { y: 4, boxShadow: "0px 2px 0px rgba(0,0,0,0.2)" }
      }
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={handleClick}
      disabled={disabled}
      className={`px-6 py-3 ${bgColor} text-white font-semibold rounded-lg shadow-[0px_6px_0px_rgba(0,0,0,0.25)] cursor-pointer hover:brightness-110 active:brightness-90 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:brightness-100`}
    >
      {label}
    </motion.button>
  );
}
