import Image from 'next/image';

export const rp = (n: number) => `Rp ${n.toLocaleString('id-ID')}`;

// items is stored as JSON and can come back as a string
export const parseItems = (items: unknown): string[] =>
  Array.isArray(items) ? items : typeof items === 'string' ? JSON.parse(items || '[]') : [];

export default function PrebuildCard({
  src,
  alt,
  title,
  subtitle,
  price,
  items,
  discountPrice,
  onSelect,
}: {
  src: string | null;
  alt: string;
  title: string;
  subtitle?: string | null;
  price: number;
  items: unknown;
  discountPrice?: number;
  onSelect?: () => void;
}) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-rakitin-blue text-white transition-colors focus-within:border-rakitin-orange hover:border-white/30">
      <div className="relative aspect-square overflow-hidden bg-rakitin-bg">
        <Image
          src={src || '/images/fallback-img.png'}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:scale-105 motion-reduce:transition-none"
        />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-ttSquares text-2xl leading-tight">
          {onSelect ? (
            <button type="button" onClick={onSelect} className="text-left after:absolute after:inset-0 focus-visible:outline-none">
              {title}
            </button>
          ) : (
            title
          )}
        </h3>
        {subtitle && <p className="mt-1 text-white/60">{subtitle}</p>}

        <ul className="mt-4 divide-y divide-white/10 border-y border-white/10 text-sm text-white/75">
          {parseItems(items).map((item, index) => (
            <li key={index} className="py-1.5">{item}</li>
          ))}
        </ul>

        <div className="mt-auto flex items-baseline gap-3 pt-5">
          <span className="text-2xl font-semibold text-rakitin-orange">{rp(price)}</span>
          {!!discountPrice && (
            <span className="text-sm text-white/45 line-through">{rp(discountPrice)}</span>
          )}
        </div>
      </div>
    </article>
  );
}
