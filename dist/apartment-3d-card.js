/* apartment-3d-card — model 3D al apartamentului, legat de Home Assistant.
 * Scena rulează într-un iframe (scene.html, same-origin), cardul îi trimite stările și execută comenzile primite.
 * Editor vizual inclus; chip-uri și carduri proprii sub titlu; merge în view-uri panel, masonry și secțiuni. */
const A3D_VERSION = '1.7.2';
const A3D_BASE = (() => {
  try { return new URL('.', import.meta.url).href; } catch (e) { return '/local/apartment-3d-card/'; }
})();

// id-urile dispozitivelor din model
const A3D_DEVICES = ['living', 'ambient', 'kitchen', 'dining', 'counter', 'hall', 'bath', 'bed1', 'desk', 'bed2', 'bedside', 'fan', 'tv_living', 'tv_bed2'];
const A3D_ROOMS = ['living', 'hall', 'bed1', 'bed2', 'bath'];
const A3D_CLIM_IDS = ['rad_living', 'rad_bed1', 'rad_bed2', 'ac_living', 'ac_bed2'];

// Valori implicite pentru apartamentul tău: un YAML gol (sau doar `type`) e suficient.
const A3D_DEFAULTS = {
  entities: {
    living: '', ambient: '', kitchen: '', dining: '', bath: '',
    counter: 'light.kitchen_light', hall: 'switch.hallway_light',
    bed1: 'light.evi_light', desk: 'light.desk_light_mosfet_led',
    bed2: 'light.bedroom_lamp', bedside: 'switch.bed_light', fan: 'fan.bedroom_lamp',
    tv_living: 'media_player.samsung_the_frame_55', tv_bed2: 'media_player.samsung_6_series_43',
  },
  temperatures: { living: 'sensor.livingroom_thermo_temperature', hall: 'sensor.hallway_thermo_temperature', bed1: 'sensor.evi_thermo_temperature', bed2: 'sensor.dorm_thermo_temperature' },
  humidity: { living: 'sensor.livingroom_thermo_humidity', hall: 'sensor.hallway_thermo_humidity', bed1: 'sensor.evi_thermo_humidity', bed2: 'sensor.dorm_thermo_humidity' },
  windows: { bed1: 'binary_sensor.evi_window_contact', bed2: 'binary_sensor.dorm_window_contact' },
  // calorifere (roșu când încălzesc) și AC-uri (albastru când merg); atingerea deschide cardul din climate_cards
  climate: {
    rad_living: 'climate.living_thermostat', rad_bed1: 'climate.evi_radiator', rad_bed2: 'climate.bedroom_radiator',
    ac_living: 'climate.living_ac', ac_bed2: 'climate.bedroom_ac',
  },
  climate_cards: {
    rad_living: { type: 'custom:thermostat-card', entity: 'climate.living_thermostat', name: 'Living Thermostat', humidity_entity: 'sensor.livingroom_thermo_humidity', switches: [{ type: 'power' }] },
    rad_bed1: { type: 'custom:thermostat-card', entity: 'climate.evi_radiator' },
    rad_bed2: { type: 'custom:thermostat-card', entity: 'climate.bedroom_radiator', humidity_entity: 'sensor.dorm_thermo_humidity' },
    ac_living: { type: 'custom:thermostat-card', entity: 'climate.living_ac', humidity_entity: 'sensor.livingroom_thermo_humidity', switches: [{ type: 'power' }, { entity: 'switch.living_ac_fresh_air', icon: 'mdi:pine-tree-variant-outline' }, { entity: 'switch.living_ac_health_mode', icon: 'mdi:cards-heart-outline' }] },
    ac_bed2: { type: 'custom:thermostat-card', entity: 'climate.bedroom_ac', humidity_entity: 'sensor.dorm_thermo_humidity', switches: [{ type: 'power' }, { entity: 'switch.bedroom_ac_fresh_air', icon: 'mdi:pine-tree-variant-outline' }, { entity: 'switch.bedroom_ac_health_mode', icon: 'mdi:cards-heart-outline' }] },
  },
  weather_entity: 'weather.forecast_home',
  outdoor_temp: 'sensor.ebusd_boiler_ext_temp',
  power: 'sensor.instant_power_consumption_1',
  energy: 'sensor.electric_today',
  // pornire prin Wake-on-LAN când media_player nu suportă turn_on
  wake: { tv_living: 'button.living_tv', tv_bed2: 'button.bedroom_wake_on_lan_f8_3f_51_20_f1_9c' },
  boiler: { flow: 'sensor.ebusd_boiler_lwt_temp', flame: 'binary_sensor.ebusd_boiler_flame_active', power: 'sensor.ebusd_boiler_flame_power_kw' },
  popups: {
    rack: { type: 'custom:homelab-stats-card', entity: 'sensor.homelab_check_homelab_status', blocks: 2, height: 290 },
    boiler: {
      type: 'custom:ebusd-clasone-card', title: 'ARISTON',
      status_entity: 'sensor.ebusd_boiler_boiler_status', ch_switch_entity: 'switch.ebusd_boiler_heating_status',
      flame_power_entity: 'sensor.ebusd_boiler_flame_power_kw', flow_temp_entity: 'sensor.ebusd_boiler_lwt_temp',
      return_temp_entity: 'sensor.ebusd_boiler_ewt_temp', outdoor_temp_entity: 'sensor.ebusd_boiler_ext_temp',
      pressure_entity: 'sensor.ebusd_boiler_boiler_pressure', offset_entity: 'number.heating_ebusd_boiler_z1_heat_offset_set',
      computed_setpoint_entity: 'sensor.heating_ebusd_boiler_ch_flow_setpoint', dhw_setpoint_entity: 'number.dhw_setpoint',
      ch_setpoint_entity: 'number.ebusd_boiler_z1_heat_setpoint_set', thermoreg_entity: 'switch.heating_ebusd_boiler_thermoregulation_switch',
      slope_entity: 'number.heating_ebusd_boiler_z1_heat_slope_set', slope_display_entity: 'sensor.ebusd_boiler_z1_heat_slope', slope_step: 0.1,
      connection_entity: 'sensor.nextcloudpi_status', flame_glow: true, offset_label: 'OFFSET TERMO',
      dhw_consumption_entity: 'sensor.gaz_acm_azi', ch_consumption_entity: 'sensor.gaz_incalzire_azi', consumption_decimals: 2,
      dhw_min: 38, dhw_max: 50, dhw_step: 2, ch_min: 38, ch_max: 50, ch_step: 2,
    },
    panel: {
      type: 'custom:energy-flow-card', title: 'Home Energy', show_unmeasured: true,
      meters: [{ name: 'Grid', voltage: 'sensor.voltage_1', power: 'sensor.instant_power_consumption_1', energy: 'sensor.electric_today' }],
      consumers: [
        { power: 'sensor.usw_ultra_60w_poe_out_data_poe_power_7', name: 'USW P7 - SLZB', icon: 'phu:unifi' },
        { power: 'sensor.usw_ultra_60w_poe_out_data_poe_power_6', name: 'USW P6 - US.LR', icon: 'phu:unifi' },
      ],
      total_energy: 'sensor.total_energy_consumption_1', max_flow_nodes: 5, voltage_min: 220, voltage_max: 240, unmeasured_name: 'House',
    },
  },
};

