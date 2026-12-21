package com.dusiaclaw.btkeyboard;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.os.Build;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.ToggleButton;

import java.util.ArrayList;
import java.util.List;

@SuppressLint("MissingPermission") // Permissions are requested before Bluetooth is used.
public class MainActivity extends Activity implements HidKeyboard.Listener {

    private static final int REQ_PERMISSIONS = 1;
    private static final int REQ_ENABLE_BT = 2;
    private static final int REQ_DISCOVERABLE = 3;
    /** Clear the typing box after this many characters, to keep it fast. */
    private static final int MAX_BUFFER = 200;

    private BluetoothAdapter adapter;
    private HidKeyboard keyboard;

    private TextView status;
    private TextView diag;
    private final android.os.Handler ui = new android.os.Handler(android.os.Looper.getMainLooper());
    private final Runnable diagTick = new Runnable() {
        @Override
        public void run() {
            if (keyboard != null) diag.setText(keyboard.diagnostics());
            ui.postDelayed(this, 500);
        }
    };
    private LinearLayout deviceList;
    private EditText input;
    private ToggleButton ctrl, alt, shift, win, live;

    private String lastText = "";
    private boolean ignoreChanges;
    /** Live: every change is typed at once. Otherwise text is sent with the Send buttons. */
    private boolean liveMode;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        setContentView(buildUi());

        BluetoothManager manager = getSystemService(BluetoothManager.class);
        adapter = manager != null ? manager.getAdapter() : null;
        if (adapter == null) {
            onStatus("This phone has no Bluetooth.");
            return;
        }
        if (hasPermissions()) {
            ensureBluetoothOn();
        } else {
            requestPermissions(requiredPermissions(), REQ_PERMISSIONS);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        IntentFilter filter = new IntentFilter(BluetoothDevice.ACTION_BOND_STATE_CHANGED);
        filter.addAction(BluetoothAdapter.ACTION_STATE_CHANGED);
        if (Build.VERSION.SDK_INT >= 33) {
            registerReceiver(bluetoothReceiver, filter, Context.RECEIVER_EXPORTED);
        } else {
            registerReceiver(bluetoothReceiver, filter);
        }
        refreshDevices();
        ui.post(diagTick);
    }

    @Override
    protected void onPause() {
        super.onPause();
        ui.removeCallbacks(diagTick);
        unregisterReceiver(bluetoothReceiver);
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (keyboard != null) keyboard.stop();
    }

    // ---- Setup -------------------------------------------------------------

    private String[] requiredPermissions() {
        if (Build.VERSION.SDK_INT >= 31) {
            return new String[]{Manifest.permission.BLUETOOTH_CONNECT, Manifest.permission.BLUETOOTH_ADVERTISE};
        }
        return new String[0];
    }

    private boolean hasPermissions() {
        for (String p : requiredPermissions()) {
            if (checkSelfPermission(p) != PackageManager.PERMISSION_GRANTED) return false;
        }
        return true;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        if (requestCode != REQ_PERMISSIONS) return;
        if (hasPermissions()) {
            ensureBluetoothOn();
        } else {
            onStatus("Bluetooth permission is needed. Allow \"Nearby devices\" for this app in Settings, then reopen it.");
        }
    }

