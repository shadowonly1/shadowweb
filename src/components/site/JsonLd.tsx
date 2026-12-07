/**
 * Données structurées JSON-LD (échappement de « < » pour éviter toute injection).
 * Plusieurs entités sont regroupées dans un seul objet `@graph` : le script reste un objet
 * avec un `@context` à la racine (certains lecteurs JSON-LD plantent sur un tableau nu).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  const doc = Array.isArray(data)
    ? { "@context": "https://schema.org", "@graph": data.map(({ "@context": _ctx, ...rest }) => rest) }
    : data;
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(doc).replace(/</g, "\\u003c") }} />;
}
