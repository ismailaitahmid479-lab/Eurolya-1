import { useState } from 'react';
import { Star } from 'lucide-react';
import {
  BRAND_PILLARS,
  FEATURED_TESTIMONIAL,
  FOUNDER_NAME,
  FOUNDER_ROLE,
  STORE_MEDIA,
  VERIFIED_REVIEWS,
} from '../data/eurolyaData';

export function BrandStory() {
  const [editorialError, setEditorialError] = useState(false);

  return (
    <section id="marque" className="py-16 lg:py-24 bg-white border-y border-[#EBDCD9]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5 grid grid-rows-12 gap-4 min-h-[420px]">
            <div className="row-span-7 overflow-hidden rounded-lg bg-[#F5ECEA] border border-[#EBDCD9]">
              {!editorialError ? (
                <img
                  src={STORE_MEDIA.editorialGlow}
                  alt="تطبيق عناية بالبشرة من EUROLYA"
                  referrerPolicy="no-referrer"
                  onError={() => setEditorialError(true)}
                  className="w-full h-full object-cover object-center"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center p-8 text-center">
                  <span className="font-serif text-2xl text-[#24161A]">
                    أناقة الخطوات البسيطة
                  </span>
                </div>
              )}
            </div>
            <div className="row-span-5 overflow-hidden rounded-lg bg-[#F5ECEA] border border-[#EBDCD9]">
              <img
                src={STORE_MEDIA.communitySpotlight}
                alt="إشراقة طبيعية بعد روتين EUROLYA"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center"
              />
            </div>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-between gap-10">
            <div className="space-y-4">
              <p className="text-xs font-medium tracking-[0.04em] text-[#6E545A]">
                عن العلامة · معاييرنا
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#24161A] max-w-xl">
                خطوات أقل، وراحة أكبر لبشرتك
              </h2>
              <p className="text-base leading-relaxed text-[#6E545A] max-w-[62ch]">
                انطلقت EUROLYA من الدار البيضاء بفكرة واضحة: اختيار مستحضرات أصلية موثوقة تلائم
                طبيعة البشرة ومناخ المغرب. قبل أن ينضم أي منتج إلى مجموعتنا، نتحقق من ملمسه على
                البشرة، ووضوح طريقة استخدامه، وعدالة سعره بالدرهم المغربي.
              </p>
              <div className="pt-2 space-y-1">
                <p className="font-serif italic text-3xl text-[#8E3B56] leading-tight">
                  {FOUNDER_NAME}
                </p>
                <p className="text-sm font-medium text-[#24161A]">
                  {FOUNDER_ROLE}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6 pt-6 border-t border-[#EBDCD9]">
              {BRAND_PILLARS.map((pillar) => (
                <div key={pillar.index} className="space-y-1.5">
                  <h3 className="text-sm font-semibold text-[#24161A]">
                    {pillar.index} {pillar.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#6E545A]">
                    {pillar.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div id="avis" className="mt-16 pt-14 border-t border-[#EBDCD9] scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <p className="text-xs font-medium tracking-[0.04em] text-[#6E545A]">
                آراء الزبونات الموثّقات
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#24161A] mt-1">
                ماذا تقول زبوناتنا
              </h2>
            </div>
            <p className="text-sm text-[#6E545A] tabular-nums">
              متوسط التقييم: <span dir="ltr">4.8 / 5</span>
            </p>
          </div>

          <div className="mb-8 grid grid-cols-1 md:grid-cols-12 gap-6 bg-[#FCF7F6] border border-[#EBDCD9] rounded-lg overflow-hidden">
            <div className="md:col-span-4 aspect-[4/3] md:aspect-auto min-h-[220px] overflow-hidden bg-[#EBDCD9]">
              <img
                src={FEATURED_TESTIMONIAL.photo}
                alt={FEATURED_TESTIMONIAL.author}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-top"
              />
            </div>
            <div className="md:col-span-8 p-6 sm:p-8 flex flex-col justify-center gap-4">
              <div className="flex items-center gap-0.5 text-[#8E3B56]" aria-label="5 من 5">
                {Array.from({ length: 5 }).map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" aria-hidden="true" />
                ))}
              </div>
              <blockquote className="font-serif text-2xl leading-snug text-[#24161A]">
                « {FEATURED_TESTIMONIAL.text} »
              </blockquote>
              <p className="text-xs text-[#6E545A]">
                <span className="font-semibold text-[#24161A]">
                  {FEATURED_TESTIMONIAL.author}
                </span>
                <span aria-hidden="true"> · </span>
                <span>{FEATURED_TESTIMONIAL.role}</span>
                <span aria-hidden="true"> · </span>
                <span>{FEATURED_TESTIMONIAL.date}</span>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {VERIFIED_REVIEWS.map((review) => (
              <figure
                key={review.id}
                className="flex flex-col bg-[#FCF7F6] border border-[#EBDCD9] rounded-lg overflow-hidden"
              >
                <div className="aspect-[4/5] w-full overflow-hidden bg-[#EBDCD9]">
                  <img
                    src={review.photo}
                    alt={`شهادة ${review.author}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-[1.02]"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div
                      className="flex items-center gap-0.5 text-[#8E3B56]"
                      aria-label={`${review.rating} من 5`}
                    >
                      {Array.from({ length: review.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-3.5 h-3.5 fill-current"
                          aria-hidden="true"
                        />
                      ))}
                    </div>
                    <blockquote className="mt-3 text-sm leading-relaxed text-[#24161A]">
                      « {review.text} »
                    </blockquote>
                  </div>
                  <figcaption className="mt-4 pt-3.5 border-t border-[#EBDCD9] text-xs text-[#6E545A]">
                    <span className="font-semibold text-[#24161A]">{review.author}</span>
                    <span aria-hidden="true"> · </span>
                    <span>{review.location}</span>
                    <br />
                    <span className="mt-0.5 inline-block">
                      {review.product} · {review.date}
                    </span>
                  </figcaption>
                </div>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
