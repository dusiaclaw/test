# Phone Keyboard

A tiny Android app that turns your phone into a Bluetooth keyboard for a
Windows PC. Nothing needs to be installed on the PC.

Needs Android 9 or newer, and a phone whose maker hasn't disabled the
Bluetooth "HID device" feature (most haven't).

## Install

1. On the phone, open the **phone-keyboard-latest** release on this repo's
   GitHub Releases page and download `PhoneKeyboard.apk`.
2. Open it. If Android asks, allow your browser to "install unknown apps".
3. Open **Phone Keyboard** and allow "Nearby devices".

## Pair with the PC (first time)

1. In the app, tap **Make visible to PC**.
2. On the PC: **Settings → Bluetooth & devices → Add device → Bluetooth**.
3. Pick your phone and confirm the code on both screens.
4. The status turns green. Tap the text box and type.

If the phone was already paired with the PC before, remove it from the PC's
Bluetooth list first and pair again, so Windows sees it as a keyboard.

Next time, just open the app and tap **Connect to (your PC)**.

## Using it

- **Write mode (default):** write and edit your text in the box (autocorrect
  works), then tap **Send**, or **Send + Enter** to also press Enter on the PC.
- **Live typing:** turn on the toggle to send each key as you type it.
- Enter, Backspace, Esc, Tab, Delete, arrows, Home and End have their own
  buttons, which work at once in both modes.
- **Ctrl / Alt / Shift / Win** stick until the next key: tap Ctrl, then
  type `c` for Ctrl+C.
- **Start menu** presses the Windows key; **Ctrl+Alt+Del** is for the
  Windows sign-in screen.
- Characters are sent for the US keyboard layout. If Windows uses another
  layout, some symbols may come out differently.

## Build

GitHub Actions builds the APK on every push that touches `phone-keyboard/`
(see `.github/workflows/phone-keyboard.yml`). Locally, with the Android SDK
installed: `gradle assembleDebug` in this folder.

Each build is signed with a new debug key, so to install a newer build,
uninstall the old app first.
