import { NextRequest, NextResponse } from 'next/server';
import { PRODUCTS } from '@/data/catalog';
import { FaceScanResult, Language } from '@/types/skincare';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      message?: string;
      lang?: Language;
      latestScan?: FaceScanResult | null;
    };

    const q = (body.message ?? '').toLowerCase();
    const lang: Language = body.lang === 'en' ? 'en' : 'id';
    const scan = body.latestScan;

    let replyId = '';
    let replyEn = '';
    let suggestedSlug = 'la-prairie-skin-caviar-luxe-cream';

    if (q.includes('hamil') || q.includes('menyusui') || q.includes('pregnan') || q.includes('retinol')) {
      suggestedSlug = 'creme-de-la-mer-moisturizing-cream';
      replyId =
        'Untuk masa kehamilan atau menyusui, hindari **Clé de Peau Supreme Retinol Elixir** karena mengandung turunan Vitamin A murni. Sebagai gantinya, kami sangat merekomendasikan **Crème de la Mer** (Miracle Broth™) untuk menjaga kelembapan barrier, atau **La Prairie Skin Caviar Luxe Cream** dan **Sulwhasoo Ginsenomics™ Cream** yang mengencangkan kontur berbasis peptida tanpa retinoid.';
      replyEn =
        'During pregnancy or nursing, please avoid **Clé de Peau Supreme Retinol Elixir** (Vitamin A derivative). Instead, our clinical curation recommends **Crème de la Mer** (Miracle Broth™) for barrier comfort, or **La Prairie Skin Caviar Luxe Cream** and **Sulwhasoo Ginsenomics™ Cream**, which sculpt contours using biomimetic peptides completely free of retinoids.';
    } else if (q.includes('fungal') || q.includes('jerawat') || q.includes('pori') || q.includes('berminyak') || q.includes('acne') || q.includes('oily')) {
      suggestedSlug = 'dior-prestige-la-micro-huile-de-rose';
      replyId =
        'Untuk kulit kombinasi-berminyak atau rentan sumbatan pori (comedogenic), hindari mengoleskan krim oklusif tebal seperti *Crème de la Mer* (Comedogenic Level 4) secara berlebihan di area T-zone. Pilih tekstur mikro-fluida ringan Level 1 seperti **Dior Prestige La Micro-Huile de Rose** atau **Clé de Peau The Serum**. Catatan: jika Anda rentan *fungal acne* (Malassezia), perhatikan pemakaian fermentasi tinggi seperti *SK-II Pitera™*.';
      replyEn =
        'For oily T-zones or pore-congestion concerns, apply rich occlusive balms like *Crème de la Mer* (Comedogenic Level 4) sparingly. Opt for Comedogenic Level 1 micro-fluids such as **Dior Prestige La Micro-Huile de Rose** or **Clé de Peau The Serum**. Note: if prone to Malassezia (fungal) sensitivity, patch-test high-ferment essences like *SK-II Pitera™*.';
    } else if (q.includes('konflik') || q.includes('bentrok') || q.includes('campur') || q.includes('conflict') || q.includes('aha') || q.includes('layer')) {
      suggestedSlug = 'chanel-sublimage-lessence-lumiere-aha';
      replyId =
        'Aturan emas pelapisan bahan aktif L’ÉCLAT: **jangan menumpuk Pure Retinol dan Eksfoliasi AHA dalam satu waktu** karena memicu iritasi barrier. Gunakan **Chanel Sublimage L’Essence Lumière (AHA)** di Pagi Hari bersama SPF 50, dan gunakan **Clé de Peau Retinol Elixir** khusus di Malam Hari.';
      replyEn =
        'L’ÉCLAT’s golden layering rule: **never stack Pure Retinol with resurfacing AHAs in the same session** to prevent barrier stripping. Apply **Chanel Sublimage L’Essence Lumière (AHA)** in the Morning followed by SPF 50, and reserve **Clé de Peau Retinol Elixir** strictly for Evening use.';
    } else if (q.includes('rahang') || q.includes('kontur') || q.includes('lifting') || q.includes('jaw') || q.includes('kencang')) {
      suggestedSlug = 'la-prairie-skin-caviar-luxe-cream';
      replyId =
        'Untuk pengencangan kontur rahang (*V-line mandibular sculpting*) dan kepadatan tulang pipi, **La Prairie Skin Caviar Luxe Cream** (Caviar Premier™) adalah rekomendasi nomor satu kami. Aplikasikan dengan teknik pijat buku jari dari dagu naik menuju cuping telinga selama 5 tarikan napas.';
      replyEn =
        'For mandibular V-line sculpting and cheekbone density, **La Prairie Skin Caviar Luxe Cream** (Caviar Premier™) is our premier recommendation. Pair it with upward knuckle glides from the chin toward the earlobe for 5 slow breaths.';
    } else {
      const topProduct =
        scan?.primaryFocus === 'barrier'
          ? PRODUCTS[1]
          : scan?.primaryFocus === 'brightening'
            ? PRODUCTS[3]
            : PRODUCTS[0];
      suggestedSlug = topProduct.slug;
      replyId = scan
        ? `Berdasarkan pemetaan wajah Anda (${scan.summaryHeadline.id} — Elastisitas ${scan.metrics.cheekElasticity}%, Hidrasi ${scan.metrics.hydration}%), fokus utama Anda adalah **${topProduct.brandName} ${topProduct.name}** dengan bahan kunci *${topProduct.signatureActive}*. Anda juga dapat menanyakan keamanan ibu hamil, risiko comedogenic, atau urutan pakai AM/PM kepada saya.`
        : `Selamat datang di **L’ÉCLAT Luxury Concierge**. Untuk profil awal Anda, **${topProduct.brandName} ${topProduct.name}** (*${topProduct.signatureActive}*) memberikan keseimbangan ideal antara pengencangan kontur dan nutrisi seluler. Tanyakan saya mengenai kecocokan bahan aktif, kulit sensitif, atau keamanan kehamilan.`;
      replyEn = scan
        ? `Based on your facial telemetry (${scan.summaryHeadline.en} — Elasticity ${scan.metrics.cheekElasticity}%, Hydration ${scan.metrics.hydration}%), your primary match is **${topProduct.brandName} ${topProduct.name}** powered by *${topProduct.signatureActive}*. Feel free to ask me about pregnancy safety, comedogenic levels, or AM/PM layering.`
        : `Welcome to the **L’ÉCLAT Luxury Concierge**. We recommend exploring **${topProduct.brandName} ${topProduct.name}** (*${topProduct.signatureActive}*) for sculptural firmness and cellular nutrition. Ask me anything about active conflicts, sensitive barriers, or pregnancy-safe routines.`;
    }

    return NextResponse.json({
      reply: lang === 'id' ? replyId : replyEn,
      suggestedSlug,
    });
  } catch {
    return NextResponse.json(
      {
        reply:
          'Mohon maaf, layanan Concierge sedang menyegarkan katalog. Silakan coba sesaat lagi.',
      },
      { status: 200 }
    );
  }
}
