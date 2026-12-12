import { getSettings } from "@/lib/data";
import { SettingsEditor } from "@/components/admin/settings-editor";
export default async function SettingsPage() { const settings = await getSettings(); return <><p className="eyebrow mono">CONTENT / PROFILE</p><h1>Site settings.</h1><SettingsEditor settings={settings}/></>; }
