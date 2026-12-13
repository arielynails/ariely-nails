import Image from "next/image";

const SIZES = {
  md: "w-48 max-w-full aspect-[3/4] sm:w-52",
  lg: "w-56 max-w-full aspect-[3/4] sm:w-64 md:w-72",
} as const;

/** Foto retangular (formato retrato), alinhada ao hero. */
export function ArielyPortrait({
  size = "lg",
  priority,
}: {
  size?: keyof typeof SIZES;
  priority?: boolean;
}) {
  return (
    <div
      className={`relative mx-auto shrink-0 overflow-hidden rounded-xl bg-pink-soft shadow-[0_8px_28px_rgba(232,121,169,0.18)] ring-1 ring-pink-muted/60 ${SIZES[size]}`}
    >
      <Image
        src="/ariely-portrait.jpg"
        alt="Ariely"
        fill
        priority={priority}
        sizes={size === "lg" ? "(max-width: 640px) 224px, 288px" : "208px"}
        className="object-cover object-[50%_18%]"
      />
    </div>
  );
}