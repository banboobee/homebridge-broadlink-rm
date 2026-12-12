import { expect, describe, it, vi, afterEach } from 'vitest';
import Switch from '../accessories/switch.js';
import { setup, MQTTpublish, MQTTtest } from './helpers/setup.js';
import delayForDuration from '../helpers/delayForDuration.js';

import ping from '../helpers/ping.js';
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
  off: 'OFF'
}

// TODO: Check cancellation of timeouts

describe('switchAccessory', async function() {

  const MQTTready = await MQTTtest();

  let switchAccessory;

  afterEach(function() {
    switchAccessory?.mqttClient?.end();
  })

  it('check config', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'DEBUG',        // ERROR
      pingGrace: 0.1,
      persistState: 'false',    // ERROR
      enableAutoOn: true,
      enableAutoOff: true,
      onDuration: '1.0',
      offDuration: '1.0',
      disableAutomaticOn: true,
      disableAutomaticOff: true,
      noHistory: 'false',       // ERROR
      host: device.host.address,
      mqttTopic: [
        {
          identifier: "on",
          topic: "homebridge-broadlink-rm/UT/on"
        },
        {
          identifier: "off",    // ERROR
          topic: "homebridge-broadlink-rm/UT/on"
        },
        {                       // ERROR
          topic: "homebridge-broadlink-rm/UT/on"
        },
        {
          identifier: "on",
          topic: "homebridge-broadlink-rm/UT/on",
          characteristic: 'on',

        },
      ]
    }

    switchAccessory = new Switch(log, config, platform);
    await delayForDuration(0.1);
  });

  // Switch Turn On
  it('turns on', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address
    }

    switchAccessory = new Switch(log, config, platform);
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);

    await delayForDuration(0.1);

    expect(switchAccessory.state.switchState).to.equal(true);

    // Check hex code was sent
    expect(device.sendData.mock.calls.length).toBe(1);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
  });

  // Switch Turn On then Off
  it('turns off', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address
    }

    switchAccessory = new Switch(log, config, platform);

    // Turn On Switch
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    await delayForDuration(0.1);

    expect(switchAccessory.state.switchState).to.equal(true);

    // Turn Off Switch
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, false);
    await delayForDuration(0.1);

    expect(switchAccessory.state.switchState).to.equal(false);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(2);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
    expect(device.sendData.mock.calls[1][2]).toBe('OFF');
  });

  // Auto Off
  it('"enableAutoOff": true, "onDuration": 1', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      enableAutoOff: true,
      onDuration: 1
    }

    switchAccessory = new Switch(log, config, platform);

    // Turn On Switch
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    expect(switchAccessory.state.switchState).to.equal(true);

    await delayForDuration(0.4);
    // Expecting on after 0.4s total
    expect(switchAccessory.state.switchState).to.equal(true);

    await delayForDuration(0.7);
    // Expecting off after 1.1s total
    expect(switchAccessory.state.switchState).to.equal(false);
  }, 4000);

  // Auto On
  it('"enableAutoOn": true, "offDuration": 1', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      enableAutoOn: true,
      offDuration: 1
    }

    switchAccessory = new Switch(log, config, platform);

    // Turn On Switch
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    expect(switchAccessory.state.switchState).to.equal(true);

    // Turn Off Switch
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, false);
    expect(switchAccessory.state.switchState).to.equal(false);

    await delayForDuration(0.4);
    // Expecting off after 0.4s total
    expect(switchAccessory.state.switchState).to.equal(false);

    await delayForDuration(0.7);
    // Expecting on after 1.1s total
    expect(switchAccessory.state.switchState).to.equal(true);
  }, 4000);

  // Persist State
  it('"persistState": true', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      data,
      host: device.host.address,
      name: 'Unit Test Switch',
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: true
    }

    let switchAccessory

    // Turn On Switch
    switchAccessory = new Switch(log, config, platform);
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    expect(switchAccessory.state.switchState).to.equal(true);

    // Should still be on when loading within a new instance
    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(true);

    // Turn Off Switch
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, false);
    expect(switchAccessory.state.switchState).to.equal(false);

    // Should still be off when loading within a new instance
    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(false);
  });

  it('"persistState": false', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      name: 'Unit Test Switch'
    }

    let switchAccessory

    // Turn On Switch
    switchAccessory = new Switch(log, config, platform);
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    expect(switchAccessory.state.switchState).to.equal(true);

    // Should be off again with a new instance
    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(undefined);
  });

  // IP Address used to for state
  it('"pingIPAddress": "192.168.1.1", host up', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      pingIPAddress: '192.168.1.1',
      isUnitTest: true
    }

    switchAccessory = new Switch(log, config, platform);

    await delayForDuration(0.3);
    expect(switchAccessory.state.switchState).to.equal(true);
  });

  it('"pingIPAddress": "192.168.1.1", host down', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      pingIPAddress: '192.168.1.1',
      isUnitTest: true
    }

    vi.mocked(ping).mockImplementationOnce((ipAddress, interval, callback) => {
      setTimeout(() => callback(false), 200);
    });
    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(undefined);

    await delayForDuration(0.3);
    expect(switchAccessory.state.switchState).to.equal(false);
  });

  it('"pingIPAddressStateOnly": true, "pingIPAddress": "192.168.1.1", host up', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      pingIPAddress: '192.168.1.1',
      pingIPAddressStateOnly: true,
      isUnitTest: true
    }

    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(undefined);

    await delayForDuration(0.3);
    expect(switchAccessory.serviceManager.setCharacteristic.mock.calls.length).toBe(0);
    expect(switchAccessory.state.switchState).to.equal(true);
  });

  it('"pingIPAddressStateOnly": false, "pingIPAddress": "192.168.1.1", host up', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      pingIPAddress: '192.168.1.1',
      pingIPAddressStateOnly: false,
      isUnitTest: true
    }

    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(undefined);

    await delayForDuration(0.3);
    expect(switchAccessory.state.switchState).to.equal(true);
    expect(switchAccessory.serviceManager.setCharacteristic.mock.calls.length).toBe(1);
  });

  // Ensure the hex is resent after reload
  it('"resendHexAfterReload": true, "persistState": true', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      name: 'Switch',
      type: 'switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: true,
      host: device.host.address,
      resendHexAfterReload: true,
      resendHexAfterReloadDelay: 0.1,
      isUnitTest: true
    }

    let switchAccessory

    // Turn On Switch
    switchAccessory = new Switch(log, config, platform);
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    await delayForDuration(0.1);
    expect(switchAccessory.state.switchState).to.equal(true);

    device.sendData.mockClear();

    // Should be on still with a new instance
    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(true);

    // We should find that setCharacteristic has been called after a duration of resendHexAfterReloadDelay
    await delayForDuration(0.3);
    expect(switchAccessory.serviceManager.setCharacteristic.mock.calls.length).toBe(1);

    // Check ON hex code was sent
    expect(device.sendData.mock.calls.length).toBe(1);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
  });

  // Ensure the hex is not resent after reload
  it('"resendHexAfterReload": false, "persistState": true', async function() {
    const { platform, device, log } = setup();
    const { Characteristic } = platform.api.hap;

    const config = {
      name: 'Switch',
      type: 'switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: true,
      host: device.host.address,
      resendHexAfterReload: false,
      resendHexAfterReloadDelay: 0.1,
      isUnitTest: true
    }

    let switchAccessory

    // Turn On Switch
    switchAccessory = new Switch(log, config, platform);
    switchAccessory.serviceManager.setCharacteristic(Characteristic.On, true);
    await delayForDuration(0.1);
    expect(switchAccessory.state.switchState).to.equal(true);

    // Should be on still with a new instance
    switchAccessory = new Switch(log, config, platform);
    expect(switchAccessory.state.switchState).to.equal(true);

    device.sendData.mockClear();

    // We should find that setCharacteristic has not been called after a duration of resendHexAfterReloadDelay
    await delayForDuration(0.3);
    expect(switchAccessory.serviceManager.setCharacteristic.mock.calls.length).toBe(0);

    // Check ON hex code was not sent
    expect(device.sendData.mock.calls.length).toBe(0);
  });

  (MQTTready ? it : it.skip)('"mqttStateOnly": true', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      mqttStateOnly: true,
      mqttURL: "mqtt://localhost",
      mqttTopic: [
        {
          "identifier": "on",
          "topic": "homebridge-broadlink-rm/UT/on"
        },
      ]
    }

    switchAccessory = new Switch(log, config, platform);
    await delayForDuration(0.1);

    await MQTTpublish(log, 'on', 'true');
    await delayForDuration(0.1);
    expect(switchAccessory.state.switchState).to.equal(true);

    switchAccessory.mqttClient.end();
  });

  (MQTTready ? it : it.skip)('"mqttStateOnly": false', async function() {
    const { platform, device, log } = setup();

    const config = {
      name: 'Switch',
      data,
      logLevel: 'trace',
      pingGrace: 0.1,
      persistState: false,
      host: device.host.address,
      mqttStateOnly: false,
      mqttURL: "mqtt://localhost",
      mqttTopic: [
        {
          "identifier": "on",
          "topic": "homebridge-broadlink-rm/UT/on"
        },
      ]
    }

    switchAccessory = new Switch(log, config, platform);
    await delayForDuration(0.1);

    MQTTpublish(log, 'on', true);
    await delayForDuration(0.1);
    expect(switchAccessory.state.switchState).to.equal(true);
    await delayForDuration(0.1);
    MQTTpublish(log, 'on', false);
    await delayForDuration(0.1);
    expect(switchAccessory.state.switchState).to.equal(false);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(2);
    expect(device.sendData.mock.calls[0][2]).toBe('ON');
    expect(device.sendData.mock.calls[1][2]).toBe('OFF');

    switchAccessory.mqttClient.end();
  });
})
