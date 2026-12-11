/* The iOS app (Capacitor, `npm run build:ios`). The website and the installed web app load none of this. */

/** True in the bundle built for the iOS app. Decided by the Vite mode, so the web build drops these branches. */
export const NATIVE = import.meta.env.MODE === 'ios';

/** A light tap under the finger for the main action of a 멍 (장작 넣기, 모래시계 뒤집기...). Nothing on the web. */
export function tap() {
  if (import.meta.env.MODE !== 'ios') return;
  void import('@capacitor/haptics')
    .then(({ Haptics, ImpactStyle }) => Haptics.impact({ style: ImpactStyle.Light }))
    .catch(() => undefined);
}

/** Keeps the phone from dimming and locking (KeepAwakePlugin in ios/App/App/CapacitorView.swift). */
export function nativeKeepAwake(on: boolean) {
  if (import.meta.env.MODE !== 'ios') return;
  void import('@capacitor/core')
    .then(({ registerPlugin }) => registerPlugin<{ set(options: { on: boolean }): Promise<void> }>('KeepAwake').set({ on }))
    .catch(() => undefined);
}
