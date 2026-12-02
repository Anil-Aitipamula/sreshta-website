import { Suspense } from 'react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Categories from '@/components/Categories';
import BestsellersShowcase from '@/components/BestsellersShowcase';
import WhatsAppVideoLounge from '@/components/WhatsAppVideoLounge';
import LatestCollections from '@/components/LatestCollections';
import CuratedStyles from '@/components/CuratedStyles';
import Testimonials from '@/components/Testimonials';
import PromiseSection from '@/components/Promise';
import Footer from '@/components/Footer';

export const dynamic = 'force-dynamic';

const API_URL =
  process.env.BACKEND_URL?.trim().replace(/\/$/, '') ||
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, '') ||
  'http://127.0.0.1:4001';

const EMPTY_LANDING = {
  goldCategories: [],
  silverCategories: [],
  collections: [],
  curatedSlots: [],
  curatedTitles: [],
  testimonialsImages: [],
  testimonialsNames: [],
  testimonialsTexts: [],
  promise: [],
  landing_visibility: {},
};

async function getMeta() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${API_URL}/api/site/landing/content`, {
      cache: 'no-store',
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) return EMPTY_LANDING;
    return await res.json();
  } catch {
    return EMPTY_LANDING;
  }
}

async function LandingContent() {
  const meta = await getMeta();
  const vis = (meta?.landing_visibility || {}) as Record<string, boolean>;

  return (
    <>
      {/* 1. Lumière-Style Fine Jewellery Hero (Integrated Trust Pillars) */}
      {!vis.hideHero ? <Hero meta={meta?.hero} /> : null}

      {/* 2. Categories Showcase with Filter Pills Below */}
      {!vis.hideCategories ? (
        <Categories
          goldLive={meta?.goldCategories}
          silverLive={meta?.silverCategories}
          config={meta?.homepage_categories}
        />
      ) : null}

      {/* 4. Signature Bestsellers Grid with Direct WhatsApp Order */}
      {!vis.hideOffers ? <BestsellersShowcase config={meta?.bestsellers} /> : null}

      {/* 5. Live WhatsApp Video Call Shopping VIP Lounge */}
      {!vis.hideBanner ? (
        <WhatsAppVideoLounge
          liveImage={
            meta?.standaloneBanner?.banner ||
            meta?.standaloneBanner?.url ||
            meta?.standaloneBanner?.filename
          }
          config={meta?.video_lounge}
        />
      ) : null}

      {/* 6. Curated Occasion Collections (Bridal, Solitaires, Everyday) */}
      {!vis.hideCollections ? (
        <LatestCollections
          live={meta?.collections || []}
          btnLink={meta?.collectionsBtnLink}
          config={meta?.collections_config}
        />
      ) : null}

      {/* 7. Shop By Budget & Curated Gifting Styles */}
      {!vis.hideCurated ? (
        <CuratedStyles
          liveSlots={meta?.curatedSlots}
          liveTitles={meta?.curatedTitles}
          config={meta?.curated_config}
        />
      ) : null}

      {/* 8. Voices of Royal Trust & Verified Customer Reviews */}
      {!vis.hideTestimonials ? (
        <Testimonials
          live={{
            images: meta?.testimonialsImages || [],
            names: meta?.testimonialsNames || [],
            texts: meta?.testimonialsTexts || [],
          }}
          headerConfig={meta?.testimonials_header}
        />
      ) : null}

      {/* 9. The Sreshta Royal Promise (6 Trust Pillars) */}
      {!vis.hidePromise ? (
        <PromiseSection labels={meta?.promise} config={meta?.promise_config} />
      ) : null}

      <Footer initialConfig={meta?.footer_config} />
    </>
  );
}

function LandingSkeleton() {
  return (
    <div className="w-full h-[60vh] bg-gray-50 flex items-center justify-center animate-pulse">
      <div className="w-16 h-16 border-4 border-[#102353] border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

export default function Home() {
  return (
    <>
      <Header />
      <main className="flex flex-col gap-y-0 overflow-x-clip w-full max-w-[100vw]">
        <Suspense fallback={<LandingSkeleton />}>
          <LandingContent />
        </Suspense>
      </main>
    </>
  );
}
