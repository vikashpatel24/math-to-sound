"""
Generate audio from mathematical functions — the technique behind
@lingualin_'s "What does <function> sound like?" posts.

Each function is sampled at 44.1 kHz, normalized so it doesn't clip,
and written as a .wav file you can play.
"""
import numpy as np
import wave

SAMPLE_RATE = 44100
DURATION = 3.0  # seconds


def render(name, func, freq=220.0):
    """Sample `func` as an audio waveform and save to <name>.wav."""
    t = np.linspace(0, DURATION, int(SAMPLE_RATE * DURATION), endpoint=False)

    # Drive the function with a phase that sweeps at `freq` Hz
    phase = 2 * np.pi * freq * t
    signal = func(phase)

    # Normalize to [-1, 1] so speakers don't explode
    signal = signal / np.max(np.abs(signal))

    # Convert to 16-bit PCM
    pcm = (signal * 32767).astype(np.int16)

    with wave.open(f"{name}.wav", "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SAMPLE_RATE)
        w.writeframes(pcm.tobytes())
    print(f"wrote {name}.wav")


# 1. Pure sine — a clean 220 Hz tone
render("sine", lambda x: np.sin(x))

# 2. Square wave — same pitch, harsh/buzzy because of sharp edges
render("square", lambda x: np.sign(np.sin(x)))

# 3. Sawtooth — bright, like a synth lead
render("sawtooth", lambda x: 2 * ((x / (2 * np.pi)) % 1) - 1)

# 4. Fourier series approximating a square wave — you HEAR it
#    gain harmonics as more terms are added
def fourier_square(x, n_terms=8):
    out = np.zeros_like(x)
    for k in range(1, n_terms * 2, 2):  # odd harmonics only
        out += np.sin(k * x) / k
    return out
render("fourier_square_8_terms", fourier_square)

# 5. Frequency modulation — sin(x) modulated by another sin
#    This is how the "bell-like" / metallic timbres are made
render("fm_bell", lambda x: np.sin(x + 3 * np.sin(x * 2)))

# 6. sinh(x) — explodes, so we tame it with tanh.
#    Produces a distorted, "growling" tone.
render("sinh_tamed", lambda x: np.tanh(np.sinh(np.sin(x))))

# 7. The "happy function" trick — a major chord built from 3 sines
def happy(x):
    return np.sin(x) + np.sin(x * 5/4) + np.sin(x * 3/2)
render("happy_chord", happy)

print("\nPlay any .wav file to hear the function.")
