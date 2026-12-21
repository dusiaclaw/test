package com.dusiaclaw.btkeyboard;

import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothHidDevice;
import android.bluetooth.BluetoothHidDeviceAppSdpSettings;
import android.bluetooth.BluetoothProfile;
import android.content.Context;
import android.os.Handler;
import android.os.HandlerThread;
import android.os.Looper;

import java.util.concurrent.ConcurrentLinkedQueue;
import java.util.concurrent.Executor;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Registers the phone as a Bluetooth HID keyboard and sends key presses
 * to the connected computer.
 */
@SuppressLint("MissingPermission") // MainActivity asks for the permissions first.
final class HidKeyboard {

    interface Listener {
        void onStatus(String message);
        void onConnectionChanged(BluetoothDevice device, boolean connected);
    }

    private static final int REPORT_ID = 1;
    /** How long to wait before retrying when the Bluetooth stack is busy. */
    private static final long RETRY_DELAY_MS = 5;
    /** Give up on a report only after this long (or when disconnected). */
    private static final long GIVE_UP_MS = 3000;

    /** Standard boot keyboard report: modifiers, reserved, 6 keys. */
    private static final byte[] DESCRIPTOR = {
            0x05, 0x01,             // Usage Page (Generic Desktop)
            0x09, 0x06,             // Usage (Keyboard)
            (byte) 0xA1, 0x01,      // Collection (Application)
            (byte) 0x85, REPORT_ID, //   Report ID
            0x05, 0x07,             //   Usage Page (Key Codes)
            0x19, (byte) 0xE0,      //   Usage Minimum (224)
            0x29, (byte) 0xE7,      //   Usage Maximum (231)
            0x15, 0x00,             //   Logical Minimum (0)
            0x25, 0x01,             //   Logical Maximum (1)
            0x75, 0x01,             //   Report Size (1)
            (byte) 0x95, 0x08,      //   Report Count (8)
            (byte) 0x81, 0x02,      //   Input (Data, Variable, Absolute): modifiers
            (byte) 0x95, 0x01,      //   Report Count (1)
            0x75, 0x08,             //   Report Size (8)
            (byte) 0x81, 0x01,      //   Input (Constant): reserved byte
            (byte) 0x95, 0x05,      //   Report Count (5)
            0x75, 0x01,             //   Report Size (1)
            0x05, 0x08,             //   Usage Page (LEDs)
            0x19, 0x01,             //   Usage Minimum (1)
            0x29, 0x05,             //   Usage Maximum (5)
            (byte) 0x91, 0x02,      //   Output (Data, Variable, Absolute): LEDs
            (byte) 0x95, 0x01,      //   Report Count (1)
            0x75, 0x03,             //   Report Size (3)
            (byte) 0x91, 0x01,      //   Output (Constant): padding
            (byte) 0x95, 0x06,      //   Report Count (6)
            0x75, 0x08,             //   Report Size (8)
            0x15, 0x00,             //   Logical Minimum (0)
            0x25, 0x65,             //   Logical Maximum (101)
            0x05, 0x07,             //   Usage Page (Key Codes)
            0x19, 0x00,             //   Usage Minimum (0)
            0x29, 0x65,             //   Usage Maximum (101)
            (byte) 0x81, 0x00,      //   Input (Data, Array): keys
            (byte) 0xC0             // End Collection
    };

    private final Context context;
    private final Listener listener;
    private final BluetoothAdapter adapter;
    private final Handler main = new Handler(Looper.getMainLooper());
    private final HandlerThread senderThread = new HandlerThread("hid-sender");
    private final Handler sender;

    private BluetoothHidDevice hid;
    private volatile BluetoothDevice host;
    private boolean registered;

    /** Key presses waiting to be sent, as {key, modifiers} pairs. */
    private final ConcurrentLinkedQueue<byte[]> pending = new ConcurrentLinkedQueue<>();
    private final AtomicBoolean drainScheduled = new AtomicBoolean();

    // Diagnostics, shown in the app.
    private final AtomicLong reportsSent = new AtomicLong();
    private final AtomicLong busyRetries = new AtomicLong();
    private final AtomicLong reportsDropped = new AtomicLong();
    private final AtomicLong sendNanos = new AtomicLong();
    private volatile String protocolMode = "report (default)";

    HidKeyboard(Context context, BluetoothAdapter adapter, Listener listener) {
        this.context = context.getApplicationContext();
        this.adapter = adapter;
        this.listener = listener;
        senderThread.start();
        sender = new Handler(senderThread.getLooper());
    }

    void start() {
        listener.onStatus("Starting Bluetooth keyboard…");
        boolean ok = adapter.getProfileProxy(context, profileListener, BluetoothProfile.HID_DEVICE);
        if (!ok) {
            listener.onStatus("This phone does not support acting as a Bluetooth keyboard.");
        }
    }

    void stop() {
        if (hid != null) {
            if (host != null) hid.disconnect(host);
            if (registered) hid.unregisterApp();
            adapter.closeProfileProxy(BluetoothProfile.HID_DEVICE, hid);
            hid = null;
        }
        senderThread.quitSafely();
    }

    boolean isRegistered() {
        return registered;
    }

    BluetoothDevice connectedHost() {
        return host;
    }

    void connect(BluetoothDevice device) {
        if (hid == null || !registered) {
            listener.onStatus("Keyboard is not ready yet.");
            return;
        }
        listener.onStatus("Connecting to " + nameOf(device) + "…");
        if (!hid.connect(device)) {
            listener.onStatus("Could not start connecting to " + nameOf(device) + ".");
        }
    }

