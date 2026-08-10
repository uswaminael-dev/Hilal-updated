"use client";

import { useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { ArrowLeft, Minus, Plus, MapPin } from "lucide-react";
import { GlassCard } from "@/components/shared/GlassCard";
import { Switch } from "@/components/shared/Switch";
import { SegmentedControl } from "@/components/shared/SegmentedControl";
import { FormInput, FormSelect } from "@/components/events/FormFields";
import { SettingsRow, SettingsSectionTitle } from "@/components/settings/SettingsRow";
import { AccentColorPicker } from "@/components/settings/AccentColorPicker";
import { DataManagement } from "@/components/settings/DataManagement";
import { HijriSourceToggle } from "@/components/shared/HijriSourceToggle";
import { useSettingsStore } from "@/lib/stores/useSettingsStore";
import { useLocationStore } from "@/lib/stores/useLocationStore";
import { useGeolocation } from "@/hooks/useGeolocation";
import { CALCULATION_METHOD_OPTIONS } from "@/types/prayer";
import { toast } from "sonner";

export default function SettingsPage() {
  const { resolvedTheme, setTheme } = useTheme();
  const {
    showHijri,
    setShowHijri,
    hijriAdjustmentDays,
    setHijriAdjustmentDays,
    animationIntensity,
    setAnimationIntensity,
    weekStartsOn,
    setWeekStartsOn,
    use24HourClock,
    setUse24HourClock,
  } = useSettingsStore();

  const {
    latitude,
    longitude,
    source,
    calculationMethod,
    madhab,
    setLocation,
    clearLocation,
    setCalculationMethod,
    setMadhab,
  } = useLocationStore();
  const { status, request } = useGeolocation();

  const [manualLat, setManualLat] = useState("");
  const [manualLon, setManualLon] = useState("");

  async function handleUseMyLocation() {
    const coords = await request();
    if (coords) {
      setLocation(coords.latitude, coords.longitude, "geolocation");
      toast.success("Location updated");
    } else if (status !== "loading") {
      toast.error("Couldn't get your location. Try entering coordinates manually below.");
    }
  }

  function handleSaveManualLocation(e: React.FormEvent) {
    e.preventDefault();
    const lat = Number(manualLat);
    const lon = Number(manualLon);
    if (Number.isNaN(lat) || Number.isNaN(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
      toast.error("Enter valid coordinates (latitude -90 to 90, longitude -180 to 180).");
      return;
    }
    setLocation(lat, lon, "manual");
    setManualLat("");
    setManualLon("");
    toast.success("Location updated");
  }

  return (
    <main id="main-content" tabIndex={-1} className="flex min-h-screen flex-col items-center px-6 py-12 outline-none">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            aria-label="Back to calendar"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
          >
            <ArrowLeft size={16} />
          </Link>
          <h1 className="text-xl font-semibold text-text-primary">Settings</h1>
        </div>

        <GlassCard elevated className="p-6 space-y-1 divide-y divide-border">
          <div>
            <SettingsSectionTitle>Appearance</SettingsSectionTitle>

            <SettingsRow label="Theme" description="Light or dark interface">
              <SegmentedControl
                aria-label="Theme"
                value={resolvedTheme === "dark" ? "dark" : "light"}
                onChange={(value) => setTheme(value)}
                options={[
                  { value: "light", label: "Light" },
                  { value: "dark", label: "Dark" },
                ]}
              />
            </SettingsRow>

            <SettingsRow label="Accent color" description="Used for highlights and selections">
              <AccentColorPicker />
            </SettingsRow>

            <SettingsRow
              label="Animation intensity"
              description="Off always reduces motion; Reduced follows your system setting"
            >
              <SegmentedControl
                aria-label="Animation intensity"
                value={animationIntensity}
                onChange={setAnimationIntensity}
                options={[
                  { value: "full", label: "Full" },
                  { value: "reduced", label: "Reduced" },
                  { value: "off", label: "Off" },
                ]}
              />
            </SettingsRow>
          </div>

          <div className="pt-4">
            <SettingsSectionTitle>Calendar</SettingsSectionTitle>

            <SettingsRow label="Week starts on">
              <SegmentedControl
                aria-label="Week starts on"
                value={String(weekStartsOn) as "0" | "1" | "6"}
                onChange={(value) => setWeekStartsOn(Number(value) as 0 | 1 | 6)}
                options={[
                  { value: "0", label: "Sun" },
                  { value: "1", label: "Mon" },
                  { value: "6", label: "Sat" },
                ]}
              />
            </SettingsRow>

            <SettingsRow label="Show Hijri dates" description="Display the Islamic calendar alongside Gregorian">
              <Switch
                aria-label="Show Hijri dates"
                checked={showHijri}
                onCheckedChange={setShowHijri}
              />
            </SettingsRow>

            <SettingsRow
              label="Hijri date source"
              description="Calculated is offline; Live reflects moon-sighting reports"
            >
              <HijriSourceToggle />
            </SettingsRow>

            <SettingsRow
              label="Hijri adjustment"
              description="Shift Hijri dates by a day if they don't match your local moon sighting"
            >
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label="Decrease adjustment"
                  onClick={() => setHijriAdjustmentDays(Math.max(-2, hijriAdjustmentDays - 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
                >
                  <Minus size={13} />
                </button>
                <span className="w-6 text-center text-sm tabular-nums text-text-primary">
                  {hijriAdjustmentDays > 0 ? `+${hijriAdjustmentDays}` : hijriAdjustmentDays}
                </span>
                <button
                  type="button"
                  aria-label="Increase adjustment"
                  onClick={() => setHijriAdjustmentDays(Math.min(2, hijriAdjustmentDays + 1))}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors"
                >
                  <Plus size={13} />
                </button>
              </div>
            </SettingsRow>

            <SettingsRow label="24-hour clock" description="Show event times as 14:00 instead of 2:00 PM">
              <Switch
                aria-label="24-hour clock"
                checked={use24HourClock}
                onCheckedChange={setUse24HourClock}
              />
            </SettingsRow>
          </div>
        </GlassCard>

        <GlassCard elevated className="p-6 space-y-1 divide-y divide-border">
          <div>
            <SettingsSectionTitle>Prayer</SettingsSectionTitle>

            <SettingsRow
              label="Location"
              description={
                latitude !== null
                  ? `${latitude.toFixed(3)}, ${longitude!.toFixed(3)} (${source === "geolocation" ? "from device" : "manual"})`
                  : "Not set — prayer times and Qibla direction need this"
              }
            >
              <div className="flex items-center gap-2">
                {latitude !== null && (
                  <button
                    type="button"
                    onClick={() => {
                      clearLocation();
                      toast.success("Location cleared");
                    }}
                    className="px-3 py-1.5 text-xs rounded-full border border-border text-text-muted hover:text-rose hover:border-border-strong transition-colors"
                  >
                    Clear
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={status === "loading"}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-full border border-border text-text-muted hover:text-accent hover:border-border-strong transition-colors disabled:opacity-60"
                >
                  <MapPin size={12} />
                  {status === "loading" ? "Locating..." : "Use my location"}
                </button>
              </div>
            </SettingsRow>

            <form onSubmit={handleSaveManualLocation} className="flex items-end gap-2 py-3">
              <div className="flex-1">
                <label htmlFor="manual-lat" className="block text-xs text-text-muted mb-1">
                  Latitude
                </label>
                <FormInput
                  id="manual-lat"
                  type="number"
                  step="any"
                  placeholder="e.g. 33.684"
                  value={manualLat}
                  onChange={(e) => setManualLat(e.target.value)}
                  className="text-sm"
                />
              </div>
              <div className="flex-1">
                <label htmlFor="manual-lon" className="block text-xs text-text-muted mb-1">
                  Longitude
                </label>
                <FormInput
                  id="manual-lon"
                  type="number"
                  step="any"
                  placeholder="e.g. 73.048"
                  value={manualLon}
                  onChange={(e) => setManualLon(e.target.value)}
                  className="text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 text-sm rounded-md bg-accent text-on-accent font-medium hover:opacity-90 transition-opacity"
              >
                Save
              </button>
            </form>

            <SettingsRow label="Calculation method" description="Which authority's angles to use">
              <FormSelect
                aria-label="Prayer calculation method"
                value={calculationMethod}
                onChange={(e) => setCalculationMethod(e.target.value as typeof calculationMethod)}
                className="w-auto text-sm"
              >
                {CALCULATION_METHOD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </FormSelect>
            </SettingsRow>

            <SettingsRow label="Asr calculation (madhab)" description="Hanafi uses a longer shadow length">
              <SegmentedControl
                aria-label="Madhab"
                value={madhab}
                onChange={setMadhab}
                options={[
                  { value: "Shafi", label: "Shafi'i & others" },
                  { value: "Hanafi", label: "Hanafi" },
                ]}
              />
            </SettingsRow>
          </div>
        </GlassCard>

        <GlassCard elevated className="p-6 space-y-1 divide-y divide-border">
          <DataManagement />
        </GlassCard>
      </div>
    </main>
  );
}
