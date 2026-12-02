import Image from "next/image";
import { LEGAL_ADDRESS, LEGAL_BUSINESS_ID, LEGAL_ENTITY_NAME_HE, LEGAL_PHONE, PHONE_DISPLAY } from "@/lib/siteConfig";

/** Letterhead of quotes and purchase orders: company details on the right, logo + domain centered. */
export function DocumentLetterhead() {
  return (
    <div className="mb-5 grid grid-cols-1 items-center gap-3 border-b border-sand-200 pb-4 sm:grid-cols-3 print:grid-cols-3">
      <div className="text-xs leading-relaxed text-charcoal-600">
        <p className="font-semibold text-charcoal-900">{LEGAL_ENTITY_NAME_HE}</p>
        <p>{LEGAL_ADDRESS}</p>
        <p>עוסק מורשה {LEGAL_BUSINESS_ID}</p>
        <p>טלפון {LEGAL_PHONE}</p>
        <p>נייד {PHONE_DISPLAY}</p>
      </div>
      <div className="order-first flex flex-col items-center sm:order-none print:order-none">
        <Image src="/logo.png" alt="AppElectric" width={170} height={57} className="h-14 w-auto" priority />
        <p dir="ltr" className="mt-1 text-xs text-charcoal-600">appelectric.co.il</p>
      </div>
    </div>
  );
}
