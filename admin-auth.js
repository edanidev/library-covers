/* إعدادات دخول لوحة الإدارة المدمجة.
   لتغيير أي قيمة، استخدم تبويب «الإعدادات» داخل اللوحة ثم الصق
   السطر الناتج مكان القيمة المقابلة في كائن config أدناه.
   recovery = هاش عبارة الاستعادة (اتركه '' لتعطيل الاستعادة). */
window.ADMIN_AUTH = (function () {
  const config = {
    user: 'admin@younglearners.lib',
    salt: 'yll-f8c20fe5aeea0ba9',
    hash: '12be7264ec27782e1ba2118f182ae0601d1107bf044045fd961a55cb88554e9f',
    recovery: ''
  };

  const SESSION_KEY = 'yll_admin_session';

  function hex(buf) {
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
  }
  async function sha256(s) {
    if (!(window.crypto && crypto.subtle)) throw new Error('يتطلب الدخول اتصالاً آمناً (HTTPS أو localhost).');
    return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));
  }
  async function verify(user, pass) {
    const h = await sha256(config.salt + '|' + pass);
    return String(user || '').trim() === config.user && h === config.hash;
  }
  async function recoveryHash(phrase) {
    return sha256(config.salt + '|recovery|' + String(phrase || ''));
  }
  async function verifyRecovery(phrase) {
    if (!config.recovery) return false;
    return (await recoveryHash(phrase)) === config.recovery;
  }
  function mark() {
    try { sessionStorage.setItem(SESSION_KEY, config.hash); } catch (e) {}
  }
  function clear() {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
  }
  function isAuthed() {
    try { return sessionStorage.getItem(SESSION_KEY) === config.hash; } catch (e) { return false; }
  }

  return {
    config: config,
    sha256: sha256,
    verify: verify,
    recoveryHash: recoveryHash,
    verifyRecovery: verifyRecovery,
    mark: mark,
    clear: clear,
    isAuthed: isAuthed
  };
})();
