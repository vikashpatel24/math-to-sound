/* ───────────────────────────────────────────────────────────────
   Math to Sound — preset library
   117 curated presets across 14 categories.
   The ASMR set is the centerpiece — slow, satisfying, tingle-tuned.
   ─────────────────────────────────────────────────────────────── */

window.MTS_CATEGORIES = [
  { id: 'all',      name: 'All',           icon: '◉' },
  { id: 'asmr',     name: 'ASMR',          icon: '✨' },
  { id: 'sleep',    name: 'Sleep / Focus', icon: '💤' },
  { id: 'bells',    name: 'Bells',         icon: '🔔' },
  { id: 'bright',   name: 'Bright',        icon: '💎' },
  { id: 'dark',     name: 'Dark',          icon: '🌑' },
  { id: 'chords',   name: 'Chords',        icon: '♪'  },
  { id: 'harmonic', name: 'Harmonic',      icon: '∿'  },
  { id: 'fm',       name: 'Modulation',    icon: '~'  },
  { id: 'distort',  name: 'Distortion',    icon: '⚡' },
  { id: 'glitch',   name: 'Glitch',        icon: '◢' },
  { id: 'classics', name: 'Math classics', icon: '𝜋' },
  { id: 'funky',    name: 'Pop / Fun',     icon: '🎮' },
  { id: 'chaos',    name: 'Chaos',         icon: '∞' },
  { id: 'basic',    name: 'Basic waves',   icon: '/' },
];

