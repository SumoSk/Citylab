// External crash-reporting removed; preserve module contract for older imports.
async function A(){}
async function R(){}
export{A as recoverPreviousSession,R as showCrashReport};
