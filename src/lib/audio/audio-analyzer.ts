
export class AudioAnalyzerService {
  private context: AudioContext | null = null;
  private analyzer: AnalyserNode | null = null;
  private dataArray: Uint8Array | null = null;
  private timeArray: Uint8Array | null = null;
  private source: MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null = null;
  
  private lastBeatTime: number = 0;
  private energyHistory: number[] = [];
  private historyMax: number = 40;

  async init(sourceType: 'mic' | 'file', element?: HTMLAudioElement): Promise<void> {
    if (this.context) await this.context.close();
    
    this.context = new (window.AudioContext || (window as any).webkitAudioContext)();
    this.analyzer = this.context.createAnalyser();
    this.analyzer.fftSize = 1024;
    this.analyzer.smoothingTimeConstant = 0.85;

    if (sourceType === 'mic') {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.source = this.context.createMediaStreamSource(stream);
    } else if (sourceType === 'file' && element) {
      this.source = this.context.createMediaElementSource(element);
    }

    if (this.source) {
      this.source.connect(this.analyzer);
      if (sourceType === 'file') {
        this.analyzer.connect(this.context.destination);
      }
    }

    this.dataArray = new Uint8Array(this.analyzer.frequencyBinCount);
    this.timeArray = new Uint8Array(this.analyzer.frequencyBinCount);
  }

  getAnalysis() {
    if (!this.analyzer || !this.dataArray || !this.timeArray) return null;

    this.analyzer.getByteFrequencyData(this.dataArray);
    this.analyzer.getByteTimeDomainData(this.timeArray);

    const length = this.dataArray.length;
    
    // Band calculations (simplistic split)
    let bass = 0; // 0 - 100Hz approx
    let mid = 0;  // 100 - 2000Hz approx
    let treble = 0; // 2000Hz+ approx

    for (let i = 0; i < length; i++) {
      if (i < length * 0.1) bass += this.dataArray[i];
      else if (i < length * 0.5) mid += this.dataArray[i];
      else treble += this.dataArray[i];
    }

    bass = (bass / (length * 0.1)) / 255;
    mid = (mid / (length * 0.4)) / 255;
    treble = (treble / (length * 0.5)) / 255;

    const energy = (bass * 0.6 + mid * 0.3 + treble * 0.1);

    // RMS (Root Mean Square) for perceived loudness
    let sum = 0;
    for (let i = 0; i < this.timeArray.length; i++) {
      const val = (this.timeArray[i] - 128) / 128;
      sum += val * val;
    }
    const rms = Math.sqrt(sum / this.timeArray.length);

    // Beat Detection
    this.energyHistory.push(energy);
    if (this.energyHistory.length > this.historyMax) this.energyHistory.shift();
    
    const averageEnergy = this.energyHistory.reduce((a, b) => a + b, 0) / this.energyHistory.length;
    const isBeat = energy > averageEnergy * 1.3 && (Date.now() - this.lastBeatTime > 250);
    if (isBeat) this.lastBeatTime = Date.now();

    return {
      frequencies: new Uint8Array(this.dataArray),
      timeData: new Uint8Array(this.timeArray),
      rms,
      bass,
      mid,
      treble,
      energy,
      isBeat
    };
  }

  stop() {
    if (this.context) this.context.close();
    this.context = null;
    this.analyzer = null;
  }
}

export const audioAnalyzer = new AudioAnalyzerService();