window.MTS_PRESETS = [
  /* ─── ASMR / Ambient (20) — slow modulations, tingles, sleep-tuned ─── */
  { cat: 'asmr', name: '✨ tingle',         expr: 'sin(x) * (0.5 + 0.5*sin(0.003*x))',                                    freq: 880,  dur: 'inf' },
  { cat: 'asmr', name: '🌊 ocean',          expr: 'sin(x) * (0.7 + 0.3*sin(0.001*x)) + sin(1.003*x)*0.5',                 freq: 110,  dur: 'inf' },
  { cat: 'asmr', name: '🍃 breeze',         expr: 'sin(x + 5*sin(0.002*x)) * (0.6 + 0.4*sin(0.01*x))',                    freq: 330,  dur: 'inf' },
  { cat: 'asmr', name: '🔔 singing bowl',   expr: 'sin(x) + sin(1.5*x)*0.6 + sin(2.34*x)*0.3 + sin(3.7*x)*0.15',          freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '🌙 moonlight',      expr: 'sin(x) + sin(0.5*x)*0.3 + sin(2*x)*0.2*sin(0.005*x)',                  freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '💤 sleep wave',     expr: 'sin(x) * sin(0.001*x)^2',                                              freq: 110,  dur: 'inf' },
  { cat: 'asmr', name: '🧘 om',             expr: 'sin(x) + sin(2*x)/3 + sin(3*x)/5',                                     freq: 110,  dur: 'inf' },
  { cat: 'asmr', name: '🪷 chorus lotus',   expr: 'sin(x) + sin(1.005*x) + sin(0.995*x)',                                 freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '⛅ pillow',         expr: 'tanh(sin(x)) * (0.6 + 0.4*sin(0.004*x))',                              freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '🌸 petals',         expr: 'sin(x) * sin(0.5*x) + sin(1.5*x)*0.2',                                 freq: 330,  dur: 'inf' },
  { cat: 'asmr', name: '❄️ snowflakes',     expr: 'sin(x) * (0.5 + 0.5*sin(0.5*x)) * (0.7 + 0.3*sin(0.007*x))',           freq: 880,  dur: 'inf' },
  { cat: 'asmr', name: '🪐 saturn drift',   expr: 'sin(x + 2*sin(0.001*x)) * (0.5 + 0.5*sin(0.005*x))',                   freq: 82,   dur: 'inf' },
  { cat: 'asmr', name: '🌌 stardust',       expr: 'sin(x) + sin(3.14*x)*0.3 + sin(7*x)*0.1',                              freq: 440,  dur: 'inf' },
  { cat: 'asmr', name: '🍯 honey',          expr: 'tanh(sin(x) + sin(2*x)/2) * (0.7 + 0.3*sin(0.003*x))',                 freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '🫧 bubble',         expr: 'sin(x * (1 + 0.05*sin(0.01*x)))',                                      freq: 660,  dur: 'inf' },
  { cat: 'asmr', name: '🪞 mirror chorus',  expr: 'sin(x) + sin(1.001*x) + sin(0.999*x) + sin(2.002*x)*0.4',              freq: 440,  dur: 'inf' },
  { cat: 'asmr', name: '💎 crystal pad',    expr: 'sin(x) + sin(1.5*x)*0.5 + sin(2*x)*0.3 + sin(4*x)*0.1',                freq: 440,  dur: 'inf' },
  { cat: 'asmr', name: '🌫️ fog',            expr: 'sin(x) * (0.6 + 0.4*sin(0.0007*x)) + sin(1.007*x)*0.5',                freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '🛏️ lullaby',        expr: '(sin(x) + sin(1.5*x)*0.6) * (0.5 + 0.5*sin(0.002*x))',                 freq: 220,  dur: 'inf' },
  { cat: 'asmr', name: '🌬️ whisper',        expr: 'tanh(sin(x))*0.7 * (0.4 + 0.6*sin(0.5*x)^2)',                          freq: 880,  dur: 'inf' },

  /* ─── Sleep / Focus (8) — brainwave-inspired ─── */
  { cat: 'sleep', name: 'delta wave',      expr: 'sin(x) * sin(0.0001*x)',                                                freq: 80,   dur: 'inf' },
  { cat: 'sleep', name: 'theta',           expr: 'sin(x + sin(0.001*x))',                                                 freq: 110,  dur: 'inf' },
  { cat: 'sleep', name: 'alpha',           expr: 'sin(x) * (0.5 + 0.5*sin(0.002*x))',                                     freq: 220,  dur: 'inf' },
  { cat: 'sleep', name: 'gamma',           expr: 'sin(x) * (0.7 + 0.3*sin(0.05*x))',                                      freq: 440,  dur: 'inf' },
  { cat: 'sleep', name: 'pink noise-like', expr: 'sin(x) + sin(2.1*x)/2 + sin(4.3*x)/4 + sin(8.7*x)/8',                   freq: 110,  dur: 'inf' },
  { cat: 'sleep', name: 'brown-ish',       expr: 'sin(x) + sin(2.3*x)/4 + sin(4.7*x)/16',                                 freq: 80,   dur: 'inf' },
  { cat: 'sleep', name: 'binaural beat',   expr: 'sin(x) + sin(1.004*x)',                                                 freq: 200,  dur: 'inf' },
  { cat: 'sleep', name: 'focus 432Hz',     expr: 'sin(x) + sin(2*x)*0.2',                                                 freq: 432,  dur: 'inf' },

  /* ─── Bells / Chimes (8) — inharmonic, decaying ─── */
  { cat: 'bells', name: 'glass chime',     expr: 'sin(x + sin(x*1.7))',                                                   freq: 880,  dur: 5    },
  { cat: 'bells', name: 'tubular bell',    expr: 'sin(x) + sin(2.76*x)*0.5 + sin(5.4*x)*0.25',                            freq: 440,  dur: 5    },
  { cat: 'bells', name: 'crystal bell',    expr: 'sin(x + 2*sin(2*x))',                                                   freq: 1100, dur: 5    },
  { cat: 'bells', name: 'music box',       expr: 'sin(x) + sin(3*x)*0.4',                                                 freq: 660,  dur: 3    },
  { cat: 'bells', name: 'wind chime',      expr: 'sin(x) + sin(2.2*x)*0.5 + sin(3.7*x)*0.3',                              freq: 660,  dur: 5    },
  { cat: 'bells', name: 'temple bell',     expr: 'sin(x) + sin(2*x)/2 + sin(4*x)/4 + sin(8*x)/8',                         freq: 220,  dur: 10   },
  { cat: 'bells', name: 'gamelan',         expr: 'sin(x + 1.5*sin(2.4*x))',                                               freq: 440,  dur: 5    },
  { cat: 'bells', name: 'hang drum',       expr: 'sin(x + 3*sin(x))',                                                     freq: 220,  dur: 5    },

  /* ─── Bright / Crystal (8) — high harmonics, sparkly ─── */
  { cat: 'bright', name: 'sparkle',        expr: 'sin(x) * (0.5 + 0.5*sin(20*x))',                                        freq: 880,  dur: 'inf' },
  { cat: 'bright', name: 'twinkle',        expr: 'sin(x) + sin(x*3.14)*0.3 + sin(x*7.7)*0.1',                             freq: 880,  dur: 'inf' },
  { cat: 'bright', name: 'ice',            expr: 'sin(x + 0.5*sin(20*x))',                                                freq: 1100, dur: 'inf' },
  { cat: 'bright', name: 'glitter',        expr: 'sin(x) * sign(sin(0.1*x))',                                             freq: 880,  dur: 'inf' },
  { cat: 'bright', name: 'prism',          expr: 'sin(x) + sin(x*5/4) + sin(x*3/2)*0.5 + sin(x*2)*0.3',                   freq: 660,  dur: 'inf' },
  { cat: 'bright', name: 'diamond',        expr: 'sin(x) + sin(7*x)*0.2 + sin(13*x)*0.05',                                freq: 880,  dur: 'inf' },
  { cat: 'bright', name: 'frost',          expr: 'sin(x + sin(11*x))',                                                    freq: 660,  dur: 'inf' },
  { cat: 'bright', name: 'aurora',         expr: 'sin(x + 2*sin(0.1*x)) + sin(1.5*x + sin(0.1*x))*0.5',                   freq: 660,  dur: 'inf' },

  /* ─── Dark / Sub (6) — low, ominous ─── */
  { cat: 'dark', name: 'abyss',            expr: 'sin(x) * (0.5 + 0.5*sin(0.0005*x))',                                    freq: 55,   dur: 'inf' },
  { cat: 'dark', name: 'growl',            expr: 'tanh(5*sin(x))',                                                        freq: 70,   dur: 'inf' },
  { cat: 'dark', name: 'doom',             expr: 'sin(x) + sin(2*x)/3 + sin(3*x)/7',                                      freq: 60,   dur: 'inf' },
  { cat: 'dark', name: 'sub bass',         expr: 'sin(x)',                                                                freq: 55,   dur: 'inf' },
  { cat: 'dark', name: 'dark drone',       expr: 'sin(x) + sin(0.5*x) + sin(0.333*x)*0.5',                                freq: 110,  dur: 'inf' },
  { cat: 'dark', name: 'void',             expr: 'sin(x) + sin(0.5*x)*0.6',                                               freq: 82,   dur: 'inf' },

  /* ─── Chords (8) — fixed ratios = consonant ─── */
  { cat: 'chords', name: 'major',          expr: 'sin(x) + sin(5*x/4) + sin(3*x/2)',                                      freq: 220 },
  { cat: 'chords', name: 'minor',          expr: 'sin(x) + sin(6*x/5) + sin(3*x/2)',                                      freq: 220 },
  { cat: 'chords', name: 'sus2',           expr: 'sin(x) + sin(9*x/8) + sin(3*x/2)',                                      freq: 220 },
  { cat: 'chords', name: 'sus4',           expr: 'sin(x) + sin(4*x/3) + sin(3*x/2)',                                      freq: 220 },
  { cat: 'chords', name: 'maj7',           expr: 'sin(x) + sin(5*x/4) + sin(3*x/2) + sin(15*x/8)',                        freq: 220 },
  { cat: 'chords', name: 'min7',           expr: 'sin(x) + sin(6*x/5) + sin(3*x/2) + sin(9*x/5)',                         freq: 220 },
  { cat: 'chords', name: 'dim7',           expr: 'sin(x) + sin(6*x/5) + sin(36*x/25)',                                    freq: 220 },
  { cat: 'chords', name: 'power chord',    expr: 'sin(x) + sin(3*x/2) + sin(2*x)',                                        freq: 165 },

  /* ─── Harmonic (10) — Fourier territory ─── */
  { cat: 'harmonic', name: '2 harmonics',  expr: 'sin(x) + sin(2*x)/2',                                                   freq: 220 },
  { cat: 'harmonic', name: '4 harmonics',  expr: 'sin(x) + sin(2*x)/2 + sin(3*x)/3 + sin(4*x)/4',                         freq: 220 },
  { cat: 'harmonic', name: '8 harmonics',  expr: 'sin(x)+sin(2*x)/2+sin(3*x)/3+sin(4*x)/4+sin(5*x)/5+sin(6*x)/6+sin(7*x)/7+sin(8*x)/8', freq: 220 },
  { cat: 'harmonic', name: 'fourier square',   expr: 'sin(x) + sin(3*x)/3 + sin(5*x)/5 + sin(7*x)/7 + sin(9*x)/9',        freq: 220 },
  { cat: 'harmonic', name: 'fourier sawtooth', expr: 'sin(x) - sin(2*x)/2 + sin(3*x)/3 - sin(4*x)/4 + sin(5*x)/5',        freq: 220 },
  { cat: 'harmonic', name: 'fourier triangle', expr: 'sin(x) - sin(3*x)/9 + sin(5*x)/25 - sin(7*x)/49',                   freq: 220 },
  { cat: 'harmonic', name: 'octave stack', expr: 'sin(x) + sin(2*x)/2 + sin(4*x)/4 + sin(8*x)/8 + sin(16*x)/16',          freq: 110 },
  { cat: 'harmonic', name: '5th + octave', expr: 'sin(x) + sin(1.5*x) + sin(2*x)',                                        freq: 165 },
  { cat: 'harmonic', name: 'wide spectrum',expr: 'sin(x) + sin(2*x)/4 + sin(3*x)/9 + sin(4*x)/16 + sin(5*x)/25',          freq: 110 },
  { cat: 'harmonic', name: 'odd only',     expr: 'sin(x) + sin(3*x)/3 + sin(5*x)/5 + sin(7*x)/7',                         freq: 220 },

  /* ─── Modulation / FM (10) ─── */
  { cat: 'fm', name: 'FM bell',            expr: 'sin(x + 3*sin(2*x))',                                                   freq: 440 },
  { cat: 'fm', name: 'FM metallic',        expr: 'sin(x + 5*sin(x*1.414))',                                               freq: 220 },
  { cat: 'fm', name: 'FM glass',           expr: 'sin(x + 2*sin(x*3.5))',                                                 freq: 660 },
  { cat: 'fm', name: 'FM brass',           expr: 'sin(x + 4*sin(x))',                                                     freq: 220 },
  { cat: 'fm', name: 'FM gentle',          expr: 'sin(x + 1.5*sin(x))',                                                   freq: 330 },
  { cat: 'fm', name: 'FM growl',           expr: 'sin(x + 8*sin(0.5*x))',                                                 freq: 110 },
  { cat: 'fm', name: 'ring mod 7',         expr: 'sin(x) * sin(7*x)',                                                     freq: 220 },
  { cat: 'fm', name: 'ring mod 13',        expr: 'sin(x) * sin(13*x)',                                                    freq: 110 },
  { cat: 'fm', name: 'vibrato',            expr: 'sin(x + 8*sin(0.03*x))',                                                freq: 330 },
  { cat: 'fm', name: 'tremolo',            expr: 'sin(x) * (0.5 + 0.5*sin(0.05*x))',                                      freq: 220 },

  /* ─── Distortion (8) ─── */
  { cat: 'distort', name: 'soft clip',     expr: 'tanh(3*sin(x))',                                                        freq: 220 },
  { cat: 'distort', name: 'hard distort',  expr: 'tanh(15*sin(x))',                                                       freq: 220 },
  { cat: 'distort', name: 'sinh growl',    expr: 'tanh(sinh(sin(x)))',                                                    freq: 110 },
  { cat: 'distort', name: 'wave fold',     expr: 'sin(2*pi*sin(x))',                                                      freq: 220 },
  { cat: 'distort', name: 'saturate',      expr: 'tanh(2*sin(x)) + tanh(2*sin(2*x))/2',                                   freq: 220 },
  { cat: 'distort', name: 'bit crush',     expr: 'floor(sin(x)*4)/4',                                                     freq: 220 },
  { cat: 'distort', name: 'fuzz',          expr: 'tanh(8*sin(x)) * (0.7 + 0.3*sin(50*x))',                                freq: 220 },
  { cat: 'distort', name: 'half wave',     expr: 'max(0, sin(x))',                                                        freq: 220 },

  /* ─── Glitch (6) ─── */
  { cat: 'glitch', name: 'broken radio',   expr: 'sin(x) * sign(sin(15*x)) * sign(sin(0.5*x))',                           freq: 440 },
  { cat: 'glitch', name: 'granular',       expr: 'sin(x) * (sin(50*x) > 0 ? 1 : 0)',                                      freq: 220 },
  { cat: 'glitch', name: 'stutter',        expr: 'sin(x) * (sin(8*x) > 0 ? 1 : 0)',                                       freq: 440 },
  { cat: 'glitch', name: 'glitch',         expr: 'sin(x * (1 + 0.5*sign(sin(0.3*x))))',                                   freq: 220 },
  { cat: 'glitch', name: 'modem',          expr: 'sin(x) + sin(2.7*x)*sin(0.5*x)',                                        freq: 1100 },
  { cat: 'glitch', name: 'dial-up',        expr: 'sin(x + 50*sin(0.5*x))',                                                freq: 660 },

  /* ─── Math classics (8) ─── */
  { cat: 'classics', name: 'golden ratio', expr: 'sin(x) + sin(1.618*x) + sin(2.618*x)*0.5',                              freq: 220 },
  { cat: 'classics', name: 'e expansion',  expr: 'sin(x) + sin(2.71828*x)*0.5',                                           freq: 220 },
  { cat: 'classics', name: 'fibonacci',    expr: 'sin(x) + sin(2*x)/2 + sin(3*x)/3 + sin(5*x)/5 + sin(8*x)/8 + sin(13*x)/13', freq: 165 },
  { cat: 'classics', name: 'harmonic mean',expr: 'sin(x) + sin(2*x)/2 + sin(3*x)/3 + sin(4*x)/4 + sin(5*x)/5',             freq: 165 },
  { cat: 'classics', name: 'prime tones',  expr: 'sin(2*x) + sin(3*x)/3 + sin(5*x)/5 + sin(7*x)/7 + sin(11*x)/11',         freq: 110 },
  { cat: 'classics', name: 'root waves',   expr: 'sin(x) + sin(sqrt(2)*x) + sin(sqrt(3)*x)*0.5',                           freq: 220 },
  { cat: 'classics', name: 'chaos drift',  expr: 'sin(x + sin(2*x + sin(3*x + sin(4*x))))',                                freq: 220 },
  { cat: 'classics', name: 'π wobble',     expr: 'sin(x*(1 + 0.05*sin(pi*x/10000)))',                                     freq: 220 },

  /* ─── Pop / Fun (6) ─── */
  { cat: 'funky', name: '8-bit chip',      expr: 'sign(sin(x)) * (0.7 + 0.3*sin(0.5*x))',                                 freq: 440 },
  { cat: 'funky', name: 'dial tone (US)',  expr: 'sin(x) + sin(1.257*x)',                                                 freq: 350 },
  { cat: 'funky', name: 'busy signal',     expr: '(sin(x) + sin(1.227*x)) * sign(sin(0.5*x))',                            freq: 480 },
  { cat: 'funky', name: 'alarm clock',     expr: 'sign(sin(x)) * sign(sin(0.5*x))',                                       freq: 880 },
  { cat: 'funky', name: 'sonar ping',      expr: 'sin(x) * sin(0.5*x)^2',                                                 freq: 660, dur: 3 },
  { cat: 'funky', name: 'siren',           expr: 'sin(x*(1 + 0.5*sin(0.05*x)))',                                          freq: 660, dur: 'inf' },

  /* ─── Chaos / Experimental (6) ─── */
  { cat: 'chaos', name: 'nested infinity', expr: 'sin(x + sin(2*x + sin(3*x + sin(4*x + sin(5*x)))))',                    freq: 220 },
  { cat: 'chaos', name: 'feedback',        expr: 'sin(x + 10*sin(0.01*x))',                                               freq: 220 },
  { cat: 'chaos', name: 'attractor',       expr: 'sin(x)*sin(1.1*x) + sin(2.3*x)*sin(0.7*x)*0.5',                         freq: 220 },
  { cat: 'chaos', name: 'mandelbrot-ish',  expr: 'tanh(sin(x^1.1) + sin(x^0.9))',                                         freq: 220 },
  { cat: 'chaos', name: 'fractal sum',     expr: 'sin(x) + sin(2*x)/4 + sin(4*x)/16 + sin(8*x)/64 + sin(16*x)/256',       freq: 110 },
  { cat: 'chaos', name: 'weirdcore',       expr: 'sin(x*(1 + 0.3*sin(0.1*x))) * sign(sin(7*x))',                          freq: 440 },

  /* ─── Basic waves (5) — the textbook starters ─── */
  { cat: 'basic', name: 'sine',            expr: 'sin(x)',                                                                freq: 220 },
  { cat: 'basic', name: 'square',          expr: 'sign(sin(x))',                                                          freq: 220 },
  { cat: 'basic', name: 'sawtooth',        expr: '2*((x/(2*pi)) % 1) - 1',                                                freq: 220 },
  { cat: 'basic', name: 'triangle',        expr: '2*abs(2*((x/(2*pi)) % 1) - 1) - 1',                                     freq: 220 },
  { cat: 'basic', name: 'pulse 25%',       expr: '((x/(2*pi)) % 1 < 0.25) ? 1 : -1',                                      freq: 220 },
];
