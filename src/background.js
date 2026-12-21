"use strict";
const runtime = (globalThis.browser ?? globalThis.chrome).runtime;
runtime.onMessage.addListener((message, sender, reply) => {
  if (message !== "pepperfilter:options" || sender.id !== runtime.id || !sender.tab) return;
  runtime.openOptionsPage().then(() => reply(true), () => reply(false));
  return true;
});
