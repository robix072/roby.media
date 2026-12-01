import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Arrow from "@/components/arrow";
import { site, showcase } from "@/content/site";

export const metadata: Metadata = {
  title: `${site.portfolio.title.replace(/\.$/, "")} — ${site.name}`,
  description: site.portfolio.description,
};

/** Every piece in src/content/showcase.ts, in its order. */
export default function PortfolioPage() {
  return (
    <>
      <header className="header page-header">
        <Link href="/" className="wordmark" aria-label={`${site.name}, ${site.ui.home}`}>
          <Image src="/logo.svg" alt="" width={600} height={134} priority />
        </Link>
        <Link className="text-link" href="/">
          {site.portfolio.back}
          <Arrow />
        </Link>
      </header>
      <main id="main" className="archive section-space">
        <div className="section-heading">
          <p className="eyebrow">
            {site.portfolio.label} <span className="count">({showcase.length})</span>
          </p>
          <div>
            <h1>{site.portfolio.title}</h1>
            <p className="section-description">{site.portfolio.description}</p>
          </div>
        </div>
        <ul className="archive-grid">
          {showcase.map((item) => (
            <li key={item.src}>
              <div className="archive-media">
                {item.type === "video" ? (
                  <video
                    src={item.src}
                    poster={item.poster}
                    controls
                    muted
                    playsInline
                    preload="none"
                    aria-label={item.alt}
                  />
                ) : (
                  <Image
                    src={item.src}
                    alt={item.alt}
                    fill
                    sizes="(max-width: 700px) 100vw, (max-width: 1100px) 50vw, 33vw"
                  />
                )}
              </div>
              <div className="archive-meta">
                <h2>{item.title}</h2>
                <span>{item.kind}</span>
              </div>
              {item.href && (
                <a className="text-link" href={item.href} target="_blank" rel="noreferrer">
                  {site.portfolio.live}
                  <Arrow diagonal />
                </a>
              )}
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
