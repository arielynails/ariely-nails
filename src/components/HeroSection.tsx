import Image from "next/image";

function HeroPhoto({
  src,
  alt,
  className,
  priority,
}: {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <div
      className={`relative aspect-[3/4] shrink-0 overflow-hidden rounded-xl shadow-[0_8px_28px_rgba(232,121,169,0.18)] ring-1 ring-pink-muted/60 ${className ?? ""}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        priority={priority}
        className="object-cover"
        sizes="(max-width: 640px) 28vw, 13rem"
      />
    </div>
  );
}

export function HeroSection({
  title,
  subtitle,
  cta,
  photoAlt,
}: {
  title: string;
  subtitle: string;
  cta: string;
  photoAlt: string;
}) {
  const ctaClass =
    "hero-cta-shine relative mx-auto inline-flex min-h-12 w-max max-w-full shrink-0 items-center justify-center overflow-hidden whitespace-nowrap rounded-xl px-5 text-sm font-semibold text-white transition active:scale-[0.98] sm:px-8 sm:text-base";

  return (
    <section className="safe-x overflow-hidden">
      <div className="mx-auto flex max-w-5xl items-stretch justify-center gap-2 px-3 py-10 sm:gap-5 sm:px-4 sm:py-14 md:gap-8 md:py-20">
        <HeroPhoto
          src="/hero-left.jpg"
          alt={photoAlt}
          priority
          className="w-[26%] max-w-[6.75rem] sm:max-w-[10rem] md:max-w-[12.5rem]"
        />

        <div className="flex min-w-0 flex-1 flex-col self-stretch px-1 sm:px-2">
          <div className="flex flex-1 flex-col justify-center text-center">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl lg:text-5xl">
              {title}
            </h1>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-foreground/70 sm:mt-3 sm:text-base md:max-w-md md:text-lg">
              {subtitle}
            </p>
          </div>
          <a href="#agendar" className={`${ctaClass} mt-4 shrink-0 pb-0.5 sm:mt-6 md:mt-8`}>
            {cta}
          </a>
        </div>

        <HeroPhoto
          src="/hero-right.jpg"
          alt={photoAlt}
          priority
          className="w-[26%] max-w-[6.75rem] sm:max-w-[10rem] md:max-w-[12.5rem]"
        />
      </div>
    </section>
  );
}