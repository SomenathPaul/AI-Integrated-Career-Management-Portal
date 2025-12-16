import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function Button({ label, bgColor = "bg-blue-600", route }) {
  const navigate = useNavigate();

  const handleClick = () => {
    setTimeout(() => {
      navigate(route); // go to another page after 1 second
    }, 500);
  };

  return (
    <motion.button
      whileTap={{ y: 4, boxShadow: "0px 2px 0px rgba(0,0,0,0.2)" }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      onClick={handleClick}
      className={`px-6 py-3 ${bgColor} text-white font-semibold rounded-lg shadow-[0px_6px_0px_rgba(0,0,0,0.25)] cursor-pointer hover:brightness-110 active:brightness-90`}
    >
      {label}
    </motion.button>
  );
}
