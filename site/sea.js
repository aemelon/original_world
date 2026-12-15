(() => {
  'use strict';

  let active = null;
  const rand = (min, max) => min + Math.random() * (max - min);

  function shoreline(ctx, output) {
    // One shared noise buffer. Different offsets and speeds decorrelate the layers.
    const noise = ctx.createBuffer(1, ctx.sampleRate * 13, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    function layer(pan, rate, low, high, floor = 0) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      source.playbackRate.value = rate;

      const bassCut = ctx.createBiquadFilter();
      bassCut.type = 'highpass';
      bassCut.frequency.value = low;
      const trebleCut = ctx.createBiquadFilter();
      trebleCut.type = 'lowpass';
      trebleCut.frequency.value = high;
      bassCut.Q.value = trebleCut.Q.value = -4;

      const volume = ctx.createGain();
      volume.gain.value = floor;
      const position = ctx.createStereoPanner();
      position.pan.value = pan;
      source.connect(bassCut).connect(trebleCut).connect(volume).connect(position).connect(output);
      source.start(0, rand(0, noise.duration));

      return (start, length, strength, brightness) => {
        // Slow lift, a broken crest and a much longer retreat over the sand.
        const shape = [0, .09, .32, .72, 1, .87, .91, .72, .53, .43, .31, .18, .1, .03, 0];
        const level = shape.map(x => floor + x * strength * rand(.96, 1.04));
        const cutoff = shape.map(x => high + x * brightness);
        volume.gain.setValueCurveAtTime(level, start, length);
        trebleCut.frequency.setValueCurveAtTime(cutoff, start, length);
      };
    }

    const distant = layer(.05, .83, 55, 320, .52);
    const wind = layer(-.35, .68, 220, 570);
    const cycles = [
      { next: 0, play(t) {
        const duration = rand(12, 19);
        distant(t, duration, rand(.24, .48), 260);
        return duration + .2;
      }},
      { next: 6, play(t) {
        wind(t, rand(7, 11), rand(.08, .17), rand(390, 760));
        return rand(19, 37);
      }}
    ];
    // The two banks break at different intervals. The foam follows the deeper rush.
    for (const side of [-1, 1]) {
      const rush = layer(side * .52, 1 + side * .08, 75, 430, .12);
      const foam = layer(side * .76, 1 - side * .04, 720, 1400);
      cycles.push({ next: side < 0 ? 0 : 3.7, play(t) {
        const duration = rand(7.2, 10.4);
        const size = rand(.65, 1);
        rush(t, duration, .67 * size, 640 * size);
        foam(t + duration * .13, duration * .78, .21 * size, rand(2100, 3300));
        return duration + rand(.3, 2);
      }});
    }
    function schedule() {
      const now = ctx.currentTime;
      for (const cycle of cycles) {
        cycle.next = Math.max(cycle.next, now + .05);
        while (cycle.next < now + 15) cycle.next += cycle.play(cycle.next);
      }
    }
    schedule();
    return setInterval(schedule, 4000);
  }

  window.stopSea = () => {
    if (!active) return;
    const { ctx, output, timer } = active;
    active = null;
    clearInterval(timer);
    output.gain.setTargetAtTime(0, ctx.currentTime, .085);
    setTimeout(() => ctx.close().catch(() => {}), 850);
  };

  window.toggleSea = async () => {
    if (active) {
      window.stopSea();
      return false;
    }
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    let ctx;
    try {
      ctx = new Audio();
      const output = ctx.createGain();
      output.gain.value = 0;
      output.connect(ctx.destination);
      const session = active = { ctx, output };
      await ctx.resume();
      if (active !== session) return false;
      session.timer = shoreline(ctx, output);
      output.gain.setTargetAtTime(.25, ctx.currentTime, .4);
      return true;
    } catch {
      if (active?.ctx === ctx) active = null;
      if (ctx) ctx.close().catch(() => {});
      return false;
    }
  };
})();
