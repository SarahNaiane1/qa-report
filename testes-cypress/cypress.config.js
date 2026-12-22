const { defineConfig } = require('cypress');

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://qa-report-pc39.onrender.com',
    viewportWidth: 1280,
    viewportHeight: 800,
    video: false,
    downloadsFolder: 'cypress/downloads',
    screenshotsFolder: 'cypress/screenshots',
    retries: {
      runMode: 2,
      openMode: 0,
    },
    // O plano gratuito do Render pode levar cerca de 1 minuto para acordar
    pageLoadTimeout: 120000,
    defaultCommandTimeout: 15000,
    responseTimeout: 120000,
  },
});