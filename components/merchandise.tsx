type Product = {
    slug: string;
    name: string;
    summary: string | null;
    image: string | null;
    variants: { name: string; priceCents: number }[];
};

async function merchandise(): Promise<Product[]> {
    const origin = process.env.COFFEESHOP_COMMERCE_ORIGIN;
    const key = process.env.COFFEESHOP_COMMERCE_READ_KEY;
    if (!origin || !key || !/^commerce_read_[a-f0-9]{64}$/.test(key)) return [];

    try {
        const url = new URL(origin);
        if (url.protocol !== "https:" || url.origin !== origin.replace(/\/$/, "")) return [];
        const response = await fetch(new URL("/api/commerce/v1/products", url), {
            headers: { Authorization: `Bearer ${key}` },
            cache: "no-store",
            redirect: "error",
            signal: AbortSignal.timeout(2500),
        });
        if (!response.ok) return [];
        const { products, storefront } = await response.json();
        if (storefront?.brand !== "Molly's Specialty Sweets") return [];
        if (!Array.isArray(products)) return [];
        return products.filter((item: Product) =>
            typeof item?.slug === "string" && typeof item.name === "string" &&
            (item.summary === null || typeof item.summary === "string") &&
            (item.image === null || (typeof item.image === "string" && item.image.startsWith("https://"))) &&
            Array.isArray(item.variants) && item.variants.length > 0 &&
            item.variants.every(v => Number.isSafeInteger(v?.priceCents) && v.priceCents >= 0)
        );
    } catch {
        return [];
    }
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default async function Merchandise() {
    const products = await merchandise();
    if (!products.length) return null;

    return (
        <section aria-labelledby="merchandise-heading" className="mx-auto max-w-7xl px-5 pb-20 sm:px-8">
            <h2 id="merchandise-heading" className="font-serif text-4xl font-semibold text-neutral-950">Bakery merchandise</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {products.map(({ slug, name, image, summary, variants }) => {
                    const prices = variants.map(v => v.priceCents);
                    const min = Math.min(...prices);
                    const max = Math.max(...prices);
                    return (
                        <article key={slug} className="overflow-hidden rounded-3xl border border-pink-100 bg-white text-neutral-900 shadow-sm">
                            {image && (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img src={image} alt={name} loading="lazy" referrerPolicy="no-referrer"
                                    className="aspect-square w-full bg-white object-contain" />
                            )}
                            <div className="space-y-2 p-5">
                                <h3 className="text-xl font-semibold">{name}</h3>
                                <p className="font-semibold text-pink-700">{usd.format(min / 100)}{max !== min && ` - ${usd.format(max / 100)}`}</p>
                                {summary && <p className="text-sm leading-6">{summary}</p>}
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
