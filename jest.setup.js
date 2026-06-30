require('@testing-library/jest-dom');

if (typeof global.Request === 'undefined') {
  global.Request = require('undici').Request;
}

if (typeof global.Response === 'undefined') {
  global.Response = require('undici').Response;
}

if (typeof global.Headers === 'undefined') {
  global.Headers = require('undici').Headers;
}
