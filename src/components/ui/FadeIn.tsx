import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

type FadeInProps = HTMLMotionProps<"div"> & {
  children: ReactNode;
  delay?: number;
  y?: number;
};

/**
 * A subtle, safe page-load fade-in. Animates only `opacity` and a gentle
 * `y` slide on mount and settles to the exact same final layout, so it never
 * causes persistent content shifting or hides elements.
 */
export function FadeIn({ children, delay = 0, y = 14, ...rest }: FadeInProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: "easeOut" }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}
