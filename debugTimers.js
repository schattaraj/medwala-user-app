// debugTimers.js
const origSetInterval = global.setInterval;

// capture stack with React Native’s built-in stack parser
function captureStack() {
  return new Error().stack;
}

global.setInterval = (...args) => {
  const stack = captureStack();
  console.log(
    '%c setInterval called from:',
    'color:red;font-weight:bold;',
    stack
  );
  return origSetInterval(...args);
};