class Apartment3DCard extends HTMLElement {
  constructor() { super(); this._onMsg = this._onMsg.bind(this); }

  setConfig(config) {
    if (!config) throw new Error('Configurație lipsă');
    const d = A3D_DEFAULTS, c = config;
    this._config = Object.assign({ sun_entity: 'sun.sun', north_offset: 0, weather_entity: d.weather_entity, outdoor_temp: d.outdoor_temp, power: d.power, energy: d.energy }, c, {
      entities: Object.assign({}, d.entities, c.entities),
      temperatures: Object.assign({}, d.temperatures, c.temperatures),
      humidity: Object.assign({}, d.humidity, c.humidity),
      windows: Object.assign({}, d.windows, c.windows),
      boiler: Object.assign({}, d.boiler, c.boiler),
      wake: Object.assign({}, d.wake, c.wake),
      climate: Object.assign({}, d.climate, c.climate),
      climate_cards: Object.assign({}, d.climate_cards, c.climate_cards),
      popups: Object.assign({}, d.popups, c.popups),
    });
    if (!this.shadowRoot) {
      const root = this.attachShadow({ mode: 'open' });
      root.innerHTML = `
        <style>
          :host{display:block;height:100%}
          ha-card{display:block;overflow:hidden;position:relative;height:var(--a3d-h);min-height:var(--a3d-min,320px);background:#14171c}
          .xtra{position:absolute;z-index:1;display:none;flex-direction:column;gap:10px;pointer-events:none;max-width:calc(100% - 40px)}
          .xtra.show{display:flex}
          .xchips{display:flex;flex-wrap:wrap;gap:6px;max-width:760px}
          .xchips:empty,.xcards:empty{display:none}
          .xchip{pointer-events:auto;display:inline-flex;align-items:center;gap:7px;min-height:38px;padding:0 13px;border-radius:999px;background:rgba(32,37,45,.72);border:1px solid rgba(255,255,255,.1);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:500 13px/1 Inter,var(--ha-font-family-body,sans-serif);color:#eef0f3;white-space:nowrap;cursor:pointer}
          .xchip.static{cursor:default}
          .xchip ha-state-icon{--mdc-icon-size:17px;color:#a7aeb8;display:flex}
          .xchip.on ha-state-icon{color:#f2a93b}
          .xchip .mut{color:#a7aeb8;font-weight:400}
          .xchip:focus-visible{outline:2px solid #f2a93b;outline-offset:2px}
          .xcards{display:flex;flex-direction:column;gap:8px;width:var(--a3d-cw,340px);max-width:100%}
          .xcards>*{pointer-events:auto}
          iframe{border:0;width:100%;height:100%;display:block;background:transparent}
          .pop{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(12,15,20,.55);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);z-index:2;animation:a3dIn .2s ease-out}
          .box{position:relative;width:min(620px,100%);max-height:100%;display:flex;flex-direction:column;gap:8px}
          .box>:not(.x){overflow:auto;border-radius:var(--ha-card-border-radius,16px);min-height:0}
          .x{align-self:flex-end;flex:none;width:44px;height:44px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(32,37,45,.85);color:#fff;font-size:22px;line-height:42px;cursor:pointer;padding:0}
          .x:hover{background:rgba(52,58,68,.95)}
          .x:focus-visible{outline:2px solid rgba(255,255,255,.45);outline-offset:2px}
          @keyframes a3dIn{from{opacity:0}to{opacity:1}}
          @media (prefers-reduced-motion:reduce){.pop{animation:none}}
        </style>
        <ha-card><iframe title="Apartament 3D" loading="eager"></iframe><div class="xtra"><div class="xchips"></div><div class="xcards"></div></div></ha-card>`;
      this._frame = root.querySelector('iframe');
      this._xtra = root.querySelector('.xtra');
      this._frame.src = `${A3D_BASE}scene.html?v=${A3D_VERSION}`;
    }
    this._applyH();
    this.style.setProperty('--a3d-cw', this._config.cards_width || '340px');
    this._buildExtras();
    this._last = null;
    this._push();
  }

