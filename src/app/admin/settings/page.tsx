"use client";

import { PageHeader } from "@/components/ui/PageHeader";
import { SectionCard } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Settings, Shield, Database, Bell } from "lucide-react";

const SETTINGS_SECTIONS = [
  {
    icon: <Settings className="w-5 h-5" />,
    title: "General",
    description: "University name, logo, and contact information",
    fields: [
      { label: "University Name", value: "Apex University", type: "text" },
      { label: "Academic Year Format", value: "YYYY-YYYY", type: "text" },
      { label: "Terms per Year", value: "2", type: "number" },
      { label: "Weeks per Term", value: "10", type: "number" },
    ],
  },
  {
    icon: <Shield className="w-5 h-5" />,
    title: "Security",
    description: "Authentication and access control settings",
    fields: [
      { label: "Session Timeout (mins)", value: "60", type: "number" },
      { label: "Password Min Length", value: "8", type: "number" },
    ],
  },
  {
    icon: <Bell className="w-5 h-5" />,
    title: "Notifications",
    description: "Email and in-app notification preferences",
    fields: [
      { label: "Assessment Due Reminder (days)", value: "3", type: "number" },
      { label: "Grade Published Notify", value: "Yes", type: "text" },
    ],
  },
];

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6">
      <PageHeader title="Settings" subtitle="System-wide configuration" />

      {SETTINGS_SECTIONS.map((section) => (
        <SectionCard key={section.title} title={section.title} subtitle={section.description}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {section.fields.map((field) => (
              <div key={field.label}>
                <label className="block text-xs font-medium text-slate-700 mb-1.5">{field.label}</label>
                <input
                  type={field.type}
                  defaultValue={field.value}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                />
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="primary" size="sm">Save Changes</Button>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
