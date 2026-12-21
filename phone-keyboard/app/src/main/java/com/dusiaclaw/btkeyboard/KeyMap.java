package com.dusiaclaw.btkeyboard;

/**
 * Maps characters to USB HID keyboard usage codes for a US English layout,
 * which is how Windows reads them when its keyboard layout is "US".
 */
final class KeyMap {
    static final byte MOD_CTRL = 0x01;
    static final byte MOD_SHIFT = 0x02;
    static final byte MOD_ALT = 0x04;
    static final byte MOD_WIN = 0x08;

    static final byte KEY_ENTER = 0x28;
    static final byte KEY_ESC = 0x29;
    static final byte KEY_BACKSPACE = 0x2A;
    static final byte KEY_TAB = 0x2B;
    static final byte KEY_SPACE = 0x2C;
    static final byte KEY_DELETE = 0x4C;
    static final byte KEY_HOME = 0x4A;
    static final byte KEY_END = 0x4D;
    static final byte KEY_RIGHT = 0x4F;
    static final byte KEY_LEFT = 0x50;
    static final byte KEY_DOWN = 0x51;
    static final byte KEY_UP = 0x52;

    /** A key press: the key's usage code plus the modifiers it needs. */
    static final class Stroke {
        final byte key;
        final byte modifiers;

        Stroke(int key, int modifiers) {
            this.key = (byte) key;
            this.modifiers = (byte) modifiers;
        }
    }

    private static final String PLAIN_SYMBOLS = "-=[]\\;'`,./";
    private static final int[] PLAIN_CODES = {0x2D, 0x2E, 0x2F, 0x30, 0x31, 0x33, 0x34, 0x35, 0x36, 0x37, 0x38};
    private static final String SHIFT_SYMBOLS = "_+{}|:\"~<>?";
    private static final String SHIFT_DIGITS = ")!@#$%^&*(";

    private KeyMap() {}

    /** Returns the stroke for a character, or null if it can't be typed. */
    static Stroke forChar(char c) {
        if (c >= 'a' && c <= 'z') return new Stroke(0x04 + (c - 'a'), 0);
        if (c >= 'A' && c <= 'Z') return new Stroke(0x04 + (c - 'A'), MOD_SHIFT);
        if (c >= '1' && c <= '9') return new Stroke(0x1E + (c - '1'), 0);
        if (c == '0') return new Stroke(0x27, 0);
        if (c == ' ') return new Stroke(KEY_SPACE, 0);
        if (c == '\n') return new Stroke(KEY_ENTER, 0);
        if (c == '\t') return new Stroke(KEY_TAB, 0);

        int i = PLAIN_SYMBOLS.indexOf(c);
        if (i >= 0) return new Stroke(PLAIN_CODES[i], 0);
        i = SHIFT_SYMBOLS.indexOf(c);
        if (i >= 0) return new Stroke(PLAIN_CODES[i], MOD_SHIFT);
        i = SHIFT_DIGITS.indexOf(c);
        if (i >= 0) return new Stroke(i == 0 ? 0x27 : 0x1E + (i - 1), MOD_SHIFT);

        // Phone keyboards sometimes insert "smart" punctuation.
        switch (c) {
            case '\u2018': case '\u2019': return new Stroke(0x34, 0);           // ' 
            case '\u201C': case '\u201D': return new Stroke(0x34, MOD_SHIFT);   // "
            case '\u2013': case '\u2014': return new Stroke(0x2D, 0);           // -
            case '\u00A0': return new Stroke(KEY_SPACE, 0);
            default: return null;
        }
    }
}
