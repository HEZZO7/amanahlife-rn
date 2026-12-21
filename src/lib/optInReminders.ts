// Local reminders: never request permissions or schedule until the user opts in.
// Call from an authenticated settings screen; do not register push tokens here.
import * as Notifications from 'expo-notifications';
export type ReminderPrefs = {
  enabled: boolean;
  adhkarMorning: boolean;
  adhkarEvening: boolean;
  tasks: boolean;
  goals: boolean;
  achievements: boolean;
  morningHour: number;
  eveningHour: number;
};
export const DEFAULT_REMINDER_PREFS: ReminderPrefs = {
  enabled: false, adhkarMorning: true, adhkarEvening: true,
  tasks: true, goals: true, achievements: true, morningHour: 7, eveningHour: 18,
};
const IDENTIFIER_PREFIX = 'amanahlife-optin-';
const LABELS = {
  ar: {morning: 'حان وقت أذكار الصباح', evening: 'حان وقت أذكار المساء'},
  en: {morning: 'Time for morning adhkar', evening: 'Time for evening adhkar'},
};
export async function cancelAmanahReminders(): Promise<void> {
  const pending = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(pending.filter(n => n.identifier.startsWith(IDENTIFIER_PREFIX))
    .map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
}
export async function configureAmanahReminders(
  prefs: ReminderPrefs, language: 'ar' | 'en' = 'ar'
): Promise<{scheduled: number; permission: string}> {
  // Always cancel only this module's previous notifications; never unrelated alarms.
  await cancelAmanahReminders();
  if (!prefs.enabled) return {scheduled: 0, permission: 'disabled'};
  const previous = await Notifications.getPermissionsAsync();
  const permission = previous.granted ? previous : await Notifications.requestPermissionsAsync();
  if (!permission.granted) return {scheduled: 0, permission: permission.status};
  const labels = LABELS[language];
  let scheduled = 0;
  for (const entry of [
    {enabled: prefs.adhkarMorning, key: 'morning', hour: prefs.morningHour, body: labels.morning},
    {enabled: prefs.adhkarEvening, key: 'evening', hour: prefs.eveningHour, body: labels.evening},
  ]) {
    if (!entry.enabled || !Number.isInteger(entry.hour) || entry.hour < 0 || entry.hour > 23) continue;
    await Notifications.scheduleNotificationAsync({
      identifier: IDENTIFIER_PREFIX + entry.key,
      content: {title: 'AmanahLife', body: entry.body, data: {category: 'adhkar', kind: entry.key}},
      trigger: {type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: entry.hour, minute: 0},
    });
    scheduled++;
  }
  // Task/goal/completion notifications must be scheduled from verified user events,
  // not sent as fabricated achievements. Do not claim these are wired yet.
  return {scheduled, permission: permission.status};
}
