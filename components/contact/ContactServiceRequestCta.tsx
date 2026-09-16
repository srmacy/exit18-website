import { StoreAwareLink } from "@/components/StoreComingSoonProvider";

type ContactServiceRequestCtaProps = {
  question: string;
  supportingText: string;
  buttonLabel: string;
  href: string;
};

function ServiceWrenchIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M14.7 6.3a4.5 4.5 0 0 0-6.1 6.1L4 17l3 3 4.6-4.6a4.5 4.5 0 0 0 6.1-6.1l-2.5 2.5-2.5-2.5 2.5-2.5Z"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9.5" cy="11.5" r="1.15" fill="currentColor" />
    </svg>
  );
}

/** Contact-page-only service request panel beneath Call / Email CTAs. */
export function ContactServiceRequestCta({
  question,
  supportingText,
  buttonLabel,
  href,
}: ContactServiceRequestCtaProps) {
  return (
    <div className="mt-7 w-full max-w-[720px] rounded-xl border border-exit-green/20 bg-[#f3f8f3] px-4 py-4 sm:mt-8 sm:px-5 sm:py-[1.125rem]">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <div className="flex min-w-0 items-start gap-3 sm:items-center sm:gap-3.5">
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-exit-green/10 text-exit-green"
            aria-hidden
          >
            <ServiceWrenchIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 pt-0.5 sm:pt-0">
            <p className="text-[15px] font-bold leading-snug text-exit-dark sm:text-[16px]">
              {question}
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-exit-gray sm:text-[14px]">
              {supportingText}
            </p>
          </div>
        </div>

        <StoreAwareLink
          href={href}
          className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-full border-2 border-exit-green bg-exit-green px-5 py-2.5 text-center text-[12px] font-bold uppercase tracking-wide text-white no-underline transition duration-200 ease-out hover:-translate-y-px hover:border-exit-green-mid hover:bg-exit-green-mid focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-exit-green sm:w-auto sm:px-6"
        >
          {buttonLabel}
        </StoreAwareLink>
      </div>
    </div>
  );
}
