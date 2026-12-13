import { vi } from 'vitest';
import * as uuid from 'uuid';

class FakeDevice {
  constructor (log) {
    const identifier = uuid.v4();

    this.host = {
      address: identifier,
      macAddress: identifier
    };

    this.callbacks = {};

    this.isUnitTestDevice = true;

    this.log = log;
  }

  sendData = vi.fn((hexBufferData, debug, originalHexString) => {
    if (!hexBufferData) {
      throw new Error('Missing HEX Data');
    }
    if (originalHexString.length < 1) {
      return -1;
    }

    return 0;
  });

  on (type, callback) {
    this.callbacks[type] = callback;
  }

  sendFakeOnCallback (type, value) {
    const callback = this.callbacks[type];

    if (callback) {
      callback(value);
    }
  }

  checkTemperature () {
  }

  logs = {
    debug: (level, ...args) => {
      this.log(...args);
    },
    error: (level, ...args) => {
      this.log(...args);
    }
  }
}

export default FakeDevice;
