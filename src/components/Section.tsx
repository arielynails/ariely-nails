import type { ReactNode } from "react";

export function Section({
  id,
  title,
  subtitle,
  children,
}: {
  id: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className="scroll-mt-[4.5rem] py-10 md:scroll-mt-24 md:py-16">
      <div className="safe-x mx-auto max-w-6xl px-4">
        <div className="mb-8 max-w-xl">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground md:text-[1.65rem]">
            {title}
          </h2>
          {subtitle && <p className="mt-2 text-sm text-foreground/60 md:text-base">{subtitle}</p>}
        </div>
        {children}
      </div>
    </section>
  );
}