  connectedCallback() { window.addEventListener('message', this._onMsg); }
  disconnectedCallback() { window.removeEventListener('message', this._onMsg); this._ready = false; }

  set hass(hass) {
    this._hass = hass;
    if (this._popCard) this._popCard.hass = hass;
    (this._xCards || []).forEach((c) => { c.hass = hass; });
    this._updateChips();
    this._push();
  }

  // în view-ul cu secțiuni HA pune layout="grid": atunci cardul umple celula
  set layout(v) { this._layout = v; this._applyH(); }
  get layout() { return this._layout; }
  _applyH() {
    if (!this._config) return;
    const h = this._config.height || (this._layout === 'grid' ? '100%' : '75vh');
    this.style.setProperty('--a3d-h', h);
  }

  static getConfigElement() { return document.createElement('apartment-3d-card-editor'); }

  _chipCfg(c) {
    if (typeof c === 'string') return { entity: c };
    return c || {};
  }

  _buildExtras() {
    if (!this._xtra) return;
    const box = this._xtra.querySelector('.xchips'), cbox = this._xtra.querySelector('.xcards');
    const ck = JSON.stringify(this._config.chips || []);
    if (ck !== this._chipKey) {
      this._chipKey = ck;
      box.textContent = '';
      this._xChips = (this._config.chips || []).map((raw) => {
        const c = this._chipCfg(raw);
        const act = (c.tap_action && c.tap_action.action) || c.tap_action || 'more-info';
        const el = document.createElement(act === 'none' ? 'div' : 'button');
        el.className = 'xchip' + (act === 'none' ? ' static' : '');
        const ic = document.createElement('ha-state-icon');
        const main = document.createElement('span');
        const sub = document.createElement('span'); sub.className = 'mut';
        el.append(ic, main, sub);
        if (act !== 'none') el.addEventListener('click', () => this._chipTap(c, act));
        box.appendChild(el);
        return { c, el, ic, main, sub };
      });
      this._updateChips();
    }
    const kk = JSON.stringify(this._config.cards || []);
    if (kk !== this._cardKey) {
      this._cardKey = kk;
      cbox.textContent = '';
      this._xCards = [];
      const list = this._config.cards || [];
      if (list.length) {
        window.loadCardHelpers().then(async (helpers) => {
          if (kk !== this._cardKey) return;
          for (const cfg of list) {
            const el = await helpers.createCardElement(cfg);
            if (this._hass) el.hass = this._hass;
            cbox.appendChild(el);
            this._xCards.push(el);
          }
        });
      }
    }
  }

