import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { EDITORIAL_IMAGES, PROVINCES } from '../data/demoData';
import { EditorialImage } from './EditorialImage';

const BUSINESS_CAPABILITIES = [
  {
    number: '01.',
    title: 'Manage your public reputation',
    description:
      'Claim your South African business profile, keep operating locations and service details accurate, and build lasting credibility with prospective buyers.',
  },
  {
    number: '02.',
    title: 'Respond to customer reviews',
    description:
      'Reply openly to praise and resolve service friction in public—showing future customers how your team stands behind its commitments.',
  },
  {
    number: '03.',
    title: 'Understand customer feedback',
    description:
      'Identify recurring themes across customer experiences today, with structured surveys, market research, and mystery-shopping programmes arriving in future phases.',
  },
];

interface FormState {
  businessName: string;
  contactName: string;
  workEmail: string;
  province: string;
}

export function ForBusinessesSection() {
  const [form, setForm] = useState<FormState>({
    businessName: '',
    contactName: '',
    workEmail: '',
    province: 'Gauteng',
  });
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = form.workEmail.trim();
    if (!form.businessName.trim() || !form.contactName.trim() || !trimmedEmail) {
      setError('Please complete your business name, your name, and a work email.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid work email address.');
      return;
    }

    setError('');
    setSubmitted(true);
  };

  return (
    <section
      id="for-businesses"
      className="py-16 sm:py-24 bg-white border-b border-[#E5E2DA]"
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          {/* Left Column: Editorial Headline & Numbered Business Pillars */}
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-[#0D4F3C] mb-2">
                For business owners · Beyond Reviews for Business
              </p>
              <h2
                className="font-display font-bold text-[#151B18] tracking-[-0.028em] leading-[1.12]"
                style={{
                  fontSize: 'clamp(1.9rem, 3.2vw, 2.75rem)',
                  textWrap: 'balance',
                }}
              >
                Your customers are talking. Make their voices count.
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-[1.68] text-[#48534D] max-w-[52ch]">
                Join South African businesses using Beyond Reviews to manage
                their reputation, respond constructively to reviews, and turn
                everyday customer feedback into lasting loyalty.
              </p>
            </div>

            <div className="mt-8 divide-y divide-[#E5E2DA] border-t border-b border-[#E5E2DA]">
              {BUSINESS_CAPABILITIES.map((item) => (
                <div key={item.number} className="py-5">
                  <h3 className="font-display text-lg font-semibold text-[#151B18]">
                    <span className="text-[#0D4F3C] mr-2 tabular-nums">
                      {item.number}
                    </span>
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-[1.65] text-[#48534D]">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Editorial Studio Photography + Claim Business Panel */}
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="aspect-[16/10] rounded-2xl overflow-hidden bg-[#EAE7DF] border border-[#E5E2DA]">
              <EditorialImage
                src={EDITORIAL_IMAGES.businessStudio}
                alt="South African business owners discussing customer feedback together in a bright sunlit office"
                fallbackTitle="Beyond Reviews for Business"
                className="w-full h-full object-cover"
              />
            </div>

            <div className="relative overflow-hidden bg-[#FAF9F6] border border-[#E5E2DA] rounded-2xl p-6 sm:p-8 flex-1 flex flex-col justify-center">
              <span
                className="absolute inset-x-0 top-0 h-[2.5px] bg-[#0D4F3C]"
                aria-hidden="true"
              />

              {submitted ? (
                <div className="py-3">
                  <CheckCircle2
                    className="w-7 h-7 text-[#0D4F3C]"
                    strokeWidth={1.75}
                  />
                  <h3 className="mt-4 font-display text-2xl font-semibold text-[#151B18]">
                    Claim request noted for {form.businessName}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#48534D]">
                    Thank you, {form.contactName}. Your demo registration for{' '}
                    <span className="font-medium text-[#151B18]">
                      {form.province}
                    </span>{' '}
                    has been captured locally in this preview.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setForm({
                        businessName: '',
                        contactName: '',
                        workEmail: '',
                        province: 'Gauteng',
                      });
                    }}
                    className="mt-5 text-sm font-medium text-[#0D4F3C] hover:underline underline-offset-4"
                  >
                    Register another business
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="font-display text-[21px] font-semibold text-[#151B18]">
                    Claim or register your business
                  </h3>
                  <p className="mt-1.5 text-sm text-[#48534D]">
                    Create a free public business profile to reply to customer
                    reviews and receive early access to upcoming feedback tools.
                  </p>

                  <form
                    onSubmit={handleSubmit}
                    className="mt-5 space-y-4"
                    noValidate
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="claim-biz-name"
                          className="block text-xs font-medium text-[#48534D] mb-1.5"
                        >
                          Business name
                        </label>
                        <input
                          id="claim-biz-name"
                          type="text"
                          value={form.businessName}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              businessName: e.target.value,
                            }))
                          }
                          placeholder="e.g. Highveld Solar & Electrical"
                          className="w-full h-11 px-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:border-[#0D4F3C] focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="claim-contact-name"
                          className="block text-xs font-medium text-[#48534D] mb-1.5"
                        >
                          Your full name
                        </label>
                        <input
                          id="claim-contact-name"
                          type="text"
                          value={form.contactName}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              contactName: e.target.value,
                            }))
                          }
                          placeholder="e.g. Lerato Mokoena"
                          className="w-full h-11 px-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:border-[#0D4F3C] focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label
                          htmlFor="claim-email"
                          className="block text-xs font-medium text-[#48534D] mb-1.5"
                        >
                          Work email
                        </label>
                        <input
                          id="claim-email"
                          type="email"
                          value={form.workEmail}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              workEmail: e.target.value,
                            }))
                          }
                          placeholder="lerato@company.co.za"
                          className="w-full h-11 px-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] placeholder:text-[#8A948E] focus:border-[#0D4F3C] focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="claim-province"
                          className="block text-xs font-medium text-[#48534D] mb-1.5"
                        >
                          Province
                        </label>
                        <select
                          id="claim-province"
                          value={form.province}
                          onChange={(e) =>
                            setForm((f) => ({
                              ...f,
                              province: e.target.value,
                            }))
                          }
                          className="br-select w-full h-11 pl-3 text-sm bg-white border border-[#D3CFC5] rounded-lg text-[#151B18] focus:border-[#0D4F3C] focus:outline-none transition-colors"
                        >
                          {PROVINCES.filter((p) => p !== 'All Provinces').map(
                            (prov) => (
                              <option key={prov} value={prov}>
                                {prov}
                              </option>
                            )
                          )}
                        </select>
                      </div>
                    </div>

                    {error && (
                      <p
                        role="alert"
                        className="text-xs font-medium text-[#B0362F]"
                      >
                        {error}
                      </p>
                    )}

                    <div className="pt-1 flex flex-wrap items-center justify-between gap-4">
                      <button
                        type="submit"
                        className="group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0D4F3C] hover:bg-[#093B2C] active:scale-[0.98] rounded-lg transition-all whitespace-nowrap"
                      >
                        <span>Claim your business</span>
                        <ArrowRight
                          className="w-4 h-4 transition-transform duration-150 group-hover:translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                      <span className="text-xs text-[#6C7771]">
                        Free business profiles · Preview form
                      </span>
                    </div>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
