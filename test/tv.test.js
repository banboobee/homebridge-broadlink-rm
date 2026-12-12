import { expect, describe, it, vi, afterEach } from 'vitest';
import TV from '../accessories/tv.js';
import { setup, MQTTpublish, MQTTtest } from './helpers/setup.js';
import delayForDuration from '../helpers/delayForDuration.js';

vi.mock('../helpers/ping.js', () => {
  return {
    default: vi.fn(((ipAddress, interval, callback) => {
      setTimeout(() => callback(true), 200);
    })),
  };
});

const FakeServiceManager = await vi.hoisted(async () => {
  return await import('./helpers/fakeServiceManager.js');
});
vi.mock('../helpers/serviceManager.js', () => {
  return FakeServiceManager;
});

const data = {
  on: 'ON',
  off: 'OFF',
  volume: {
    up: 'VOLUMEUP',
    down: 'VOLUMEDOWN',
    mute: 'MUTE'
  },
  remote: {
    select: 'SELECT',
    arrowUp: 'ARROWUP',
    arrowDown: 'ARROWDOWN',
    arrowLeft: 'ARROWLEFT',
    arrowRight: 'ARROWRIGHT',
    back: 'BACK',
    exit: 'EXIT',
    playPause: 'PLAYPAUSE',
    info: 'INFO'
  },
  inputs: [
    {
      name: 'Channel A',
      type: 'other',
      data: 'Channel-A'
    },
    {
      name: 'Channel B',
      type: 'other',
      data: 'Channel-B'
    },
    {
      name: 'Channel C',
      type: 'other',
      data: 'Channel-C'
    }
  ]
};

const defaultConfig = {
  name: 'TV',
  type: 'tv',
  data,
  logLevel: 'trace',
  pingGrace: 0.1,
  persistState: false
};