    private void ensureBluetoothOn() {
        if (adapter.isEnabled()) {
            startKeyboard();
        } else {
            onStatus("Turn on Bluetooth to continue.");
            startActivityForResult(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE), REQ_ENABLE_BT);
        }
    }

    private void startKeyboard() {
        if (keyboard != null) return;
        keyboard = new HidKeyboard(this, adapter, this);
        keyboard.start();
        refreshDevices();
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQ_ENABLE_BT) {
            if (adapter.isEnabled()) startKeyboard();
            else onStatus("Bluetooth is off. Turn it on, then reopen the app.");
        } else if (requestCode == REQ_DISCOVERABLE && resultCode != RESULT_CANCELED) {
            onStatus("Visible for 2 minutes. On the PC: Settings → Bluetooth & devices → Add device → Bluetooth, then pick this phone.");
        }
    }

    private final BroadcastReceiver bluetoothReceiver = new BroadcastReceiver() {
        @Override
        public void onReceive(Context context, Intent intent) {
            if (BluetoothAdapter.ACTION_STATE_CHANGED.equals(intent.getAction())
                    && adapter.getState() == BluetoothAdapter.STATE_ON
                    && hasPermissions()) {
                startKeyboard();
            }
            refreshDevices();
        }
    };

    // ---- HidKeyboard.Listener ---------------------------------------------

    @Override
    public void onStatus(String message) {
        runOnUiThread(() -> status.setText(message));
    }

    @Override
    public void onConnectionChanged(BluetoothDevice device, boolean connected) {
        runOnUiThread(() -> {
            if (connected) {
                status.setText("Connected to " + HidKeyboard.nameOf(device) + ". Start typing!");
                status.setBackgroundColor(Color.parseColor("#C8E6C9"));
                input.requestFocus();
            } else {
                status.setText("Disconnected from " + HidKeyboard.nameOf(device) + ".");
                status.setBackgroundColor(Color.parseColor("#FFF3E0"));
            }
            refreshDevices();
        });
    }

    // ---- Typing ------------------------------------------------------------

    private boolean ready() {
        if (keyboard == null || keyboard.connectedHost() == null) {
            onStatus("Not connected to a PC yet.");
            return false;
        }
        return true;
    }

    /** Takes the sticky modifier buttons and clears them, like a phone's shift key. */
    private byte takeModifiers() {
        int m = 0;
        if (ctrl.isChecked()) m |= KeyMap.MOD_CTRL;
        if (alt.isChecked()) m |= KeyMap.MOD_ALT;
        if (shift.isChecked()) m |= KeyMap.MOD_SHIFT;
        if (win.isChecked()) m |= KeyMap.MOD_WIN;
        ctrl.setChecked(false);
        alt.setChecked(false);
        shift.setChecked(false);
        win.setChecked(false);
        return (byte) m;
    }

    private void sendKey(byte key) {
        if (!ready()) return;
        keyboard.press(key, takeModifiers());
    }

    private void sendKey(byte key, int modifiers) {
        if (!ready()) return;
        keyboard.press(key, (byte) (modifiers | takeModifiers()));
    }

    private void typeText(CharSequence text) {
        if (!ready()) return;
        for (int i = 0; i < text.length(); i++) {
            KeyMap.Stroke s = KeyMap.forChar(text.charAt(i));
            if (s == null) continue; // Not on a US keyboard (e.g. emoji): skip it.
            keyboard.press(s.key, (byte) (s.modifiers | takeModifiers()));
        }
    }

    /**
     * Compares the typing box before and after each change, then sends
     * Backspace for removed characters and key presses for new ones.
     */
    private final TextWatcher watcher = new TextWatcher() {
        @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
        @Override public void onTextChanged(CharSequence s, int start, int before, int count) {}

        @Override
        public void afterTextChanged(Editable s) {
            if (ignoreChanges) return;
            String now = s.toString();
            if (!liveMode) {
                lastText = now;
                return;
            }
            int common = 0;
            int max = Math.min(now.length(), lastText.length());
            while (common < max && now.charAt(common) == lastText.charAt(common)) common++;

            int removed = lastText.length() - common;
            if (ready()) {
                byte mods = 0;
                for (int i = 0; i < removed; i++) keyboard.press(KeyMap.KEY_BACKSPACE, mods);
                typeText(now.substring(common));
            }
            lastText = now;

            if (now.endsWith("\n") || now.length() > MAX_BUFFER) clearBuffer();
        }
    };

    /** Write mode: types the whole box on the PC, then empties it. */
    private void sendAll(boolean pressEnter) {
        if (!ready()) return;
        typeText(input.getText());
        if (pressEnter) keyboard.press(KeyMap.KEY_ENTER, (byte) 0);
        clearBuffer();
    }

    private void setLiveMode(boolean on) {
        liveMode = on;
        ignoreChanges = true;
        input.setText("");
        lastText = "";
        ignoreChanges = false;
        int type = InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE;
        if (on) {
            // No autocorrect in live mode: corrections would retype whole words.
            type |= InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD | InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS;
            input.setHint("Live: everything you type goes to the PC right away.");
        } else {
            type |= InputType.TYPE_TEXT_FLAG_AUTO_CORRECT | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES;
            input.setHint("Write your text here, then tap Send.");
        }
        input.setInputType(type);
        input.setTypeface(Typeface.MONOSPACE);
        if (sendRow != null) sendRow.setVisibility(on ? View.GONE : View.VISIBLE);
    }

    private LinearLayout sendRow;

    private void clearBuffer() {
        input.post(() -> {
            ignoreChanges = true;
            input.setText("");
            lastText = "";
            ignoreChanges = false;
        });
    }

    // ---- Paired devices ----------------------------------------------------

    private void refreshDevices() {
        if (deviceList == null) return;
        deviceList.removeAllViews();
        if (adapter == null || !hasPermissions() || !adapter.isEnabled()) return;

        List<BluetoothDevice> devices = new ArrayList<>(adapter.getBondedDevices());
        BluetoothDevice connected = keyboard != null ? keyboard.connectedHost() : null;
        for (BluetoothDevice d : devices) {
            boolean isComputer = d.getBluetoothClass() != null
                    && d.getBluetoothClass().getMajorDeviceClass() == android.bluetooth.BluetoothClass.Device.Major.COMPUTER;
            if (!isComputer && !d.equals(connected)) continue;

            Button b = new Button(this);
            boolean on = d.equals(connected);
            b.setText((on ? "✓ Connected: " : "Connect to ") + HidKeyboard.nameOf(d));
            b.setAllCaps(false);
            b.setOnClickListener(v -> {
                if (on) keyboard.disconnect();
                else if (keyboard != null) keyboard.connect(d);
            });
            deviceList.addView(b);
        }
        if (deviceList.getChildCount() == 0) {
            TextView none = new TextView(this);
            none.setText("No paired PC yet. Tap \"Make visible\", then add this phone from the PC's Bluetooth settings.");
            none.setPadding(0, dp(4), 0, dp(4));
            deviceList.addView(none);
        }
    }

    // ---- UI ----------------------------------------------------------------

    private View buildUi() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setPadding(dp(12), dp(12), dp(12), dp(12));

        status = new TextView(this);
        status.setPadding(dp(10), dp(10), dp(10), dp(10));
        status.setBackgroundColor(Color.parseColor("#FFF3E0"));
        status.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15);
        root.addView(status);

        Button visible = button("Make visible to PC", v -> {
            Intent i = new Intent(BluetoothAdapter.ACTION_REQUEST_DISCOVERABLE);
            i.putExtra(BluetoothAdapter.EXTRA_DISCOVERABLE_DURATION, 120);
            startActivityForResult(i, REQ_DISCOVERABLE);
        });
        root.addView(visible);

        deviceList = new LinearLayout(this);
        deviceList.setOrientation(LinearLayout.VERTICAL);
        root.addView(deviceList);

        input = new EditText(this) {
            @Override
            protected void onSelectionChanged(int selStart, int selEnd) {
                // Live mode: keep the cursor at the end so the text diff matches what the PC has.
                if (!liveMode || getText() == null) { super.onSelectionChanged(selStart, selEnd); return; }
                int len = length();
                if (selStart != len || selEnd != len) setSelection(len);
                else super.onSelectionChanged(selStart, selEnd);
            }
        };
        input.setMinLines(3);
        input.setGravity(Gravity.TOP | Gravity.START);
        input.setTypeface(Typeface.MONOSPACE);
        input.addTextChangedListener(watcher);
        input.setOnKeyListener((v, keyCode, event) -> {
            // Backspace on an empty box: the phone keyboard sends a key event instead.
            if (liveMode && event.getAction() == KeyEvent.ACTION_DOWN
                    && keyCode == KeyEvent.KEYCODE_DEL && input.length() == 0) {
                sendKey(KeyMap.KEY_BACKSPACE);
                return true;
            }
            return false;
        });
        root.addView(input, new LinearLayout.LayoutParams(
                LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT));

        sendRow = row(
                button("Send", v -> sendAll(false)),
                button("Send + Enter", v -> sendAll(true)));
        root.addView(sendRow);

        live = toggle("Live typing");
        live.setOnCheckedChangeListener((b, on) -> setLiveMode(on));
        root.addView(row(live));
        setLiveMode(false);

        ctrl = toggle("Ctrl");
        alt = toggle("Alt");
        shift = toggle("Shift");
        win = toggle("Win");
        root.addView(row(ctrl, alt, shift, win));

        root.addView(row(
                button("Esc", v -> sendKey(KeyMap.KEY_ESC)),
                button("Tab", v -> sendKey(KeyMap.KEY_TAB)),
                button("⌫", v -> sendKey(KeyMap.KEY_BACKSPACE)),
                button("Del", v -> sendKey(KeyMap.KEY_DELETE)),
                button("Enter", v -> sendKey(KeyMap.KEY_ENTER))));

        root.addView(row(
                button("Home", v -> sendKey(KeyMap.KEY_HOME)),
                button("←", v -> sendKey(KeyMap.KEY_LEFT)),
                button("↑", v -> sendKey(KeyMap.KEY_UP)),
                button("↓", v -> sendKey(KeyMap.KEY_DOWN)),
                button("→", v -> sendKey(KeyMap.KEY_RIGHT)),
                button("End", v -> sendKey(KeyMap.KEY_END))));

        root.addView(row(
                button("Start menu", v -> {
                    if (ready()) keyboard.pressModifiers((byte) (KeyMap.MOD_WIN | takeModifiers()));
                }),
                button("Ctrl+Alt+Del", v -> sendKey(KeyMap.KEY_DELETE, KeyMap.MOD_CTRL | KeyMap.MOD_ALT))));

        TextView note = new TextView(this);
        note.setText("Uses the US keyboard layout. Ctrl/Alt/Shift/Win apply to the next key. Special-key buttons work at once in both modes.");
        note.setTextSize(TypedValue.COMPLEX_UNIT_SP, 12);
        note.setPadding(0, dp(8), 0, 0);
        root.addView(note);

        diag = new TextView(this);
        diag.setTextSize(TypedValue.COMPLEX_UNIT_SP, 11);
        diag.setTypeface(Typeface.MONOSPACE);
        diag.setPadding(0, dp(6), 0, 0);
        root.addView(diag);

        ScrollView scroll = new ScrollView(this);
        scroll.addView(root);
        return scroll;
    }

    private Button button(String label, View.OnClickListener onClick) {
        Button b = new Button(this);
        b.setText(label);
        b.setAllCaps(false);
        b.setOnClickListener(onClick);
        return b;
    }

    private ToggleButton toggle(String label) {
        ToggleButton t = new ToggleButton(this);
        t.setText(label);
        t.setTextOn(label + " ●");
        t.setTextOff(label);
        t.setAllCaps(false);
        return t;
    }

    private LinearLayout row(View... views) {
        LinearLayout row = new LinearLayout(this);
        row.setOrientation(LinearLayout.HORIZONTAL);
        for (View v : views) {
            LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f);
            row.addView(v, lp);
        }
        return row;
    }

    private int dp(int value) {
        return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value, getResources().getDisplayMetrics());
    }
}