  _chipTap(c, act) {
    const ent = c.entity;
    if (act === 'toggle' && ent && this._hass) {
      this._hass.callService('homeassistant', 'toggle', { entity_id: ent });
    } else if (act === 'navigate') {
      const path = c.navigation_path || (c.tap_action && c.tap_action.navigation_path);
      if (path) { history.pushState(null, '', path); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); }
    } else if (ent) {
      this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: ent } }));
    }
  }

  _updateChips() {
    if (!this._hass || !this._xChips) return;
    this._xChips.forEach(({ c, el, ic, main, sub }) => {
      const st = c.entity && this._hass.states[c.entity];
      ic.hass = this._hass;
      ic.stateObj = st;
      if (c.icon) ic.icon = c.icon;
      let txt = '—';
      if (st) txt = this._hass.formatEntityState ? this._hass.formatEntityState(st) : `${st.state}${st.attributes.unit_of_measurement ? ' ' + st.attributes.unit_of_measurement : ''}`;
      main.textContent = txt;
      const nm = c.name != null ? c.name : '';
      sub.textContent = nm;
      sub.style.display = nm ? '' : 'none';
      el.classList.toggle('on', !!st && ['on', 'open', 'playing', 'home', 'heat'].includes(st.state));
      el.setAttribute('aria-label', `${nm || (st && st.attributes.friendly_name) || c.entity}: ${txt}`);
    });
  }

  getCardSize() { return 10; }
  getGridOptions() { return { columns: 'full', rows: 10, min_rows: 5, min_columns: 6 }; }

  static getStubConfig() {
    return {
      entities: { counter: 'light.kitchen_light', hall: 'switch.hallway_light', bed1: 'light.evi_light', desk: 'light.desk_light_mosfet_led', bed2: 'light.bedroom_lamp', bedside: 'switch.bed_light', fan: 'fan.bedroom_lamp' },
    };
  }

  _num(id) {
    const s = id && this._hass && this._hass.states[id];
    if (!s) return null;
    const v = parseFloat(s.state);
    return Number.isFinite(v) ? v : null;
  }

  _device(id) {
    const ent = (this._config.entities || {})[id];
    if (!ent) return { pending: true, on: false };
    const s = this._hass.states[ent];
    if (!s) return { pending: false, avail: false, on: false };
    if (s.state === 'unavailable' || s.state === 'unknown') return { avail: false, on: false, pending: false };
    const dom = ent.split('.')[0];
    const on = dom === 'media_player' ? !['off', 'standby'].includes(s.state) : s.state === 'on';
    let dimmable = false, level = null;
    if (dom === 'light') {
      const modes = s.attributes.supported_color_modes || [];
      dimmable = modes.some((m) => m !== 'onoff');
      if (dimmable && on && s.attributes.brightness != null) level = s.attributes.brightness / 255;
    } else if (dom === 'fan') {
      dimmable = s.attributes.percentage != null || !!s.attributes.percentage_step;
      if (on && s.attributes.percentage != null) level = s.attributes.percentage / 100;
    }
    return { on, level, dimmable, avail: true, pending: false };
  }

  // calorifer: „on” = încălzește acum; AC: „on” = pornit (orice mod în afară de off)
  _climate(id) {
    const ent = (this._config.climate || {})[id];
    if (!ent) return { pending: true, on: false };
    const s = this._hass.states[ent];
    if (!s || s.state === 'unavailable' || s.state === 'unknown') return { pending: false, avail: false, on: false };
    const a = s.attributes, act = a.hvac_action;
    let on;
    if (id.startsWith('ac_')) on = s.state !== 'off' && act !== 'off';
    else if (act != null) on = act === 'heating' || act === 'preheating';
    else on = s.state !== 'off' && a.current_temperature != null && a.temperature != null && a.current_temperature < a.temperature;
    return { pending: false, avail: true, on };
  }

  _state() {
    const c = this._config, h = this._hass;
    const devices = {};
    A3D_DEVICES.forEach((id) => { devices[id] = this._device(id); });
    const temps = {};
    A3D_ROOMS.forEach((r) => {
      const t = this._num(c.temperatures[r]);
      if (t != null) temps[r] = { t, h: this._num(c.humidity[r]) };
    });
    const windows = {};
    Object.entries(c.windows || {}).forEach(([k, e]) => { const s = h.states[e]; windows[k] = !!s && s.state === 'on'; });
    const b = c.boiler || {};
    const flameS = b.flame && h.states[b.flame];
    const boiler = { flow: this._num(b.flow), power: this._num(b.power), flame: !!flameS && flameS.state === 'on' };
    const sunS = c.sun_entity && h.states[c.sun_entity];
    const wS = c.weather_entity && h.states[c.weather_entity];
    const env = {
      elev: sunS && sunS.attributes.elevation != null ? sunS.attributes.elevation : null,
      azim: sunS && sunS.attributes.azimuth != null ? sunS.attributes.azimuth : null,
      cond: wS ? wS.state : null,
      cloud: wS && wS.attributes.cloud_coverage != null ? wS.attributes.cloud_coverage : null,
      north: c.north_offset || 0,
    };
    let out = this._num(c.outdoor_temp);
    if (out == null && wS && wS.attributes.temperature != null) out = wS.attributes.temperature;
    const info = { out, weather: wS ? c.weather_entity : null, power_w: this._num(c.power), energy: this._num(c.energy), flow: boiler.flow, flame: boiler.flame, power: boiler.power };
    const clim = {};
    A3D_CLIM_IDS.forEach((id) => { clim[id] = this._climate(id); });
    return { devices, temps, windows, boiler, env, info, clim, title: c.title != null ? c.title : null, hide: c.hide_chips || [] };
  }

  _push(force) {
    if (!this._ready || !this._hass || !this._frame || !this._frame.contentWindow) return;
    const st = this._state();
    const key = JSON.stringify(st);
    if (!force && key === this._last) return;
    this._last = key;
    this._frame.contentWindow.postMessage(Object.assign({ src: 'a3d-host', type: 'state' }, st), window.location.origin);
  }

  async _openPopup(id, cfgIn) {
    const cfg = cfgIn || (this._config.popups || {})[id];
    if (!cfg || !this._hass) return;
    this._closePopup();
    const helpers = await window.loadCardHelpers();
    const card = await helpers.createCardElement(cfg);
    card.hass = this._hass;
    const pop = document.createElement('div');
    pop.className = 'pop';
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-modal', 'true');
    const box = document.createElement('div');
    box.className = 'box';
    const x = document.createElement('button');
    x.className = 'x';
    x.setAttribute('aria-label', 'Închide');
    x.textContent = '×';
    x.onclick = () => this._closePopup();
    box.append(x, card);
    pop.appendChild(box);
    pop.addEventListener('click', (ev) => { if (ev.target === pop) this._closePopup(); });
    this._escH = (ev) => { if (ev.key === 'Escape') this._closePopup(); };
    window.addEventListener('keydown', this._escH);
    this.shadowRoot.querySelector('ha-card').appendChild(pop);
    this._pop = pop; this._popCard = card;
    x.focus();
  }

  _closePopup() {
    if (this._pop) this._pop.remove();
    if (this._escH) window.removeEventListener('keydown', this._escH);
    this._pop = this._popCard = this._escH = null;
  }

  _toast(text) {
    if (this._frame && this._frame.contentWindow) this._frame.contentWindow.postMessage({ src: 'a3d-host', type: 'toast', text }, window.location.origin);
  }

  _onMsg(e) {
    if (!this._frame || e.source !== this._frame.contentWindow || e.origin !== window.location.origin) return;
    const d = e.data;
    if (!d || d.src !== 'a3d-scene') return;
    if (d.type === 'ready') { this._ready = true; this._push(true); return; }
    if (d.type === 'popup') { this._openPopup(d.id); return; }
    if (d.type === 'climate') {
      const ent = (this._config.climate || {})[d.id];
      if (!ent) return;
      const cfg = (this._config.climate_cards || {})[d.id];
      const card = cfg && cfg.entity === ent ? cfg : Object.assign({ type: 'custom:thermostat-card' }, cfg && cfg.entity == null ? cfg : {}, { entity: ent });
      const tag = (card.type || '').replace(/^custom:/, '');
      if (card.type && card.type.startsWith('custom:') && !customElements.get(tag)) {
        this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: ent } }));
      } else this._openPopup(d.id, card);
      return;
    }
    if (d.type === 'hdr') {
      this._xtra.style.left = `${d.left}px`;
      this._xtra.style.top = `${d.top + 8}px`;
      this._xtra.classList.add('show');
      return;
    }
    if (d.type === 'more-info') {
      const e2 = d.entity || (this._config.entities || {})[d.id];
      if (e2) this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: e2 } }));
      return;
    }
    const ent = (this._config.entities || {})[d.id];
    if (!ent || !this._hass) return;
    const dom = ent.split('.')[0];
    if (d.type === 'toggle' && dom === 'media_player') {
      const st = this._hass.states[ent];
      const sf = (st && st.attributes.supported_features) || 0;
      const isOn = st && !['off', 'standby', 'unavailable', 'unknown'].includes(st.state);
      const name = (st && st.attributes.friendly_name) || ent;
      if (isOn && (sf & 256)) this._hass.callService('media_player', 'turn_off', { entity_id: ent });
      else if (!isOn && (sf & 128)) this._hass.callService('media_player', 'turn_on', { entity_id: ent });
      else if (!isOn && (this._config.wake || {})[d.id]) {
        const w = this._config.wake[d.id], wd = w.split('.')[0];
        if (wd === 'button') this._hass.callService('button', 'press', { entity_id: w });
        else this._hass.callService(wd === 'script' ? 'script' : 'homeassistant', 'turn_on', { entity_id: w });
        this._toast(`Pornesc ${name}…`);
      }
      else this._toast(isOn ? `${name} nu poate fi oprit din HA` : `${name} nu poate fi pornit din HA (lipsește Wake-on-LAN)`);
      this._push(true);
      return;
    }
    if (d.type === 'toggle') {
      const svcDom = ['light', 'switch', 'fan', 'input_boolean', 'media_player'].includes(dom) ? dom : 'homeassistant';
      this._hass.callService(svcDom, 'toggle', { entity_id: ent });
    } else if (d.type === 'level') {
      const v = Math.max(0, Math.min(100, Math.round(d.value)));
      if (dom === 'light') {
        if (v === 0) this._hass.callService('light', 'turn_off', { entity_id: ent });
        else this._hass.callService('light', 'turn_on', { entity_id: ent, brightness_pct: v });
      } else if (dom === 'fan') {
        if (v === 0) this._hass.callService('fan', 'turn_off', { entity_id: ent });
        else this._hass.callService('fan', 'set_percentage', { entity_id: ent, percentage: v });
      }
    }
  }
}

