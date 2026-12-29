import * as Tone from 'tone';

export class AudioEngine {
  private metronomeSynth: Tone.Synth | null = null;
  private metronomeLoop: Tone.Loop | null = null;
  private beatIndex = 0;
  private isMetronomeRunning = false;

  public async ensureStarted(): Promise<void> {
    const context = Tone.getContext();

    // Reduce scheduling latency for live instrument playback
    context.lookAhead = 0.01;

    if (context.state !== 'running') {
      await Tone.start();
    }
  }

  public startMetronome(bpm: number, onBeat?: (beat: number) => void): void {
    this.stopMetronome();

    if (!this.metronomeSynth) {
      this.metronomeSynth = new Tone.Synth({
        oscillator: { type: 'triangle' },
        envelope: {
          attack: 0.002,
          decay: 0.045,
          sustain: 0,
          release: 0.02,
        },
        volume: -10,
      }).toDestination();
    }

    Tone.getTransport().bpm.value = bpm;
    this.beatIndex = 0;

    this.metronomeLoop = new Tone.Loop((time) => {
      const currentBeat = this.beatIndex % 4;
      const freq = currentBeat === 0 ? 1100 : 760;
      const vel = currentBeat === 0 ? 0.85 : 0.5;
      this.metronomeSynth?.triggerAttackRelease(freq, '32n', time, vel);

      Tone.getDraw().schedule(() => {
        onBeat?.(currentBeat);
      }, time);

      this.beatIndex++;
    }, '4n');

    this.metronomeLoop.start(0);
    if (Tone.getTransport().state !== 'started') {
      Tone.getTransport().start();
    }
    this.isMetronomeRunning = true;
  }

  public updateMetronomeBpm(bpm: number): void {
    Tone.getTransport().bpm.rampTo(bpm, 0.05);
  }

  public stopMetronome(): void {
    if (this.metronomeLoop) {
      this.metronomeLoop.stop();
      this.metronomeLoop.dispose();
      this.metronomeLoop = null;
    }
    if (this.isMetronomeRunning && Tone.getTransport().state === 'started') {
      Tone.getTransport().stop();
    }
    this.isMetronomeRunning = false;
    this.beatIndex = 0;
  }

  public dispose(): void {
    this.stopMetronome();
    this.metronomeSynth?.dispose();
    this.metronomeSynth = null;
  }
}

export const audioEngine = new AudioEngine();