describe('TVAccessory', async function() {

  const MQTTready = await MQTTtest();

  let TVAccessory;

  afterEach(function() {
    TVAccessory?.mqttClient?.end();
  })

  it('check config', async function() {
    const { platform, device, log } = setup();

    const config = JSON.parse(JSON.stringify(defaultConfig));
    config.host = device.host.address
    config.enableAutoOn = true,
    config.mqttStateOnly = 'true';              // ERROR
    config.data.inputs.push(
      {
        name: 'Channel X',
        type: 'unknown',                        // ERROR
        unknown: 10,
        data: 'Channel-X'
      },
    );
    config.mqttTopic = [
      {
        identifier: "power",
        topic: "homebridge-broadlink-rm/UT/Power"
      },
      {
        identifier: "off",                      // ERROR
        topic: "homebridge-broadlink-rm/UT/Power"
      },
      {                                         // ERROR
        topic: "homebridge-broadlink-rm/UT/Power"
      },
      {
        identifier: "Power",
        topic: "homebridge-broadlink-rm/UT/Power",
        characteristic: 'on',                   // DEBUG
      },
    ]

    TVAccessory = new TV(log, config, platform);
    await delayForDuration(0.1);
  });

  it('tun on', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address

    const config = JSON.parse(JSON.stringify(defaultConfig));

    TVAccessory = new TV(log, config, platform);
    expect(TVAccessory.constructor.isUnitTest).to.equal(true);

    // Turn on
    TVAccessory.serviceManager.setCharacteristic(Characteristic.Active, true);
    await delayForDuration(0.1);
    expect(TVAccessory.state.switchState).to.equal(true);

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
    TVAccessory = new TV(log, config, platform);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.Active, false);
    await delayForDuration(0.1);
    expect(TVAccessory.state.switchState).to.equal(false);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(1);
    expect(device.sendData.mock.calls[0][2]).toBe('OFF');
  });

  it('Select source', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address

    const config = JSON.parse(JSON.stringify(defaultConfig));

    // Select channel
    TVAccessory = new TV(log, config, platform);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.ActiveIdentifier, 1);
    await delayForDuration(0.1);
    expect(TVAccessory.state.currentInput).to.equal(1);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(1);
    expect(device.sendData.mock.calls[0][2]).toBe('Channel-A');

  });

  it('Remote', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address
    const config = JSON.parse(JSON.stringify(defaultConfig));
    TVAccessory = new TV(log, config, platform);

    // Remote keys
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.PLAY_PAUSE);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.EXIT);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.ARROW_UP);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.ARROW_DOWN);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.ARROW_LEFT);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.ARROW_RIGHT);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.SELECT);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.BACK);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.REWIND);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.FAST_FORWARD);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.NEXT_TRACK);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.PREVIOUS_TRACK);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.RemoteKey, Characteristic.RemoteKey.INFORMATION);
    await delayForDuration(0.1);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(9);
    expect(device.sendData.mock.calls[0][2]).toBe('PLAYPAUSE');
    expect(device.sendData.mock.calls[1][2]).toBe('EXIT');
    expect(device.sendData.mock.calls[2][2]).toBe('ARROWUP');
    expect(device.sendData.mock.calls[3][2]).toBe('ARROWDOWN');
    expect(device.sendData.mock.calls[4][2]).toBe('ARROWLEFT');
    expect(device.sendData.mock.calls[5][2]).toBe('ARROWRIGHT');
    expect(device.sendData.mock.calls[6][2]).toBe('SELECT');
    expect(device.sendData.mock.calls[7][2]).toBe('BACK');
    expect(device.sendData.mock.calls[8][2]).toBe('INFO');
  });

  it('Volume', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address
    const config = JSON.parse(JSON.stringify(defaultConfig));
    TVAccessory = new TV(log, config, platform);

    // Volume control
    TVAccessory.speakerService.setCharacteristic(Characteristic.Mute, true);
    await delayForDuration(0.1);
    expect(TVAccessory.state.mute).to.equal(true);
    TVAccessory.speakerService.setCharacteristic(Characteristic.Mute, false);
    await delayForDuration(0.1);
    expect(TVAccessory.state.mute).to.equal(false);

    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(55);
    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(50);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(4);
    expect(device.sendData.mock.calls[0][2]).toBe('MUTE');
    expect(device.sendData.mock.calls[1][2]).toBe('MUTE');
    expect(device.sendData.mock.calls[2][2]).toBe('VOLUMEUP');
    expect(device.sendData.mock.calls[3][2]).toBe('VOLUMEDOWN');

    TVAccessory.state.volume = 99;
    TVAccessory.speakerService.setCharacteristic(Characteristic.Volume, 120);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(100);

    TVAccessory.state.volume = 90;
    TVAccessory.speakerService.setCharacteristic(Characteristic.Volume, 99);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(99);

    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(100);

    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(100);

    TVAccessory.state.volume = 93;
    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.INCREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(95);

    TVAccessory.state.volume = 1;
    TVAccessory.speakerService.setCharacteristic(Characteristic.Volume, -10);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(0);

    TVAccessory.state.volume = 6;
    TVAccessory.speakerService.setCharacteristic(Characteristic.Volume, 1);
    await delayForDuration(.1);
    expect(TVAccessory.state.volume).to.equal(1);

    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(0);

    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(0);

    TVAccessory.state.volume = 6;
    TVAccessory.speakerService.setCharacteristic(Characteristic.VolumeSelector, Characteristic.VolumeSelector.DECREMENT);
    await delayForDuration(0.1);
    expect(TVAccessory.state.volume).to.equal(0);
  });

  it('"persistState": true', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address
    let config = JSON.parse(JSON.stringify(defaultConfig));
    config.persistState = true;

    let TVAccessory;
    TVAccessory = new TV(log, config, platform);

    // Turn on and mute
    TVAccessory.serviceManager.setCharacteristic(Characteristic.Active, true);
    await delayForDuration(0.1);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.ActiveIdentifier, 2);
    await delayForDuration(0.1);
    TVAccessory.speakerService.setCharacteristic(Characteristic.Mute, true);
    await delayForDuration(0.1);
    expect(TVAccessory.state.switchState).to.equal(true);
    expect(TVAccessory.state.currentInput).to.equal(2);
    expect(TVAccessory.state.mute).to.equal(true);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(3);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
    expect(device.sendData.mock.calls[1][2]).toBe('Channel-B');
    expect(device.sendData.mock.calls[2][2]).toBe('MUTE');

    device.sendData.mockClear();

    // Should be on still with a new instance
    config = JSON.parse(JSON.stringify(defaultConfig));
    config.persistState = true;
    TVAccessory = new TV(log, config, platform);
    expect(TVAccessory.state.switchState).to.equal(true);
    expect(TVAccessory.state.mute).to.equal(true);
    expect(TVAccessory.state.currentInput).to.equal(2);
  });

  it('automation', async function() {
    const { log, device, platform } = setup();
    const { Characteristic } = platform.api.hap;
    defaultConfig.host = device.host.address
    const config = JSON.parse(JSON.stringify(defaultConfig));
    config.persistState = true;

    TVAccessory = new TV(log, config, platform);

    // Simultaneously Turn on and select channel
    TVAccessory.serviceManager.setCharacteristic(Characteristic.Active, true);
    TVAccessory.serviceManager.setCharacteristic(Characteristic.ActiveIdentifier, 2);
    expect(TVAccessory.state.switchState).to.equal(true);
    expect(TVAccessory.state.currentInput).to.equal(2);

    await delayForDuration(0.1);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(2);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
    expect(device.sendData.mock.calls[1][2]).toBe('Channel-B');
  });

  (MQTTready ? it : it.skip)('"mqttStateOnly": true', async function() {
    const { platform, device, log } = setup();
    const config = JSON.parse(JSON.stringify(defaultConfig));
    config.host = device.host.address
    config.mqttStateOnly = true;
    config.mqttURL =  "mqtt://localhost";
    config.mqttTopic = [
      {
        "identifier": "Power",
        "topic": "homebridge-broadlink-rm/UT/Power"
      },
      {
        "identifier": "Source",
        "topic": "homebridge-broadlink-rm/UT/Source"
      }
    ];
    TVAccessory = new TV(log, config, platform);
    await delayForDuration(0.1);

    await MQTTpublish(log, 'Power', 'on');
    await delayForDuration(0.1);
    await MQTTpublish(log, 'Source', '"Channel A"');
    await delayForDuration(0.1);
    expect(TVAccessory.state.switchState).to.equal(true);
    expect(TVAccessory.state.currentInput).to.equal(1);

    TVAccessory.mqttClient.end();
  });

  (MQTTready ? it : it.skip)('"mqttStateOnly": false', async function() {
    const { platform, device, log } = setup();
    const config = JSON.parse(JSON.stringify(defaultConfig));
    config.host = device.host.address
    config.mqttStateOnly = false;
    config.mqttURL =  "mqtt://localhost";
    config.mqttTopic = [
      {
        "identifier": "Power",
        "topic": "homebridge-broadlink-rm/UT/Power"
      },
      {
        "identifier": "Source",
        "topic": "homebridge-broadlink-rm/UT/Source"
      }
    ];
    TVAccessory = new TV(log, config, platform);
    await delayForDuration(0.1);

    MQTTpublish(log, 'Power', 'on');
    await delayForDuration(0.1);
    MQTTpublish(log, 'Source', 'Channel\\ A');
    await delayForDuration(0.1);
    expect(TVAccessory.state.switchState).to.equal(true);
    expect(TVAccessory.state.currentInput).to.equal(1);
    MQTTpublish(log, 'Source', 'Channel\\ C');
    await delayForDuration(0.1);
    MQTTpublish(log, 'Power', 'off');
    await delayForDuration(0.1);
    expect(TVAccessory.state.switchState).to.equal(false);
    expect(TVAccessory.state.currentInput).to.equal(3);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(4);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
    expect(device.sendData.mock.calls[1][2]).toBe('Channel-A');
    expect(device.sendData.mock.calls[2][2]).toBe('Channel-C');
    expect(device.sendData.mock.calls[3][2]).toBe('OFF');

    TVAccessory.mqttClient.end();
  });
})
