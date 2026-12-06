import delayForDuration from '../helpers/delayForDuration.js';
import { getDevice } from '../helpers/getDevice.js';
import HumidifierAccessory from './humidifier-dehumidifier.js';
import ServiceManager from '../helpers/serviceManager.js';

class HumiditySensorAccessory extends HumidifierAccessory {

  constructor (log, config = {}, platform) {
    super(log, config, platform);
  }

  setDefaults () {
    const { config, state } = this;

    // Set config default values
    config.humidityUpdateFrequency = config.humidityUpdateFrequency || 10;
    config.humidityAdjustment = config.humidityAdjustment || 0;

    state.firstHumidityUpdate = true;
  }

  reset () {
    super.reset();
  }

  // Device Temperature Methods
  async monitorHumidity () {
    const { config, host, log, logLevel, name } = this;

    const device = getDevice({ host, log });

    // Try again in a second if we don't have a device yet
    if (!device) {
      await delayForDuration(1);
      this.monitorHumidity();
      return;
    }

    if (logLevel <=1) {log(`${name} monitorHumidity`);}

    //Broadlink module emits 'temperature for both sensors.
    device.on('temperature', this.onHumidity.bind(this));
    device.checkHumidity();

    this.updateHumidityUI();
    if (!config.isUnitTest) {setInterval(this.updateHumidityUI.bind(this), config.humidityUpdateFrequency * 1000)}
  }

  //Method inhertied but not required
  async updateDeviceState () { return;}

  getBatteryAlert (callback) {
    const { Characteristic } = this;
    const { name, state, log, logLevel } = this;

    const batteryAlert = state.batteryLevel <= 20? Characteristic.StatusLowBattery.BATTERY_LEVEL_LOW : Characteristic.StatusLowBattery.BATTERY_LEVEL_NORMAL;
    if (logLevel <=1) {log(`\x1b[34m[DEBUG]\x1b[0m ${name} Battery Level:`,state.batteryLevel,'Alert:',batteryAlert);}

    callback(null, batteryAlert);
  }

  getBatteryLevel (callback) {
    const { name, state, log, logLevel } = this;
    if (logLevel <=1) {log(`\x1b[34m[DEBUG]\x1b[0m ${name} Battery Level:`,state.batteryLevel);}
    callback(null, parseFloat(state.batteryLevel));
  }

  // Service Manager Setup
  setupServiceManager () {
    const { platform, Service, Characteristic } = this;
    const { config, name } = this;

    this.serviceManager = new ServiceManager(platform, name, Service.HumiditySensor);

    this.serviceManager.addGetCharacteristic({
      name: 'currentHumidity',
      type: Characteristic.CurrentRelativeHumidity,
      method: this.getCurrentHumidity,
      bind: this
    });

    if (config.batteryAlerts){
      this.serviceManager.addGetCharacteristic({
        name: 'batteryAlert',
        type: Characteristic.StatusLowBattery,
        method: this.getBatteryAlert,
        bind: this
      })

      this.serviceManager.addGetCharacteristic({
        name: 'batteryLevel',
        type: Characteristic.BatteryLevel,
        method: this.getBatteryLevel,
        bind: this
      })
    }
  }
}

export default HumiditySensorAccessory;
