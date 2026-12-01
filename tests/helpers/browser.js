// Miguel Zaiter - 2025-0928
// Configuracion del navegador y capturas de pantalla

const { Builder } = require('selenium-webdriver')
const chrome = require('selenium-webdriver/chrome')
const fs = require('fs')
const path = require('path')

// Iniciar el navegador Chrome
async function iniciarNavegador() {

    const opciones = new chrome.Options()

    opciones.addArguments('--window-size=1440,900')

    const driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(opciones)
        .build()

    return driver
}

// Tomar captura de pantalla del escenario
async function tomarCaptura(driver, nombreEscenario) {

    const carpetaCapturas = path.join(
        __dirname, '../../screenshots'
    )

    // Crear la carpeta si no existe
    fs.mkdirSync(carpetaCapturas, {
        recursive: true
    })

    // Limpiar caracteres no permitidos en nombres de archivos
    const nombreSeguro = nombreEscenario.replace(
        /[^a-zA-Z0-9_-]/g, '_'
    )

    const rutaCaptura = path.join(
        carpetaCapturas,
        `${nombreSeguro}.png`
    )

    const captura = await driver.takeScreenshot()

    fs.writeFileSync(rutaCaptura, captura, 'base64')

    return rutaCaptura
}

// Cerrar el navegador
async function cerrarNavegador(driver) {

    if (driver) {
        await driver.quit()
    }
}

module.exports = {
    iniciarNavegador,
    tomarCaptura,
    cerrarNavegador
}
