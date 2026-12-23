/* ==========================================================
   STREET CLASH LIVE · 联机会话（WebRTC 直连）
   房间码只用于握手，对战输入走 P2P DataChannel
   ========================================================== */
(function () {
  'use strict';

  var ICE = {
    iceServers: [
      { urls: 'stun:stun.l.google.com:19302' },
      { urls: 'stun:stun1.l.google.com:19302' }
    ]
  };

  function peerError(err) {
    var t = err && err.type;
    if (t === 'unavailable-id') return '房间码被占用，请重新创建';
    if (t === 'peer-unavailable') return '找不到该房间，请检查房间码';
    if (t === 'network' || t === 'server-error' || t === 'socket-error' || t === 'socket-closed') {
      return '信令服务器连接失败，请改用手动连接';
    }
    if (t === 'browser-incompatible') return '当前浏览器不支持 WebRTC';
    return (err && err.message) || String(err || '连接失败');
  }

  function waitIce(pc) {
    return new Promise(function (resolve) {
      if (pc.iceGatheringState === 'complete') return resolve();
      var done = false;
      var timer = setTimeout(finish, 4000);
      function finish() {
        if (done) return;
        done = true;
        clearTimeout(timer);
        pc.removeEventListener('icegatheringstatechange', check);
        resolve();
      }
      function check() {
        if (pc.iceGatheringState === 'complete') finish();
      }
      pc.addEventListener('icegatheringstatechange', check);
    });
  }

  function encodeDesc(desc) {
    return btoa(unescape(encodeURIComponent(JSON.stringify({ t: desc.type, s: desc.sdp }))));
  }

  function decodeDesc(code) {
    var o = JSON.parse(decodeURIComponent(escape(atob(String(code).replace(/\s+/g, '')))));
    if (!o || !o.t || !o.s) throw new Error('连接码格式不正确');
    return { type: o.t, sdp: o.s };
  }

  function NetSession() {
    this.side = 0;
    this.role = 'host';
    this.connected = false;
    this.rtt = 0;
    this.peer = null;
    this.conn = null;
    this.pc = null;
    this.dc = null;
    this.onOpen = null;
    this.onMessage = null;
    this.onClose = null;
    this.onStatus = null;
    this.onError = null;
    this._pingTimer = null;
    this._silentClose = false;
  }

  NetSession.prototype._status = function (text) {
    if (this.onStatus) this.onStatus(text);
  };

  NetSession.prototype._open = function () {
    if (this.connected) return;
    this.connected = true;
    this._status('已连接');
    this._startPing();
    if (this.onOpen) this.onOpen();
  };

  NetSession.prototype._data = function (data) {
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { return; }
    }
    if (!data || typeof data !== 'object') return;
    if (data.t === 'ping') { this._send({ t: 'pong', ts: data.ts }); return; }
    if (data.t === 'pong') {
      var r = Math.max(0, Date.now() - data.ts);
      this.rtt = this.rtt ? Math.round(this.rtt * 0.65 + r * 0.35) : r;
      this._status('已连接 · ' + this.rtt + 'ms');
      return;
    }
    if (this.onMessage) this.onMessage(data);
  };

  NetSession.prototype._send = function (obj) {
    if (this.conn && this.conn.open) {
      try { this.conn.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
    }
    if (this.dc && this.dc.readyState === 'open') {
      try { this.dc.send(JSON.stringify(obj)); return true; } catch (e) { return false; }
    }
    return false;
  };

  NetSession.prototype.send = function (obj) { return this._send(obj); };

  NetSession.prototype._startPing = function () {
    var self = this;
    if (this._pingTimer) clearInterval(this._pingTimer);
    function ping() { if (self.connected) self._send({ t: 'ping', ts: Date.now() }); }
    ping();
    this._pingTimer = setInterval(ping, 1000);
  };

  // 同机房 RTT 通常个位数，2 帧足够；网络越差自动多留缓冲
  NetSession.prototype.inputDelay = function () {
    var r = this.rtt || 0;
    if (r < 25) return 2;
    if (r < 60) return 3;
    if (r < 120) return 4;
    return 5;
  };

  NetSession.prototype._bindConn = function (conn, side) {
    var self = this;
    this.conn = conn;
    this.side = side;
    this.role = side === 0 ? 'host' : 'guest';
    conn.on('open', function () { self._open(); });
    conn.on('data', function (d) { self._data(d); });
    conn.on('close', function () { self._close('对手已断开连接'); });
    conn.on('error', function (e) { self._status('连接错误：' + peerError(e)); });
    if (conn.open) this._open();
  };

  NetSession.prototype.hostRoom = function (code) {
    var self = this;
    if (!window.Peer) {
      this._status('信令库加载失败，请使用手动连接');
      return false;
    }
    this.close(true);
    var peer = new window.Peer('scv40-' + String(code).toLowerCase(), { config: ICE, debug: 0 });
    this.peer = peer;
    peer.on('open', function () {
      self._status('房间已创建，等待对手输入房间码...');
    });
    peer.on('connection', function (conn) { self._bindConn(conn, 0); });
    peer.on('error', function (err) {
      self._status('建房失败：' + peerError(err));
      if (self.onError) self.onError(err);
    });
    peer.on('disconnected', function () {
      if (!self.connected) self._status('信令断开，正在重连...');
      try { peer.reconnect(); } catch (e) { /* ignore */ }
    });
    return true;
  };

  NetSession.prototype.joinRoom = function (code) {
    var self = this;
    if (!window.Peer) {
      this._status('信令库加载失败，请使用手动连接');
      return false;
    }
    this.close(true);
    var peer = new window.Peer(null, { config: ICE, debug: 0 });
    this.peer = peer;
    peer.on('open', function () {
      self._status('正在连接房主...');
      var conn = peer.connect('scv40-' + String(code).toLowerCase(), {
        reliable: true
      });
      self._bindConn(conn, 1);
    });
    peer.on('error', function (err) {
      self._status('连接失败：' + peerError(err));
      if (self.onError) self.onError(err);
    });
    return true;
  };

  NetSession.prototype._bindDC = function (dc) {
    var self = this;
    this.dc = dc;
    dc.onopen = function () { self._open(); };
    dc.onmessage = function (e) { self._data(e.data); };
    dc.onclose = function () { self._close('对手已断开连接'); };
  };

  NetSession.prototype.createManualOffer = function () {
    var self = this;
    this.close(true);
    this.role = 'host';
    this.side = 0;
    return new Promise(function (resolve, reject) {
      var pc = new RTCPeerConnection(ICE);
      self.pc = pc;
      var dc = pc.createDataChannel('streetclash', { ordered: true });
      self._bindDC(dc);
      pc.createOffer()
        .then(function (offer) { return pc.setLocalDescription(offer); })
        .then(function () { return waitIce(pc); })
        .then(function () { resolve(encodeDesc(pc.localDescription)); })
        .catch(reject);
    });
  };

  NetSession.prototype.acceptManualOffer = function (code) {
    var self = this;
    this.close(true);
    this.role = 'guest';
    this.side = 1;
    return new Promise(function (resolve, reject) {
      var pc = new RTCPeerConnection(ICE);
      self.pc = pc;
      pc.ondatachannel = function (e) { self._bindDC(e.channel); };
      var desc;
      try { desc = decodeDesc(code); } catch (e) { reject(e); return; }
      pc.setRemoteDescription(desc)
        .then(function () { return pc.createAnswer(); })
        .then(function (answer) { return pc.setLocalDescription(answer); })
        .then(function () { return waitIce(pc); })
        .then(function () { resolve(encodeDesc(pc.localDescription)); })
        .catch(reject);
    });
  };

  NetSession.prototype.acceptManualAnswer = function (code) {
    var pc = this.pc;
    if (!pc) return Promise.reject(new Error('请先生成邀请码'));
    var desc;
    try { desc = decodeDesc(code); } catch (e) { return Promise.reject(e); }
    return pc.setRemoteDescription(desc);
  };

  NetSession.prototype._close = function (reason) {
    var wasConnected = this.connected;
    this.connected = false;
    if (this._pingTimer) { clearInterval(this._pingTimer); this._pingTimer = null; }
    if (this.conn) { try { this.conn.close(); } catch (e) { /* ignore */ } this.conn = null; }
    if (this.dc) { try { this.dc.close(); } catch (e) { /* ignore */ } this.dc = null; }
    if (this.pc) { try { this.pc.close(); } catch (e) { /* ignore */ } this.pc = null; }
    if (this.peer) { try { this.peer.destroy(); } catch (e) { /* ignore */ } this.peer = null; }
    this.side = 0;
    this.rtt = 0;
    if (!this._silentClose && wasConnected && this.onClose) this.onClose(reason || '连接已断开');
  };

  NetSession.prototype.close = function (silent) {
    this._silentClose = !!silent;
    this._close('已断开');
    this._silentClose = false;
  };

  window.NetSession = NetSession;
})();