/* ---------- Editor vizual ---------- */
const A3D_LIGHT = ['light', 'switch', 'input_boolean'];
const A3D_DEV_FIELDS = [
  ['living', 'Living · lumina dintre canapea și TV', A3D_LIGHT],
  ['ambient', 'Living · luminile ambientale', A3D_LIGHT],
  ['dining', 'Living · lumina de deasupra mesei', A3D_LIGHT],
  ['kitchen', 'Bucătărie · lumina dintre insulă și mobilă', A3D_LIGHT],
  ['counter', 'Bucătărie · lumina de sub mobila suspendată', A3D_LIGHT],
  ['hall', 'Hol · lumina de tavan', A3D_LIGHT],
  ['bath', 'Baie · lumina de tavan', A3D_LIGHT],
  ['bed1', 'Dormitor 1 · lumina de tavan', A3D_LIGHT],
  ['desk', 'Dormitor 1 · lampa de pe birou', A3D_LIGHT],
  ['bed2', 'Dormitor 2 · lumina de tavan', A3D_LIGHT],
  ['bedside', 'Dormitor 2 · veiozele', A3D_LIGHT],
  ['fan', 'Dormitor 2 · ventilatorul', ['fan', 'switch']],
  ['tv_living', 'Living · TV', ['media_player']],
  ['tv_bed2', 'Dormitor 2 · TV', ['media_player']],
];
const A3D_ROOM_NAMES = { living: 'Living', hall: 'Hol', bed1: 'Dormitor 1', bed2: 'Dormitor 2', bath: 'Baie' };
const A3D_GROUP_KEYS = {
  entities: A3D_DEV_FIELDS.map((f) => f[0]),
  temperatures: Object.keys(A3D_ROOM_NAMES),
  humidity: Object.keys(A3D_ROOM_NAMES),
  windows: ['bed1', 'bed2'],
  wake: ['tv_living', 'tv_bed2'],
  climate: A3D_CLIM_IDS,
  boiler: ['flow', 'flame', 'power'],
};
const A3D_TOP_ENTS = ['weather_entity', 'outdoor_temp', 'power', 'energy', 'sun_entity'];

