import delayForDuration from '../helpers/delayForDuration.js';
import BroadlinkRMAccessory from './accessory.js';
import ServiceManager from '../helpers/serviceManager.js';
import catchDelayCancelError from '../helpers/catchDelayCancelError.js';

class LockAccessory extends BroadlinkRMAccessory {

  correctReloadedState (state) {
    state.lockTargetState = state.lockCurrentState;
  }

  setDefaults () {
    const { config } = this;

    config.lockDuration = config.lockDuration || config.lockUnlockDuration || 1;
    config.unlockDuration = config.unlockDuration || config.lockUnlockDuration || 1;
  }

  reset () {
    super.reset();

    // Clear existing timeouts
    if (this.lockingTimeoutPromise) {
      this.lockingTimeoutPromise.cancel();
      this.lockingTimeoutPromise = null;
    }

    if (this.unlockingTimeoutPromise) {
      this.unlockingTimeoutPromise.cancel();
      this.unlockingTimeoutPromise = null;
    }

    if (this.autoLockTimeoutPromise) {
      this.autoLockTimeoutPromise.cancel();
      this.autoLockTimeoutPromise = null
    }
  }

  async setLockTargetState (hexData, currentState) {
    const { Characteristic } = this;
    this.reset();

    // Send pre-determined hex data
    await this.performSend(hexData);

    catchDelayCancelError(async () => {
      if (currentState === Characteristic.LockTargetState.SECURED) {
        await this.unlock()
      } else {
        await this.lock()
      }
    })
  }

  async lock () {
    const { Characteristic } = this;
    const { config, log, name, serviceManager } = this;
    const { lockDuration } = config;

    log(`${name} setLockCurrentState: locking for ${lockDuration}s`);

    this.lockingTimeoutPromise = delayForDuration(lockDuration);
    await this.lockingTimeoutPromise

    log(`${name} setLockCurrentState: locked`);
    serviceManager.setCharacteristic(Characteristic.LockCurrentState, Characteristic.LockCurrentState.SECURED);
  }

  async unlock (hexData) {
    const { Characteristic } = this;
    const { config, log, name, serviceManager } = this;
    const { autoLockDelay, unlockDuration } = config;

    log(`${name} setLockCurrentState: unlocking for ${unlockDuration}s`);
    this.unlockingTimeoutPromise = delayForDuration(unlockDuration);
    await this.unlockingTimeoutPromise;

    log(`${name} setLockCurrentState: unlocked`);
    serviceManager.setCharacteristic(Characteristic.LockCurrentState, Characteristic.LockCurrentState.UNSECURED);

    if (autoLockDelay) {
      log(`${name} automatically locking in ${autoLockDelay}s`);
      this.autoLockTimeoutPromise = delayForDuration(autoLockDelay);
      await this.autoLockTimeoutPromise;

      serviceManager.setCharacteristic(Characteristic.LockTargetState, Characteristic.LockTargetState.SECURED);
      this.lock()
    }
  }

  // Service Manager Setup

  setupServiceManager () {
    const { platform, Service, Characteristic } = this;
    const { data, name } = this;
    const { lock, unlock } = data || {};

    this.serviceManager = new ServiceManager(platform, name, Service.LockMechanism);

    this.serviceManager.addToggleCharacteristic({
      name: 'lockCurrentState',
      type: Characteristic.LockCurrentState,
      bind: this,
      getMethod: this.getCharacteristicValue,
      setMethod: this.setCharacteristicValue,
      props: {

      }
    });

    this.serviceManager.addToggleCharacteristic({
      name: 'lockTargetState',
      type: Characteristic.LockTargetState,
      getMethod: this.getCharacteristicValue,
      setMethod: this.setCharacteristicValue,
      bind: this,
      props: {
        onData: lock,
        offData: unlock,
        setValuePromise: this.setLockTargetState.bind(this)
      }
    });
  }
}

export default LockAccessory;
