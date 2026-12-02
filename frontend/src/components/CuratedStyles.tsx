'use client';

import { useState, useEffect } from 'react';
import { motion, Variants } from 'framer-motion';
import Link from 'next/link';
import { cmsSrc } from '@/lib/cmsAsset';
import {
  DEFAULT_CURATED_STYLES,
  resolveLinkedHref,
  type CuratedStyleCard,
  type CuratedStylesConfig,
  type GiftBudgetBox,
} from '@/lib/landingSections';

interface Props {
  liveSlots?: (string | null)[];
  liveTitles?: (string | null)[];
  config?: Partial<CuratedStylesConfig> | null;
}

export default function CuratedStyles({ liveSlots = [], liveTitles = [], config }: Props) {
  const [tick, setTick] = useState(0);
  const legacySlots = liveSlots.map((f) => (f ? cmsSrc(f) : null));
  const legacyTitles = liveTitles;

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((prev) => prev + 1);
    }, 2800);
    return () => clearInterval(timer);
  }, []);

  const cards: CuratedStyleCard[] =
    config?.customized && Array.isArray(config.cards)
      ? config.cards
      : DEFAULT_CURATED_STYLES.cards.map((def, idx) => ({
          ...def,
          title: legacyTitles[idx] || def.title,
          images: def.images.map((img, i) => legacySlots[idx * 4 + i] || img),
        }));

  const giftBg = config?.giftBanner?.bgImage
    ? cmsSrc(config.giftBanner.bgImage)
    : DEFAULT_CURATED_STYLES.giftBanner.bgImage;

  const giftBoxes: GiftBudgetBox[] =
    config?.customized && Array.isArray(config?.giftBanner?.boxes)
      ? config.giftBanner.boxes
      : DEFAULT_CURATED_STYLES.giftBanner.boxes;

  const containerVariants: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.15 } },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } },
  };

  return (
    <section className="bg-white py-10 sm:py-14 overflow-hidden border-b border-gray-100">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="max-w-7xl px-4 sm:px-6 lg:px-8 mx-auto flex flex-col lg:flex-row items-center lg:divide-x lg:divide-gray-200"
      >
        {/* LEFT COMPONENT: Curated Cards Grid */}
        <div className="w-full lg:w-[55%] grid grid-cols-1 md:grid-cols-3 gap-5 lg:pr-8 mb-8 lg:mb-0">
          {cards.map((card, idx) => {
            const cardImgs =
              card.images && card.images.length > 0
                ? card.images
                : ['/images/curated/layered_necklace_1.png'];
            const activeIdx = (tick + idx) % cardImgs.length;
            const href = resolveLinkedHref(card.link, card.linkedTags, card.title, '/jewellery');

            return (
              <motion.div variants={itemVariants} key={card.id || idx}>
                <Link href={href} className="block group h-full">
                  <div className="bg-[#fbf9f6] border border-gray-200/80 p-3 rounded-2xl flex flex-col h-full hover:border-[#bb984d] hover:shadow-lg transition-all duration-300">
                    {/* Image Container with Crossfade */}
                    <div className="bg-white rounded-xl aspect-square overflow-hidden relative mb-3 flex items-center justify-center p-2 border border-gray-100">
                      {cardImgs.map((img, i) => {
                        const displaySrc = img ? cmsSrc(img) : '/images/curated/layered_necklace_1.png';
                        return (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            key={i}
                            src={displaySrc}
                            alt={`${card.title} ${i + 1}`}
                            className={`absolute inset-0 w-full h-full object-contain p-4 transition-all duration-[1000ms] ease-in-out ${
                              i === activeIdx
                                ? 'opacity-100 scale-100 translate-y-0 blur-0 z-10'
                                : 'opacity-0 scale-90 translate-y-2 blur-sm z-0'
                            }`}
                          />
                        );
                      })}
                    </div>

                    {/* Text Content */}
                    <div className="px-1 pb-1 flex-grow">
                      <h3 className="text-[#102353] font-serif text-[15px] font-semibold border-b border-[#bb984d]/40 pb-0.5 inline-block mb-1.5 group-hover:text-[#bb984d] group-hover:border-[#bb984d] transition-colors">
                        {card.title}
                      </h3>
                      <p className="text-xs text-gray-500 leading-snug font-normal">
                        {card.desc}
                      </p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* RIGHT COMPONENT: Luxury Gift Card Banner */}
        <motion.div variants={itemVariants} className="w-full lg:w-[45%] lg:pl-8">
          <div className="rounded-2xl overflow-hidden relative shadow-md border border-[#bb984d]/30 group">
            {/* Background Image */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={giftBg}
              alt="Gift Boxes"
              className="w-full h-auto transition-transform duration-700 group-hover:scale-105"
            />

            {giftBoxes.length > 0 ? (
              <div className="absolute inset-0 z-10 pointer-events-none">
                <div className="absolute bottom-[12%] left-0 w-full flex justify-center gap-3 sm:gap-4 px-4">
                  {giftBoxes.map((box, bIdx) => {
                    const boxHref = resolveLinkedHref(
                      box.link,
                      box.linkedTags,
                      box.alt,
                      '/jewellery',
                    );
                    const boxImg = box.image
                      ? cmsSrc(box.image)
                      : '/images/gifts/giftcard-under10k.webp';
                    return (
                      <Link
                        key={box.id || bIdx}
                        href={boxHref}
                        className="w-[28%] sm:w-[130px] hover:-translate-y-1.5 transition-transform duration-300 pointer-events-auto"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={boxImg}
                          alt={box.alt || 'Gift Box'}
                          className="w-full h-auto drop-shadow-md"
                        />
                      </Link>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