class Apartment3DCardEditor extends HTMLElement {
  setConfig(config) { this._config = Object.assign({}, config); this._render(); }
  set hass(hass) { this._hass = hass; if (this._form) this._form.hass = hass; else this._render(); }

  _data() {
    const d = A3D_DEFAULTS, c = this._config;
    const data = {
      title: c.title || '', height: c.height || '', north_offset: c.north_offset || 0, cards_width: c.cards_width || '',
      sun_entity: c.sun_entity != null ? c.sun_entity : 'sun.sun',
      hide_chips: c.hide_chips || [],
      chips: (c.chips || []).map((x) => (typeof x === 'string' ? { entity: x } : Object.assign({}, x, x.tap_action && x.tap_action.action ? { tap_action: x.tap_action.action } : {}))),
    };
    ['weather_entity', 'outdoor_temp', 'power', 'energy'].forEach((k) => { data[k] = c[k] != null ? c[k] : d[k]; });
    Object.keys(A3D_GROUP_KEYS).forEach((g) => { data[g] = Object.assign({}, d[g], c[g]); });
    ['popups', 'climate_cards'].forEach((g) => { data[g] = Object.assign({}, d[g], c[g]); });
    return data;
  }

  _schema() {
    const ent = (domains) => ({ entity: domains ? { filter: [{ domain: domains }] } : {} });
    const grp = (name, title, icon, fields) => ({ type: 'expandable', name, title, icon, schema: fields });
    return [
      { type: 'grid', name: '', flatten: true, schema: [
        { name: 'title', label: 'Titlu', selector: { text: {} } },
        { name: 'height', label: 'Înălțime (ex. 75vh, 640px, 100%)', selector: { text: {} } },
      ] },
      grp('entities', 'Lumini și dispozitive', 'mdi:lightbulb-group',
        A3D_DEV_FIELDS.map(([k, label, dom]) => ({ name: k, label, selector: ent(dom) }))),
      grp('temperatures', 'Temperatură pe camere', 'mdi:thermometer',
        Object.entries(A3D_ROOM_NAMES).map(([k, n]) => ({ name: k, label: n, selector: ent(['sensor']) }))),
      grp('humidity', 'Umiditate pe camere', 'mdi:water-percent',
        Object.entries(A3D_ROOM_NAMES).map(([k, n]) => ({ name: k, label: n, selector: ent(['sensor']) }))),
      grp('windows', 'Senzori de fereastră', 'mdi:window-open-variant',
        A3D_GROUP_KEYS.windows.map((k) => ({ name: k, label: A3D_ROOM_NAMES[k], selector: ent(['binary_sensor']) }))),
      grp('climate', 'Calorifere și AC', 'mdi:radiator',
        [['rad_living', 'Calorifer living (sub centrală)'], ['rad_bed1', 'Calorifer dormitor 1'], ['rad_bed2', 'Calorifer dormitor 2'], ['ac_living', 'AC living'], ['ac_bed2', 'AC dormitor 2']]
          .map(([k, label]) => ({ name: k, label, selector: ent(['climate']) }))),
      grp('wake', 'Pornire TV (Wake-on-LAN)', 'mdi:television',
        [{ name: 'tv_living', label: 'TV living', selector: ent(['button', 'script', 'switch']) },
         { name: 'tv_bed2', label: 'TV dormitor 2', selector: ent(['button', 'script', 'switch']) }]),
      { type: 'expandable', name: '', flatten: true, title: 'Chip-uri de sub titlu', icon: 'mdi:label-multiple', schema: [
        { name: 'hide_chips', label: 'Ascunde chip-urile încorporate', selector: { select: { multiple: true, mode: 'list', options: [
          { value: 'weather', label: 'Vremea' }, { value: 'indoor', label: 'Temperatura în casă' }, { value: 'lights', label: 'Lumini aprinse' },
          { value: 'boiler', label: 'Centrala' }, { value: 'power', label: 'Consum' }] } } },
        { name: 'chips', label: 'Chip-urile tale', selector: { object: { multiple: true, label_field: 'entity', description_field: 'name', fields: {
          entity: { label: 'Entitate', required: true, selector: { entity: {} } },
          name: { label: 'Text lângă valoare (opțional)', selector: { text: {} } },
          icon: { label: 'Pictogramă (opțional)', selector: { icon: {} } },
          tap_action: { label: 'La atingere', selector: { select: { mode: 'dropdown', options: [
            { value: 'more-info', label: 'Deschide detaliile' }, { value: 'toggle', label: 'Comută' },
            { value: 'navigate', label: 'Mergi la altă pagină' }, { value: 'none', label: 'Nimic' }] } } },
          navigation_path: { label: 'Pagina (pentru „Mergi la”), ex. /dashboard-dobro/0', selector: { text: {} } },
        } } } },
      ] },
      { type: 'expandable', name: '', flatten: true, title: 'Senzori pentru chip-uri și cer', icon: 'mdi:weather-partly-cloudy', schema: [
        { name: 'weather_entity', label: 'Vremea', selector: ent(['weather']) },
        { name: 'outdoor_temp', label: 'Temperatura exterioară', selector: ent(['sensor']) },
        { name: 'power', label: 'Putere instantanee', selector: ent(['sensor']) },
        { name: 'energy', label: 'Energie consumată azi', selector: ent(['sensor']) },
        { name: 'sun_entity', label: 'Soarele', selector: ent(['sun']) },
        { name: 'north_offset', label: 'Orientare față de nord (grade)', selector: { number: { min: -180, max: 180, step: 5, mode: 'slider' } } },
        { name: 'cards_width', label: 'Lățimea cardurilor de sub titlu (ex. 340px)', selector: { text: {} } },
      ] },
      grp('popups', 'Carduri deschise la atingere', 'mdi:card-multiple-outline', [
        { name: 'boiler', label: 'Centrala (ex. ebusd-clasone-card)', selector: { object: {} } },
        { name: 'panel', label: 'Tabloul electric (ex. energy-flow-card)', selector: { object: {} } },
        { name: 'rack', label: 'Rack-ul (ex. homelab-stats-card)', selector: { object: {} } },
      ]),
      grp('climate_cards', 'Carduri pentru calorifere și AC', 'mdi:thermostat',
        [['rad_living', 'Calorifer living'], ['rad_bed1', 'Calorifer dormitor 1'], ['rad_bed2', 'Calorifer dormitor 2'], ['ac_living', 'AC living'], ['ac_bed2', 'AC dormitor 2']]
          .map(([k, label]) => ({ name: k, label, selector: { object: {} } }))),
      grp('boiler', 'Centrala (chip)', 'mdi:fire',
        [{ name: 'flow', label: 'Temperatura turului', selector: ent(['sensor']) },
         { name: 'flame', label: 'Flacără activă', selector: ent(['binary_sensor']) },
         { name: 'power', label: 'Putere flacără (kW)', selector: ent(['sensor']) }]),
    ];
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      const note = document.createElement('p');
      note.style.cssText = 'margin:0 0 12px;color:var(--secondary-text-color);font-size:13px;line-height:1.45';
      note.textContent = 'Lasă gol un câmp ca obiectul să apară „în lucru”. Cardurile care se deschid la atingere le poți lipi direct, în YAML, la „Carduri deschise la atingere”. Cardurile de sub titlu se adaugă din editorul de cod, la cheia cards:.';
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => s.label || s.name;
      this._form.addEventListener('value-changed', (e) => this._changed(e.detail.value));
      this.append(note, this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = this._schema();
    this._form.data = this._data();
  }

  _changed(v) {
    const cfg = Object.assign({}, this._config);
    ['title', 'height', 'cards_width'].forEach((k) => { if (v[k]) cfg[k] = v[k]; else delete cfg[k]; });
    if (Number(v.north_offset)) cfg.north_offset = Number(v.north_offset); else delete cfg.north_offset;
    A3D_TOP_ENTS.forEach((k) => { cfg[k] = v[k] || ''; });
    Object.entries(A3D_GROUP_KEYS).forEach(([g, keys]) => {
      const src = v[g] || {}, out = {};
      new Set([...keys, ...Object.keys(src)]).forEach((k) => { out[k] = src[k] || ''; });
      cfg[g] = out;
    });
    ['popups', 'climate_cards'].forEach((g) => {
      const src = v[g] || {}, out = {};
      Object.keys(src).forEach((k) => {
        const card = src[k];
        if (card && typeof card === 'object' && JSON.stringify(card) !== JSON.stringify((A3D_DEFAULTS[g] || {})[k])) out[k] = card;
      });
      if (Object.keys(out).length) cfg[g] = out; else delete cfg[g];
    });
    if (v.hide_chips && v.hide_chips.length) cfg.hide_chips = v.hide_chips; else delete cfg.hide_chips;
    const chips = (v.chips || []).filter((c) => c && c.entity).map((c) => {
      const o = { entity: c.entity };
      if (c.name) o.name = c.name;
      if (c.icon) o.icon = c.icon;
      if (c.tap_action && c.tap_action !== 'more-info') o.tap_action = c.tap_action;
      if (c.navigation_path) o.navigation_path = c.navigation_path;
      return o;
    });
    if (chips.length) cfg.chips = chips; else delete cfg.chips;
    this._config = cfg;
    this.dispatchEvent(new CustomEvent('config-changed', { bubbles: true, composed: true, detail: { config: cfg } }));
  }
}
if (!customElements.get('apartment-3d-card-editor')) customElements.define('apartment-3d-card-editor', Apartment3DCardEditor);

if (!customElements.get('apartment-3d-card')) {
  customElements.define('apartment-3d-card', Apartment3DCard);
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'apartment-3d-card', name: 'Apartament 3D', description: 'Model 3D al apartamentului cu control pentru lumini și ventilator', preview: false });
  console.info(`%c APARTMENT-3D-CARD %c v${A3D_VERSION} `, 'background:#f2a93b;color:#222;font-weight:700', 'background:#222;color:#fff');
}
