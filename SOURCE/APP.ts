(function (): void {
  // Pip-Twist for the Pip-Boy 3000 Mk V. It opens on a main menu, where PLAY
  // offers two modes, Nuka-Cola and Sunset Sarsaparilla, each with its own
  // drinks and save. In a game, turn the left wheel to twist the cap off the
  // bottle; when it pops you earn a cap. Press the wheel for the menu, and hold
  // it in a menu to go back. Under FIZZ OPTIONS: the mode's TWIST UPGRADES
  // (flavors that twist the cap off for you while the game sits open, called
  // twisters here; a flavor's twisters stay locked until you buy that drink's
  // cap), BOTTLE UPGRADES (one-time boosts) and the next drink. Then SOUND,
  // SAVE / LOAD GAME, MAIN MENU and EXIT GAME. Only SAVE GAME saves.
  //
  // The game is in parts, each read into this function's own scope. SCENE.JS is
  // for the bottle screen, and MENU.JS and ACTS.JS for the menus. With memory to
  // spare they all stay in, so switching screens is instant; short of it, each
  // screen lets the other's parts go. The bigger files are read a piece at a
  // time (each piece has its length in front), so loading one never needs much
  // memory on top of what it takes to keep.
  if (Pip.removeSubmenu) Pip.removeSubmenu();
  delete Pip.removeSubmenu;
  if (Pip.remove) Pip.remove();
  delete Pip.remove;
  g.clear();
  // A moment later, so that what started the game is done with and its memory
  // is free.
  setTimeout(function (): void {
    const fs = require('fs');
    // True if the Pip-Boy's own menus had to be put away for the game to fit.
    let lean = false;
    process.memory(true);
    E.defrag();
    if (
      process.memory().free < 2900 &&
      typeof Pip.addWatches === 'function'
    ) {
      eval(fs.readFileSync('USER/PIP_TWIST/LEAN.JS') as string);
      lean = true;
      process.memory(true);
      E.defrag();
    }
    // Everything is drawn here first, off the screen, in the memory the Pip-Boy
    // keeps for an app's picture. It takes nothing from the game's own memory.
    let h = Graphics.createArrayBuffer(400, 300, 2, {
      msb: true,
      buffer: E.toArrayBuffer(E.memoryArea(268468224, 30000)),
    });
    h.clear();
    // Still not enough for the game: say so, with the figure, rather than have
    // it stop part way through.
    const short: number = process.memory().free;
    if (short < 2500) {
      h.setColor(3)
        .setFontMonofonto16()
        .setFontAlign(0, 0)
        .drawString('NOT ENOUGH MEMORY: ' + short, 200, 130)
        .drawString('PRESS THE LEFT WHEEL', 200, 170);
      Pip.blitImage(h, 40, 11, { noScanEffect: true });
      const out = function (dir: KnobDirection): void {
        if (dir) return;
        Pip.removeListener('knob1', out);
        delete Pip.remove;
        if (lean || typeof global.showMainMenu !== 'function') E.reboot();
        else global.showMainMenu();
      };
      Pip.remove = function (): void {
        Pip.removeListener('knob1', out);
      };
      Pip.on('knob1', out);
      return;
    }
    // Keeps the game's code compact in memory: the engine packs each function
    // as it reads it in, while the game is open. Put back on the way out.
    let packing: number | undefined;
    try {
      packing = E.getFlags().pretokenise ? 1 : 0;
      E.setFlags({ pretokenise: 1 });
    } catch (e) {}
    eval(fs.readFileSync('USER/PIP_TWIST/STATE.JS') as string);
    eval(fs.readFileSync('USER/PIP_TWIST/NUKA.JS') as string);
    let file = E.openFile('USER/PIP_TWIST/PLAY.JS', 'r');
    let size = file.read(3);
    while (size) {
      eval(file.read(parseInt(size, 36)) as string);
      size = file.read(3);
    }
    file.close();
    file = undefined!;
    eval(fs.readFileSync('USER/PIP_TWIST/SETUP.JS') as string);

    let gone = false;
    // The timer that watches a held wheel, and when it was last pressed.
    let held: number | undefined;
    let pressed = 0;
    // The Pip-Boy does not dim or sleep on its own while the game is open.
    let idle: number | undefined;

    // The left wheel. A turn comes as 1 or -1 and a press as 0.
    const onWheel = function (dir: KnobDirection): void {
      if (dir) {
        turned = dir;
        // This wheel counts the other way round from the 3000a's knob.
        onKnob(-dir as KnobDirection);
        return;
      }
      const t = getTime();
      if (held !== undefined || t - pressed < 0.03) return;
      pressed = t;
      // On the bottle a press only opens the menu, so it does not wait.
      if (!phase || !global.KNOB1_BTN) {
        onKnob(0);
        return;
      }
      // In a menu: let go to pick, or hold to go back.
      held = setInterval(function (): void {
        const down = KNOB1_BTN.read();
        if (down && getTime() - pressed < C.HOLD) return;
        clearInterval(held!);
        held = undefined;
        onKnob(0, down);
      }, 20);
    };

    // The torch button still changes the screen's brightness.
    const onTorch = function (): void {
      Pip.brightness =
        [1, 5, 10, 15, 20].find((v) => v > Pip.brightness) || 1;
      Pip.updateBrightness();
    };

    const remove = function (): void {
      if (gone) return;
      gone = true;
      clearInterval(tick);
      if (held !== undefined) clearInterval(held);
      held = undefined;
      // Turned but not yet pressed: keep the volume now.
      if (setting) keepVolume();
      if (leaving) clearTimeout(leaving);
      leaving = undefined;
      hush();
      loud();
      Pip.removeListener('knob1', onWheel);
      Pip.removeListener('torch', onTorch);
      if (idle !== undefined) {
        settings.idleTimeout = idle;
        idle = undefined;
        try {
          if (!Pip.sleeping) Pip.kickIdleTimer();
        } catch (e) {}
      }
      // Let go of the code, menu and pictures now, not when the game is
      // forgotten.
      colour = undefined;
      dropMenu();
      dropScene();
      h = undefined!;
      if (packing !== undefined) {
        try {
          E.setFlags({ pretokenise: packing });
        } catch (e) {}
      }
      g.clear();
    };

    // Put away by the Pip-Boy itself (sleep, power off) with its menus gone:
    // it restarts to bring them back, once it is awake.
    const revive = function (): void {
      let n = 0;
      setInterval(function (): void {
        if (
          ++n > 6 &&
          !Pip.sleeping &&
          !(global.BTN_POWER && BTN_POWER.read())
        ) {
          E.reboot();
        }
      }, 500);
    };

    // EXIT GAME: put the game away and go back to the list of apps, or restart
    // the Pip-Boy if its menus had to be put away. MODE here is the game's own
    // drinks, so the Pip-Boy's is asked for as global.MODE.
    leave = function (): void {
      remove();
      delete Pip.remove;
      if (lean || typeof global.showMainMenu !== 'function') {
        E.reboot();
        return;
      }
      global.showMainMenu();
      try {
        const inv = global.MODE.INV;
        const i = Object.keys(global.MODEINFO[inv].submenu).indexOf('APPS');
        if (i >= 0) {
          Pip.mode = inv;
          global.sm0 = i;
          global.drawHeader(inv);
          global.drawFooter();
          global.submenuApps();
        }
      } catch (e) {
        Pip.mode = null;
      }
    };

    const stop = function (): void {
      remove();
      if (lean) revive();
    };

    if (typeof settings === 'object') {
      idle = settings.idleTimeout;
      settings.idleTimeout = 0;
      try {
        Pip.kickIdleTimer();
      } catch (e) {}
    }
    Pip.remove = stop;
    Pip.on('knob1', onWheel);
    Pip.on('torch', onTorch);
    tick = setInterval(function (): void {
      // Asleep or powering off: give the screen back first.
      if (Pip.sleeping || (global.BTN_POWER && BTN_POWER.read())) {
        stop();
        delete Pip.remove;
        return;
      }
      onFrame();
    }, 50);
  }, 10);
})();
