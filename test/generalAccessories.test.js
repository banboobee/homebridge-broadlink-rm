import { expect, describe, it, vi } from 'vitest';
import AirConditioner from '../accessories/aircon.js';
import { setup, getAccessories } from './helpers/setup.js';
import delayForDuration from '../helpers/delayForDuration.js';

const FakeServiceManager = await vi.hoisted(async () => {
  return await import('./helpers/fakeServiceManager.js');
});
vi.mock('../helpers/serviceManager.js', () => {
  return FakeServiceManager;
});

// const log = () => {
//   return null
// }

// disableLogs
describe('disableLogs', () => {

  it('UnitTest', async () => {
    const config = {
      isUnitTest: true,
      hideScanFrequencyButton: true,
      disableLogs: true,
      hideLearnButton: true,
      accessories: [
        {
          name: 'Test',
          type: 'switch',
          persistState: false,
          disableLogs: true
        }
      ]
    };

    const {platform, accessories} = await getAccessories(config);
    expect(platform.constructor.isUnitTest).to.equal(true);
    expect(accessories[0].constructor.isUnitTest).to.equal(true);

  });

  it('check config', async () => {
    let platform, accessories, config;
    config = {
      unknown: true,                    // error
      isUnitTest: true,
      hideScanFrequencyButton: 'true',  // error
      disableLogs: true,
      logLevel: 'debug',
      hideLearnButton: true,
      accessories: [
        {
          name: 'Test1',
          type: 'switch',
          persistState: 'false',        // ignored
          disableLogs: 'true',          // ignored
          isUnitTest: true,             // error
        },
        {
          name: 'Test2',                // error
          type: 'switch2',
        },
        {
          name: 'Test3',                // error
          type: 'switch3',
        },
        {                               // error
          name: 'Test4',
        },
        {
          name: 'Test5',                // error
          type: 'switch-multi',
        },
        {
          name: 'Test6',                // error
          type: 'switch-multi-repeat',
        },
        {
          name: 'Test7',                // error
          type: 'switch-repeat',
        },
        'switch-repeat',
      ]
    };

    ({platform, accessories} = await getAccessories(config));
    expect(platform.constructor.isUnitTest).to.equal(true);
    expect(accessories[0].constructor.isUnitTest).to.equal(true);

    config = {
      isUnitTest: true,
      disableLogs: true,
      logLevel: 'DEBUG',                // error
      hosts: {                          // error
        address: '192.168.0.1',
        mac: 'xx:xx:xx:xx',
      },
      accessories: [
        {
          type: 'switch',
          logLevel: 'DEBUG',            // error
        },
      ]
    };
    ({platform, accessories} = await getAccessories(config));

    config = {
      isUnitTest: true,
      disableLogs: true,
      logLevel: 'DEBUG',                // error
      hosts: [
        '192.168.0.1',                  // error
        'xx:xx:xx:xx',                  // error
      ],
      accessories: [
        {
          type: 'switch',
        },
      ]
    };
    ({platform, accessories} = await getAccessories(config));

    config = {
      isUnitTest: true,
      disableLogs: true,
      logLevel: 'debug',
      hosts: [
        {
          address: '192.168.0.1',
          mac: 'xx:xx:xx:xx',
          isRM4: true,
          isRFSupported: true,
          unknown: true,                // debug
        },
        {
          unknown: true,                // debug
          // address: '192.168.0.1',    // error
          // mac: 'xx:xx:xx:xx',        // error
          isRM4: true,
          isRFSupported: true
        }
      ],
      accessories: [
        {
          type: 'switch',
        },
      ]
    };
    ({platform, accessories} = await getAccessories(config));

  });

  // it('disableLogs true returns empty function', async () => {
  //   const config = {
  //     isUnitTest: true,
  //     hideScanFrequencyButton: true,
  //     disableLogs: true,
  //     hideLearnButton: true,
  //     accessories: [
  //       {
  //         name: 'Test',
  //         type: 'switch',
  //      persistState: false,
  //         disableLogs: true
  //       }
  //     ]
  //   };

  //   const {accessories} = await getAccessories(config);
  //   const logFunctionAsString = accessories[0].log.toString();
  //   const isEmptyFunction = logFunctionAsString === '() => {}';

  //   expect(isEmptyFunction).to.equal(true);
  // });

  // it('disableLogs false returns useful function', async () => {
  //   const config = {
  //     isUnitTest: true,
  //     hideScanFrequencyButton: true,
  //     hideLearnButton: true,
  //     accessories: [
  //       {
  //         name: 'Test',
  //         type: 'switch',
  //      persistState: false,
  //       }
  //     ]
  //   };

  //   const {accessories} = await getAccessories(config);
  //   const logFunctionAsString = accessories[0].log.toString();
  //   const isEmptyFunction = logFunctionAsString === '() => {}';

  //   expect(isEmptyFunction).to.equal(false);
  // });

  it('Advanced HEX', async () => {
    const config = {
      isUnitTest: true,
      hideScanFrequencyButton: true,
      disableLogs: true,
      hideLearnButton: true,
      accessories: [
        {
          name: 'Test1',
          type: 'switch',
          persistState: false,
          logLevel: 'trace',
          pingGrace: 0.1,
          data: {
            on: [
              {
                data: 'ON11',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              },
              {
                data: 'ON12',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              }
            ],
            off: [
              {
                data: 'OFF11',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              },
              {
                data: 'OFF12',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              }
            ]
          },
        },
        {
          name: 'Test2',
          type: 'switch',
          persistState: false,
          disableLogs: false,
          logLevel: 'trace',
          pingGrace: 0.1,
          data: {
            on: [
              {
                data: 'ON21',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              },
              {
                data: 'ON22',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              }
            ],
            off: [
              {
                data: 'OFF21',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              },
              {
                data: 'OFF22',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              }
            ]
          },
        }
      ]
    };

    const {device, accessories, platform} = await getAccessories(config);
    const { Characteristic } = platform.api.hap;
    accessories[0].serviceManager.setCharacteristic(Characteristic.On, true);
    accessories[1].serviceManager.setCharacteristic(Characteristic.On, true);

    accessories[0].serviceManager.setCharacteristic(Characteristic.On, false);
    accessories[1].serviceManager.setCharacteristic(Characteristic.On, false);

    await delayForDuration(2.4);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(16);
    expect(device.sendData.mock.calls[0][2]).toBe('ON11');
    expect(device.sendData.mock.calls[1][2]).toBe('ON11');
    expect(device.sendData.mock.calls[2][2]).toBe('ON12');
    expect(device.sendData.mock.calls[3][2]).toBe('ON12');
    expect(device.sendData.mock.calls[4][2]).toBe('ON21');
    expect(device.sendData.mock.calls[5][2]).toBe('ON21');
    expect(device.sendData.mock.calls[6][2]).toBe('ON22');
    expect(device.sendData.mock.calls[7][2]).toBe('ON22');
    expect(device.sendData.mock.calls[8][2]).toBe('OFF11');
    expect(device.sendData.mock.calls[9][2]).toBe('OFF11');
    expect(device.sendData.mock.calls[10][2]).toBe('OFF12');
    expect(device.sendData.mock.calls[11][2]).toBe('OFF12');
    expect(device.sendData.mock.calls[12][2]).toBe('OFF21');
    expect(device.sendData.mock.calls[13][2]).toBe('OFF21');
    expect(device.sendData.mock.calls[14][2]).toBe('OFF22');
    expect(device.sendData.mock.calls[15][2]).toBe('OFF22');
  }, 4000);

  it('Advanced HEX with timeout', async () => {
    const config = {
      isUnitTest: true,
      hideScanFrequencyButton: true,
      disableLogs: true,
      hideLearnButton: true,
      accessories: [
        {
          name: 'Test1',
          type: 'switch',
          persistState: false,
          logLevel: 'trace',
          pingGrace: 0.1,
          data: {
            on: [
              {
                timeout: 0.4
              },
              {
                data: 'ON11',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              },
              {
                data: 'ON12',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              }
            ],
            off: [
              {
                data: 'OFF11',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2,
                timeout: 0.3
              },
              {
                data: 'OFF12',
                sendCount: 2,
                interval: 0.1,
                pause: 0.2
              }
            ]
          },
        },
      ]
    };

    const {device, accessories, platform} = await getAccessories(config);
    const { Characteristic } = platform.api.hap;
    accessories[0].serviceManager.setCharacteristic(Characteristic.On, true);
    accessories[0].serviceManager.setCharacteristic(Characteristic.On, false);

    await delayForDuration(0.9);

    // Check hex codes were sent
    expect(device.sendData.mock.calls.length).toBe(5);
    expect(device.sendData.mock.calls[0][2]).toBe('ON11');
    expect(device.sendData.mock.calls[1][2]).toBe('ON11');
    expect(device.sendData.mock.calls[2][2]).toBe('ON12');
    expect(device.sendData.mock.calls[3][2]).toBe('OFF11');
    expect(device.sendData.mock.calls[4][2]).toBe('OFF11');
  }, 4000);

  it('Context HEX', async () => {
    const { platform, device, log } = setup();
    const config = {
      allowResend: false,
      name: 'AirConditioner',
      data: {
        on: 'ON',
        off: [
          {
            pause: 0.1
          },
          {
            sendCount: 2,
            eval: "targetHeatingCoolingState === 1 ? 'HEAT_OFF' : (targetHeatingCoolingState === 2 ? 'COOL_OFF' : 'OFF')",
            interval: 0.2,
            pause: 0.1
          },
        ],
        temperature16: {
          'pseudo-mode': 'cool',
          'data': 'TEMPERATURE_16'
        },
        temperature18: {
          'pseudo-mode': 'cool',
          'data': 'TEMPERATURE_18'
        },
        temperature23: {
          'pseudo-mode': 'heat',
          'data': 'TEMPERATURE_23'
        },
        temperature26: {
          'pseudo-mode': 'heat',
          'data': 'TEMPERATURE_26'
        },
        temperature30: {
          'pseudo-mode': 'heat',
          'data': 'TEMPERATURE_30'
        }
      },
      replaceAutoMode: 'cool',
      logLevel: 'trace',
      noHistory: true,
      history: false,
      isUnitTest: true,
      persistState: false,
      host: device.host.address
    };

    const airConAccessory = new AirConditioner(log, config, platform);
    const { Characteristic } = platform.api.hap;

    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetTemperature, 23);
    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetHeatingCoolingState, Characteristic.TargetHeatingCoolingState.HEAT);
    await delayForDuration(0.1);

    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetHeatingCoolingState, Characteristic.TargetHeatingCoolingState.OFF);
    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetTemperature, 26);
    await delayForDuration(0.5);
    expect(airConAccessory.state.currentHeatingCoolingState).to.equal(0);

    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetHeatingCoolingState, Characteristic.TargetHeatingCoolingState.COOL);
    await delayForDuration(0.1);

    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetHeatingCoolingState, Characteristic.TargetHeatingCoolingState.OFF);
    await delayForDuration(0.5);
    expect(airConAccessory.state.currentHeatingCoolingState).to.equal(0);
  });

  it('Invalid context HEX', async () => {
    const { platform, device, log } = setup();
    const config = {
      allowResend: false,
      name: 'AirConditioner',
      data: {
        on: 'ON',
        off: [
          {
            pause: 0.1
          },
          {
            sendCount: 2,
            eval: "HeatingCoolingState === 1 ? 'HEAT_OFF' : 'COOL_OFF'",
            interval: 0.2,
            pause: 0.1
          },
        ],
        temperature16: {
          'pseudo-mode': 'cool',
          'data': 'TEMPERATURE_16'
        },
        temperature18: {
          'pseudo-mode': 'cool',
          'data': 'TEMPERATURE_18'
        },
        temperature23: {
          'pseudo-mode': 'heat',
          'data': 'TEMPERATURE_23'
        },
        temperature26: {
          'pseudo-mode': 'heat',
          'data': 'TEMPERATURE_26'
        },
        temperature30: {
          'pseudo-mode': 'heat',
          'data': 'TEMPERATURE_30'
        }
      },
      replaceAutoMode: 'cool',
      logLevel: 'trace',
      noHistory: true,
      history: false,
      isUnitTest: true,
      persistState: false,
      host: device.host.address
    };

    const airConAccessory = new AirConditioner(log, config, platform);
    const { Characteristic } = platform.api.hap;

    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetHeatingCoolingState, Characteristic.TargetHeatingCoolingState.HEAT);
    await delayForDuration(0.1);

    airConAccessory.serviceManager.setCharacteristic(Characteristic.TargetHeatingCoolingState, Characteristic.TargetHeatingCoolingState.OFF);
    await delayForDuration(0.5);
    expect(airConAccessory.state.currentHeatingCoolingState).to.equal(1);
  });
})
