import { MailProviderSetting } from "@/components/admin/MailProviderSetting";

export default function AdminSettingsPage() {
  return (
    <div className="flex max-w-2xl flex-col gap-6">
      <h1 className="font-heading text-2xl font-semibold text-charcoal-900">הגדרות</h1>
      <MailProviderSetting />
    </div>
  );
}
