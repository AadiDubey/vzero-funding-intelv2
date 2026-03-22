import { FadeIn } from "./fade-in";

interface SectionProps {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export function Section({ title, subtitle, children, className = "" }: SectionProps) {
  return (
    <section className={`mx-auto max-w-[1200px] px-8 py-14 ${className}`}>
      <FadeIn>
        {(title || subtitle) && (
          <div className="mb-8">
            {title && (
              <h2 className="text-xs font-medium tracking-[0.2em] uppercase text-surface-400">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="mt-2 text-lg font-light text-surface-50 leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        )}
        {children}
      </FadeIn>
    </section>
  );
}
