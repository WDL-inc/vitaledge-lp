// Keep the FAQ structured data aligned with the answers visible on the homepage.
type Faq = { readonly q: string; readonly a: string };

function removeRemoteFaqPage(node: unknown): unknown[] {
  if (!node || typeof node !== "object" || Array.isArray(node)) return [node];

  const record = node as Record<string, unknown>;
  const types = Array.isArray(record["@type"]) ? record["@type"] : [record["@type"]];
  if (types.includes("FAQPage")) return [];

  // Some JSON-LD providers group nodes in an @graph.
  if (Array.isArray(record["@graph"])) {
    return [{ ...record, "@graph": record["@graph"].flatMap(removeRemoteFaqPage) }];
  }
  return [node];
}

export function withHomepageFaqSchema(remote: unknown[] | null, faqs: readonly Faq[]) {
  return [
    ...(remote ?? []).flatMap(removeRemoteFaqPage),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ];
}
