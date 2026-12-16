import { listStoreProducts } from "./products";

type Product = {
  handle: string;
  title: string;
  images?: string[];
  types: string[];
  typePrices: Record<string, number>;
  colors?: string[];
  sizes?: string[];
};

export async function validateCart(raw: any[]) {
  if (!Array.isArray(raw) || !raw.length || raw.length > 30) throw new Error("Invalid cart");
  const catalogue = await listStoreProducts() as Product[];
  const result = [] as any[];

  for (const input of raw) {
    const title = String(input?.title || "").trim();
    const variant = String(input?.variant || "").trim();
    const qty = input?.qty;
    if (!Number.isSafeInteger(qty) || qty < 1 || qty > 10) throw new Error("Invalid quantity");
    const isGediTitle = title === "Certified Gedi" || title === "Certified Gadi";
    const p = catalogue.find(x => x.title === title || (x.handle === "certified-gadi" && isGediTitle));
    if (!p) throw new Error(`Unknown product: ${title}`);
    const parts = variant.split("/").map((x: string) => x.trim());
    const type = parts[0] || p.types[0];
    const color = parts[1] || "";
    const size = parts[2] || "";
    if (!p.types.includes(type) || typeof p.typePrices[type] !== "number") throw new Error(`Invalid variant: ${title}`);
    const unitPrice = Math.round(p.typePrices[type]);
    if (!Number.isSafeInteger(unitPrice) || unitPrice < 1) throw new Error("Invalid catalog price");
    if (color && p.colors?.length && !p.colors.map(c => c.toLowerCase()).includes(color.toLowerCase())) throw new Error(`Invalid color: ${title}`);
    if (size && p.sizes?.length && !p.sizes.includes(size)) throw new Error(`Invalid size: ${title}`);
    const fit = ({ "Regular Tee": "regular", "Oversized Tee": "oversized", Hoodie: "hoodie" } as Record<string, string>)[type];
    const shade = color.toLowerCase();
    const image = p.handle === "certified-gadi" && fit && ["black","white"].includes(shade)
      ? p.images?.find(src => src.endsWith(`/${fit}-${shade}.webp`))
      : undefined;
    result.push({
      productId: p.handle,
      title: p.title,
      variant,
      color,
      size,
      type,
      unitPrice,
      quantity: qty,
      image: image || p.images?.[0] || ""
    });
  }
  return result;
}
