import { motion, AnimatePresence } from "framer-motion";

const Wallpaper = ({ currentWallpaper = "/images/macos-dark-abstract.jpg" }) => {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none select-none overflow-hidden bg-black">
      <AnimatePresence mode="popLayout">
        <motion.img
          key={currentWallpaper}
          src={currentWallpaper}
          initial={{ opacity: 0.4, scale: 1.02 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0.4 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="w-full h-full object-cover select-none"
          alt="macOS Desktop Wallpaper"
          draggable={false}
        />
      </AnimatePresence>
      {/* Subtle atmospheric vignette and edge scrims for crisp UI contrast */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(0,0,0,0.04) 0%, rgba(0,0,0,0.34) 100%), linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 82%, rgba(0,0,0,0.36) 100%)",
        }}
      />
    </div>
  );
};

export default Wallpaper;
