// A frame's platform fills, run before the plugin's code (webview-runtime.ts
// and host-runtime.ts join them into the runtime): the newer Promise and
// array APIs a plugin's bundled libraries expect. The PDF reader's pdf.js
// calls Promise.withResolvers, which arrived with Chromium 119, and threw
// "PromiseWithResolvers is not a function" before its page drew on the
// phone; the rest are that era's, a few lines each, so the next library
// needing one isn't the next dead end.
//
// Written the way this folder's JavaScript is - var and functions, nothing
// newer than the WebView the app already needs (Chromium 105) - because an
// older engine must parse it too: a syntax error here would take every
// plugin page down with it.

if (typeof Promise.withResolvers !== "function")
  Promise.withResolvers = function () {
    var resolve, reject;
    var promise = new Promise(function (res, rej) {
      resolve = res;
      reject = rej;
    });
    return { promise: promise, resolve: resolve, reject: reject };
  };

if (typeof Promise.try !== "function")
  Promise.try = function (fn) {
    var args = Array.prototype.slice.call(arguments, 1);
    return new Promise(function (resolve) {
      resolve(fn.apply(undefined, args));
    });
  };

if (typeof Array.prototype.toSorted !== "function")
  Array.prototype.toSorted = function (compare) {
    return this.slice().sort(compare);
  };

if (typeof Array.prototype.toReversed !== "function")
  Array.prototype.toReversed = function () {
    return this.slice().reverse();
  };

if (typeof Array.prototype.with !== "function")
  Array.prototype.with = function (index, value) {
    var copy = this.slice();
    copy[index < 0 ? copy.length + index : index] = value;
    return copy;
  };

if (typeof Object.groupBy !== "function")
  Object.groupBy = function (items, key) {
    var groups = Object.create(null);
    var at = 0;
    for (var item of items) {
      var name = String(key(item, at++));
      (groups[name] || (groups[name] = [])).push(item);
    }
    return groups;
  };

if (typeof Map.groupBy !== "function")
  Map.groupBy = function (items, key) {
    var groups = new Map();
    var at = 0;
    for (var item of items) {
      var name = key(item, at++);
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(item);
    }
    return groups;
  };

if (typeof URL.parse !== "function")
  URL.parse = function (url, base) {
    try {
      return new URL(url, base);
    } catch {
      return null;
    }
  };

if (typeof Uint8Array.prototype.toHex !== "function")
  Uint8Array.prototype.toHex = function () {
    var hex = "";
    for (var at = 0; at < this.length; at++)
      hex += (this[at] < 16 ? "0" : "") + this[at].toString(16);
    return hex;
  };

if (typeof Uint8Array.prototype.toBase64 !== "function")
  Uint8Array.prototype.toBase64 = function () {
    var binary = "";
    for (var at = 0; at < this.length; at++)
      binary += String.fromCharCode(this[at]);
    return btoa(binary);
  };
