// Les couleurs viennent uniquement de la variante : deux classes Tailwind concurrentes (ex. deux
// `bg-*`) sont départagées par l'ordre de la feuille de style, pas par celui de `className`.
const VARIANTS = {
  accent: 'bg-accent text-dark hover:bg-accent-hover',
  dark: 'bg-dark text-white hover:bg-dark-soft',
  light: 'bg-white/80 text-gray-900 hover:bg-white',
};

/** `className` sert à la taille et à la disposition, jamais aux couleurs. */
export function Button({
  variant = 'accent',
  type = 'button',
  children,
  className = '',
  ...props
}) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 font-bold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
