const crypto = {
  generateKeys() {
    const pair = nacl.sign.keyPair();
    const sk = nacl.util.encodeBase64(pair.secretKey);
    const pk = nacl.util.encodeBase64(pair.publicKey);
    localStorage.setItem('drop_sk', sk);
    localStorage.setItem('drop_pk', pk);
    return { secretKey: pair.secretKey, publicKey: pair.publicKey, skBase64: sk, pkBase64: pk };
  },
  getStoredKeys() {
    const skB64 = localStorage.getItem('drop_sk');
    const pkB64 = localStorage.getItem('drop_pk');
    if (!skB64 || !pkB64) return null;
    const sk = nacl.util.decodeBase64(skB64);
    const pk = nacl.util.decodeBase64(pkB64);
    return { secretKey: sk, publicKey: pk, skBase64: skB64, pkBase64: pkB64 };
  },
  hasKeys() {
    return !!localStorage.getItem('drop_sk') && !!localStorage.getItem('drop_pk');
  },
  clearKeys() {
    localStorage.removeItem('drop_sk');
    localStorage.removeItem('drop_pk');
  },
  signMessage(message) {
    const keys = this.getStoredKeys();
    if (!keys) {
      console.error("[CRYPTO] ОШИБКА: Ключи не найдены в localStorage!");
      return null;
    }

    const sorted = {};
    Object.keys(message).sort().forEach(k => sorted[k] = message[k]);
    
    const jsonString = JSON.stringify(sorted);
    console.log("[CRYPTO DEBUG] Точная строка для подписи:", jsonString);
    console.log("[CRYPTO DEBUG] Используемый PublicKey:", keys.pkBase64);

    const msgBytes = nacl.util.decodeUTF8(jsonString);
    const sig = nacl.sign.detached(msgBytes, keys.secretKey);
    return nacl.util.encodeBase64(sig);
  }
};