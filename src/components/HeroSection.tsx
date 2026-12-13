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
  return (
    <section className="safe-x overflow-hidden">
      <div className="mx-auto flex max-w-5xl items-center justify-center gap-2 px-3 py-10 sm:gap-5 sm:px-4 sm:py-14 md:gap-8 md:py-20">
        <HeroPhoto
          src="/hero-left.jpg"
          alt={photoAlt}
          priority
          className="w-[26%] max-w-[6.75rem] sm:max-w-[10rem] md:max-w-[12.5rem]"
        />

        <div className="min-w-0 flex-1 px-1 text-center sm:px-2">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl md:text-4xl lg:text-5xl">
            {title}
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-foreground/70 sm:mt-4 sm:text-base md:max-w-md md:text-lg">
            {subtitle}
          </p>
          <a
            href="#agendar"
            className="mx-auto mt-6 inline-flex min-h-12 w-full max-w-[17rem] items-center justify-center rounded-xl bg-pink-strong px-6 text-base font-semibold text-white shadow-sm transition active:opacity-90 sm:mt-8 sm:w-auto sm:max-w-none sm:px-8"
          >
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