import type { ShopifyProduct } from "@/lib/shopify/types";

const STATIC_REPLACEMENTS: [string, string][] = [
  ["{{m}}", "Melanocortin"],
  ["{{np}}", "neuropeptide"],
  ["{{MC_3_and_4_R}}", "MC3R and MC4R"],
  ["{{p}}", "peptide"],
  ["{{sp}}", "synthetic peptide"],
  ["{{pre}}", "preclinical"],
  ["{{syn}}", "synthetic"],
  ["{{act}}", "ACTH"],
  ["{{sc}}", "stem cell"],
  ["{{cr}}", "controlled research"],
  ["{{rc}}", "research compounds"],
  ["{{ax}}", "Adamax"],
  ["{{sm}}", "Semax"],
  ["{{ip}}", "Ipamorelin"],
  ["{{gkcu}}", "GHK - Cu"],
  ["{{bp17}}", "BPC-157"],
  ["{{tuber}}", "TB-500"],
  ["{{kv}}", "KPV"],
  ["{{lr}}", "laboratory reconstitution"],
  ["{{ba}}", "benzyl alcohol"],
  ["{{bw}}", "bacteriostatic water"],
];

export function applyStaticReplacements(text: string): string {
  let result = String(text ?? "");
  for (const [token, value] of STATIC_REPLACEMENTS) {
    result = result.replaceAll(token, value);
  }
  return result.replace(/<br\s*\/?>/g, "").replace(/<span><\/span>/g, "");
}

export function resolveProductText(product: ShopifyProduct, text: string): string {
  return applyStaticReplacements(text)
    .replaceAll("{{full_name}}", product.full_name ?? "")
    .replaceAll("{{short_name}}", product.short_name ?? "");
}

export function resolveProductDescription(product: ShopifyProduct): string {
  return resolveProductText(product, product.descriptionHtml || product.description);
}

export function getFirstParagraph(text: string): string {
  const html = String(text ?? "");
  const match = html.match(/<p[^>]*>([\s\S]*?)<\/p>/i);
  const source = match ? match[1] : html;
  const paragraph = source
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<[^>]*>/g, "")
    .split(/\r?\n/)[0]
    .replace(/\s+/g, " ")
    .trim();

  return applyStaticReplacements(paragraph);
}

export function resolveProductDescriptionText(product: ShopifyProduct): string {
  return getFirstParagraph(resolveProductDescription(product));
}

export function resolveProductMetaTitle(product: ShopifyProduct): string {
  return product.short_name || product.title;
}

export function resolveProductMetaDescription(product: ShopifyProduct): string {
  const resolved = resolveProductDescriptionText(product);
  return resolved.length > 160 ? resolved.slice(0, 157) + "..." : resolved;
}
