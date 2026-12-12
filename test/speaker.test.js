import { expect, describe, it, vi } from 'vitest';
import Speaker from '../accessories/speaker.js';
import { setup } from './helpers/setup.js';
import delayForDuration from '../helpers/delayForDuration.js';

const FakeServiceManager = await vi.hoisted(async () => {
  return await import('./helpers/fakeServiceManager.js');
});
vi.mock('../helpers/serviceManager.js', () => {
  return FakeServiceManager;
});

const data = {
  on: 'ON',
  off: 'OFF',
  mute: 'MUTE',
  play: 'PLAY',
  pause: 'PAUSE',
  stop: 'STOP',
  volume: {
    up: 'VOLUMEUP',
    down: 'VOLUMEDOWN',
  },
};

const defaultConfig = {
  name: 'Speaker',
  type: 'speaker',
  data,
  logLevel: 'trace',
  persistState: false
};

describe('SpeakerAccessory', async function() {

  let SpeakerAccessory;

  it('check config', async function() {
    const { platform, device, log } = setup();

    const config = JSON.parse(JSON.stringify(defaultConfig));
    config.host = device.host.address
    config.data.volume.mute = 'MUTE';
    config.data.remote = {playpause: 'PLAYPAUSE'};

    SpeakerAccessory = new Speaker(log, config, platform);
    await delayForDuration(0.1);
  });

  it('tun on', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address

    const config = JSON.parse(JSON.stringify(defaultConfig));

    SpeakerAccessory = new Speaker(log, config, platform);
    expect(SpeakerAccessory.constructor.isUnitTest).to.equal(true);

    // Turn on
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Active, true);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.Active).to.equal(true);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(1);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
  });

  it('tun off', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address

    const config = JSON.parse(JSON.stringify(defaultConfig));

    // Turn off
    SpeakerAccessory = new Speaker(log, config, platform);
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Active, false);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.Active).to.equal(false);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(1);
    expect(device.sendData.mock.calls[0][2]).toBe('OFF');
  });

  it('mute', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address

    const config = JSON.parse(JSON.stringify(defaultConfig));
    SpeakerAccessory = new Speaker(log, config, platform);

    // Mute on/off
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Mute, true);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.Mute).to.equal(true);
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Mute, false);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.Mute).to.equal(false);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(2);
    expect(device.sendData.mock.calls[0][2]).toBe('MUTE');
    expect(device.sendData.mock.calls[1][2]).toBe('MUTE');
  });

  it('play', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address

    const config = JSON.parse(JSON.stringify(defaultConfig));
    SpeakerAccessory = new Speaker(log, config, platform);

    // play/pause/stop
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.TargetMediaState, Characteristic.TargetMediaState.PLAY);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.targetMediaState).to.equal(Characteristic.TargetMediaState.PLAY);
    expect(SpeakerAccessory.state.currentMediaState).to.equal(Characteristic.TargetMediaState.PLAY);

    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.TargetMediaState, Characteristic.TargetMediaState.STOP);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.targetMediaState).to.equal(Characteristic.TargetMediaState.STOP);
    expect(SpeakerAccessory.state.currentMediaState).to.equal(Characteristic.TargetMediaState.STOP);

    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.TargetMediaState, Characteristic.TargetMediaState.PAUSE);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.targetMediaState).to.equal(Characteristic.TargetMediaState.PAUSE);
    expect(SpeakerAccessory.state.currentMediaState).to.equal(Characteristic.TargetMediaState.PAUSE);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(3);
    expect(device.sendData.mock.calls[0][2]).toBe('PLAY');
    expect(device.sendData.mock.calls[1][2]).toBe('STOP');
    expect(device.sendData.mock.calls[2][2]).toBe('PAUSE');
  });

  it('Volume', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address
    const config = JSON.parse(JSON.stringify(defaultConfig));
    SpeakerAccessory = new Speaker(log, config, platform);

    // Volume control
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(55);
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(50);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(2);
    expect(device.sendData.mock.calls[0][2]).toBe('VOLUMEUP');
    expect(device.sendData.mock.calls[1][2]).toBe('VOLUMEDOWN');

    SpeakerAccessory.state.volume = 99;
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Volume, 120);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(99);

    SpeakerAccessory.state.volume = 90;
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Volume, 99);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(99);

    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(100);

    await expect(
      SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT)
    ).rejects.toThrow('HAP Status Error');
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(100);

    SpeakerAccessory.state.volume = 93;
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(95);

    SpeakerAccessory.state.volume = 1;
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Volume, -10);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(1);

    SpeakerAccessory.state.volume = 6;
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Volume, 1);
    await delayForDuration(.1);
    expect(SpeakerAccessory.state.volume).to.equal(1);

    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(0);

    await expect(
      SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT)
    ).rejects.toThrow('HAP Status Error');
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(0);

    SpeakerAccessory.state.volume = 6;
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.volume).to.equal(0);
  });

  it('"persistState": true', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address
    let config = JSON.parse(JSON.stringify(defaultConfig));
    config.persistState = true;

    let SpeakerAccessory;
    SpeakerAccessory = new Speaker(log, config, platform);

    // Turn on and mute
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Active, true);
    await delayForDuration(0.1);
    SpeakerAccessory.serviceManager.setCharacteristic(Characteristic.Mute, true);
    await delayForDuration(0.1);
    expect(SpeakerAccessory.state.Active).to.equal(true);
    expect(SpeakerAccessory.state.Mute).to.equal(true);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(2);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
    expect(device.sendData.mock.calls[1][2]).toBe('MUTE');

    device.sendData.mockClear();

    // Should be on still with a new instance
    config = JSON.parse(JSON.stringify(defaultConfig));
    config.persistState = true;
    SpeakerAccessory = new Speaker(log, config, platform);
    expect(SpeakerAccessory.state.Active).to.equal(true);
    expect(SpeakerAccessory.state.Mute).to.equal(true);
  });
})
