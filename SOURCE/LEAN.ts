// Read in only when the Pip-Boy has too little free memory for the game. It puts
// away the parts of the Pip-Boy's own software that a game has no use for, the
// same way the Mk V's bigger games do (Piptris, in CodyTolene's
// pip-boy-3000-mk-v-apps, MIT). They come back when the Pip-Boy restarts, which
// EXIT GAME then does. Nothing on the card or in storage is touched. The parts
// that switch off, sleep and wake the Pip-Boy are left where they are.
(function (): void {
  try {
    if (Pip.removeAllListeners) Pip.removeAllListeners();
    clearInterval();
    clearTimeout();
    clearWatch();
    // Its screens' buffers, and the radio.
    'bC bF bH'.split(' ').forEach(function (k: string): void {
      try {
        if (global[k]) global[k].clear();
      } catch (e) {}
      global[k] = undefined;
    });
    global.rd = undefined;
    (
      'BGRECT CLIP_TYPE MIN_FW_VER MODEINFO SEQ MODE_SELECTOR RADIO_AUDIO ' +
      'alarmTimeout bC bF bH checkMode configureAlarm createDateTimeSubmenu ' +
      'd0 dc drawFooter drawHeader drawText drawVaultNumLogo drawVaultTecLogo ' +
      'enterDemoMode factoryTestMode getRandomExcluding ftm getUserApps ' +
      'getUserAudio getUserVideos icons lastValue leaveDemoMode mPrev modes ' +
      'rd readRDSData saveSettings showAlarm showMainMenu showTorch ' +
      'showVaultAssignment sm0 stationName stationNameSegments ' +
      'stationNameTemp submenuAbout submenuApparel submenuApps submenuAudio ' +
      'submenuBlank submenuClock submenuConnect submenuDiagnostics ' +
      'submenuExtTerminal submenuInvAttach submenuMaintenance submenuMap ' +
      'submenuPalette submenuRad submenuRadio submenuSetAlarm ' +
      'submenuSetAlarmTime submenuSetDateTime submenuStats submenuStatus ' +
      'submenuVideos tm0 ts0 ui'
    )
      .split(' ')
      .forEach(function (k: string): void {
        try {
          delete global[k];
        } catch (e) {}
      });
    'btnDownPrev btnPlayPrev btnUpPrev clockVertical demoMode demoTimeout getDateAndTime setDateAndTime typeText'
      .split(' ')
      .forEach(function (k: string): void {
        try {
          delete Pip[k];
        } catch (e) {}
      });
    Pip.addWatches();
  } catch (e) {
    // Whatever could be put away has been.
  }
})();
