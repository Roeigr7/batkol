'use client';

import { useRef } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Autoplay, Pagination } from 'swiper/modules';
import type { Swiper as SwiperType } from 'swiper';
import { useTheme } from '@/context/ThemeContext';
import { COMPANY, REVIEWS } from '@/lib/constants';
import { carouselA11y, useAutoplay, ownDots } from '@/lib/motion';

function Stars({ value, className = 'w-4 h-4' }: { value: number; className?: string }) {
  return (
    <div className="flex gap-0.5" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => (
        <svg aria-hidden="true" key={i} className={`${className} ${i <= Math.round(value) ? 'text-[#f5a623]' : 'text-neutral-300'}`} viewBox="0 0 20 20" fill="currentColor">
          <path d="M9.05 2.93c.3-.92 1.6-.92 1.9 0l1.07 3.29a1 1 0 00.95.69h3.46c.97 0 1.37 1.24.59 1.81l-2.8 2.03a1 1 0 00-.36 1.12l1.07 3.29c.3.92-.76 1.69-1.54 1.12l-2.8-2.03a1 1 0 00-1.17 0l-2.8 2.03c-.78.57-1.84-.2-1.54-1.12l1.07-3.29a1 1 0 00-.36-1.12L2.98 8.72c-.78-.57-.38-1.81.59-1.81h3.46a1 1 0 00.95-.69l1.07-3.29z" />
        </svg>
      ))}
    </div>
  );
}

export function ReviewsSlider() {
  const swiperRef = useRef<SwiperType | null>(null);
  const autoplay = useAutoplay(swiperRef);
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const arrow = `absolute top-1/2 -translate-y-1/2 z-10 hidden md:flex md:w-12 md:h-12 rounded-full items-center justify-center transition-all duration-300 hover:scale-110 cursor-pointer shadow-lg hover:shadow-xl border ${
    isDark ? 'bg-neutral-800 text-neutral-300 border-neutral-600 hover:border-[#d97e00]' : 'bg-white text-neutral-600 border-neutral-200'
  }`;

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-title"
      className="theme-customers-section relative py-16 sm:py-20 md:py-24 bg-white overflow-hidden"
    >
      <div className="relative max-w-7xl mx-auto px-6 sm:px-8 w-full">
        <div className="text-center mb-8 sm:mb-12">
          <span className="inline-block px-3 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold mb-3 sm:mb-4 bg-gradient-to-r from-[#d97e00]/10 to-[#bf1a22]/10 text-accent-badge border border-[#d97e00]/20">
            ביקורות בגוגל
          </span>
          <h2 id="reviews-title" className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-neutral-900 theme-section-title mt-2 sm:mt-3 mb-3 sm:mb-4">
            מה הלקוחות אומרים עלינו
          </h2>
          <div className="flex items-center justify-center gap-3">
            <span className={`text-3xl sm:text-4xl font-bold ${isDark ? 'text-white' : 'text-neutral-900'}`}>
              <span className="sr-only">דירוג </span>{COMPANY.rating.value}<span className="sr-only"> מתוך 5</span>
            </span>
            <div className="text-start">
              <Stars value={COMPANY.rating.value} className="w-5 h-5" />
              <p className={`text-sm mt-1 ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>
                {COMPANY.rating.count} ביקורות בגוגל
              </p>
            </div>
          </div>
        </div>

        <div className="relative" {...autoplay}>
          <button type="button" onClick={() => swiperRef.current?.slideNext()} className={`${arrow} left-0`} aria-label="הביקורת הבאה">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button type="button" onClick={() => swiperRef.current?.slidePrev()} className={`${arrow} right-0`} aria-label="הביקורת הקודמת">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          <div className="md:mx-16">
            <Swiper
              onSwiper={(swiper) => { swiperRef.current = swiper; }}
              modules={[A11y, Autoplay, Pagination]}
              a11y={carouselA11y('ביקורות של לקוחות')}
              watchSlidesProgress
              onBeforeInit={ownDots('.reviews-pagination')}
              pagination={{
                clickable: true,
                el: '.reviews-pagination',
                bulletClass: 'swiper-pagination-bullet-custom',
                bulletActiveClass: 'swiper-pagination-bullet-active-custom',
              }}
              spaceBetween={16}
              slidesPerView={1.1}
              speed={600}
              autoplay={{ delay: 4500, disableOnInteraction: false }}
              rewind
              breakpoints={{
                640: { slidesPerView: 2, spaceBetween: 24 },
                1024: { slidesPerView: 3, spaceBetween: 32 },
              }}
            >
              {REVIEWS.map((r) => (
                <SwiperSlide key={r.name} className="!h-auto">
                  <figure
                    className={`theme-contact-card h-full flex flex-col gap-4 p-6 rounded-2xl border transition-shadow ${
                      isDark ? 'bg-neutral-800 border-neutral-700' : 'bg-white border-neutral-100 shadow-[0_2px_12px_rgba(0,0,0,0.05)]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <Stars value={r.rating} />
                      <span className="sr-only">{r.rating} מתוך 5 כוכבים</span>
                      <svg className="w-5 h-5" viewBox="0 0 48 48" aria-hidden="true">
                        <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
                        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
                        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
                        <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
                      </svg>
                    </div>
                    <blockquote className={`flex-1 text-base sm:text-lg leading-relaxed ${isDark ? 'text-neutral-200' : 'text-neutral-800'}`}>
                      “{r.text}”
                    </blockquote>
                    <figcaption className={`text-sm font-semibold ${isDark ? 'text-neutral-400' : 'text-neutral-600'}`}>{r.name}</figcaption>
                  </figure>
                </SwiperSlide>
              ))}
            </Swiper>
          </div>
          {/* Dots instead of arrows on phones */}
          <div className="reviews-pagination md:hidden flex justify-center gap-2 mt-6"></div>
        </div>

        <div className="text-center mt-8 sm:mt-10">
          <a
            href={COMPANY.mapsLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-base font-semibold text-accent-badge underline-offset-4 hover:underline"
          >
            לכל הביקורות בגוגל
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}
