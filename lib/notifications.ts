import * as Device from 'expo-device'
import type { NotificationPayload } from '@/types'

// Chargement paresseux — évite le crash dans Expo Go (SDK 53+)
type NotifModule = typeof import('expo-notifications')

let _mod: NotifModule | null | undefined = undefined  // undefined = pas encore tenté

function mod(): NotifModule | null {
  if (_mod !== undefined) return _mod
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    _mod = require('expo-notifications') as NotifModule
    _mod.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert:  true,
        shouldShowBanner: true,
        shouldShowList:   true,
        shouldPlaySound:  true,
        shouldSetBadge:   true,
      }),
    })
  } catch {
    _mod = null
  }
  return _mod
}

export async function registerForPushNotifications(): Promise<string | null> {
  const n = mod()
  if (!n || !Device.isDevice) return null

  try {
    const { status: existing } = await n.getPermissionsAsync()
    let finalStatus = existing

    if (existing !== 'granted') {
      const { status } = await n.requestPermissionsAsync()
      finalStatus = status
    }

    if (finalStatus !== 'granted') return null

    const { data: token } = await n.getExpoPushTokenAsync()
    return token
  } catch {
    return null
  }
}

export async function scheduleBookingReminder(
  bookingId: string,
  title: string,
  body: string,
  triggerDate: Date
): Promise<string | null> {
  const n = mod()
  if (!n) return null
  try {
    return await n.scheduleNotificationAsync({
      content: { title, body, data: { bookingId } },
      trigger:  { type: n.SchedulableTriggerInputTypes.DATE, date: triggerDate },
    })
  } catch {
    return null
  }
}

export async function sendPushNotification(
  expoPushToken: string,
  payload: NotificationPayload
): Promise<void> {
  await fetch('https://exp.host/--/api/v2/push/send', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({
      to:    expoPushToken,
      title: payload.title,
      body:  payload.body,
      data:  { type: payload.type, bookingId: payload.bookingId },
      sound: 'default',
    }),
  })
}