    void disconnect() {
        if (hid != null && host != null) hid.disconnect(host);
    }

    /** Presses and releases one key with the given modifiers. */
    void press(byte key, byte modifiers) {
        pending.add(new byte[]{key, modifiers});
        if (drainScheduled.compareAndSet(false, true)) sender.post(this::drain);
    }

    /**
     * Sends all queued key presses, each as a press followed straight away
     * by a release, so a slow link can never leave a key held down (which
     * makes Windows auto-repeat it).
     */
    private void drain() {
        drainScheduled.set(false);
        byte[] next;
        while ((next = pending.poll()) != null) {
            send(next[0], next[1]);
            send((byte) 0, (byte) 0);
        }
    }

    /** Number of key presses still waiting to be sent. */
    int queued() {
        return pending.size();
    }

    String diagnostics() {
        long sent = reportsSent.get();
        long avgUs = sent == 0 ? 0 : sendNanos.get() / sent / 1000;
        return "Reports sent: " + sent
                + " · busy retries: " + busyRetries.get()
                + " · dropped: " + reportsDropped.get()
                + " · avg send call: " + avgUs + " µs"
                + " · waiting: " + pending.size()
                + " · protocol: " + protocolMode;
    }

    /** Presses and releases only modifier keys, e.g. the Windows key alone. */
    void pressModifiers(byte modifiers) {
        press((byte) 0, modifiers);
    }

    private void send(byte key, byte modifiers) {
        BluetoothHidDevice h = hid;
        BluetoothDevice d = host;
        if (h == null || d == null) return;
        byte[] report = new byte[8];
        report[0] = modifiers;
        report[2] = key;
        long begin = System.nanoTime();
        long deadline = System.currentTimeMillis() + GIVE_UP_MS;
        while (true) {
            long t = System.nanoTime();
            boolean ok = h.sendReport(d, REPORT_ID, report);
            sendNanos.addAndGet(System.nanoTime() - t);
            if (ok) {
                reportsSent.incrementAndGet();
                return;
            }
            if (host == null || System.currentTimeMillis() > deadline) {
                reportsDropped.incrementAndGet();
                return;
            }
            busyRetries.incrementAndGet();
            try {
                Thread.sleep(RETRY_DELAY_MS);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                return;
            }
        }
    }

    static String nameOf(BluetoothDevice device) {
        try {
            String name = device.getName();
            return name != null ? name : device.getAddress();
        } catch (SecurityException e) {
            return "device";
        }
    }

    private final BluetoothProfile.ServiceListener profileListener = new BluetoothProfile.ServiceListener() {
        @Override
        public void onServiceConnected(int profile, BluetoothProfile proxy) {
            hid = (BluetoothHidDevice) proxy;
            BluetoothHidDeviceAppSdpSettings sdp = new BluetoothHidDeviceAppSdpSettings(
                    "Phone Keyboard",
                    "Bluetooth keyboard",
                    "Phone Keyboard",
                    BluetoothHidDevice.SUBCLASS1_KEYBOARD,
                    DESCRIPTOR);
            Executor executor = main::post;
            boolean ok = hid.registerApp(sdp, null, null, executor, callback);
            if (!ok) {
                listener.onStatus("Could not register as a keyboard. "
                        + "Another keyboard or mouse app may be using Bluetooth: close it and reopen this app.");
            }
        }

        @Override
        public void onServiceDisconnected(int profile) {
            hid = null;
            registered = false;
            host = null;
            listener.onStatus("Bluetooth keyboard service stopped.");
        }
    };

    private final BluetoothHidDevice.Callback callback = new BluetoothHidDevice.Callback() {
        @Override
        public void onAppStatusChanged(BluetoothDevice pluggedDevice, boolean isRegistered) {
            registered = isRegistered;
            if (isRegistered) {
                listener.onStatus("Ready. Pair from your PC, or tap a paired PC below.");
                if (pluggedDevice != null) connect(pluggedDevice);
            } else {
                host = null;
                listener.onStatus("Keyboard stopped. Reopen the app to start it again.");
            }
        }

        @Override
        public void onConnectionStateChanged(BluetoothDevice device, int state) {
            if (state == BluetoothProfile.STATE_CONNECTED) {
                host = device;
                listener.onConnectionChanged(device, true);
            } else if (state == BluetoothProfile.STATE_DISCONNECTED) {
                if (device.equals(host)) host = null;
                listener.onConnectionChanged(device, false);
            }
        }

        @Override
        public void onGetReport(BluetoothDevice device, byte type, byte id, int bufferSize) {
            if (hid == null) return;
            if (type == BluetoothHidDevice.REPORT_TYPE_INPUT) {
                hid.replyReport(device, type, (byte) REPORT_ID, new byte[8]);
            } else {
                hid.reportError(device, BluetoothHidDevice.ERROR_RSP_UNSUPPORTED_REQ);
            }
        }

        @Override
        public void onSetProtocol(BluetoothDevice device, byte protocol) {
            protocolMode = protocol == BluetoothHidDevice.PROTOCOL_BOOT_MODE ? "boot" : "report";
        }

        @Override
        public void onSetReport(BluetoothDevice device, byte type, byte id, byte[] data) {
            // The PC sends Caps Lock / Num Lock LED states here. Accept and ignore them.
            if (hid != null) hid.reportError(device, BluetoothHidDevice.ERROR_RSP_SUCCESS);
        }
    };
}
