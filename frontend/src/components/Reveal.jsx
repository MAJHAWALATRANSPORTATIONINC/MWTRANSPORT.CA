import { motion, useReducedMotion } from "framer-motion";

export const Reveal = ({ children, delay = 0, className = "", ...rest }) => {
  const reduced = useReducedMotion();
  if (reduced) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{ duration: 0.75, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

export const Eyebrow = ({ children }) => (
  <p className="font-mono-accent text-xs font-semibold uppercase tracking-[0.3em] text-orange-500">{children}</p>
);

export const SectionHeading = ({ eyebrow, title, description, align = "left" }) => (
  <Reveal className={align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"}>
    <Eyebrow>{eyebrow}</Eyebrow>
    <h2 className="font-condensed mt-4 text-3xl font-extrabold uppercase leading-[0.95] tracking-tight text-white sm:text-4xl lg:text-5xl">
      {title}
    </h2>
    {description && <p className="mt-5 text-base leading-relaxed text-slate-400 sm:text-lg">{description}</p>}
  </Reveal>
);
