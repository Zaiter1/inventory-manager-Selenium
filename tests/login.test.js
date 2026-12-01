
// Miguel Zaiter - 2025-0928
// HU-01 - Pruebas automatizadas de inicio de sesion

const { expect } = require('chai')
const addContext = require('mochawesome/addContext')
const path = require('path')

const {
    iniciarServidor,
    detenerServidor,
    BASE_URL
} = require('./helpers/server')

const {
    iniciarNavegador,
    tomarCaptura,
    cerrarNavegador
} = require('./helpers/browser')

const {
    iniciarSesion,
    esperarInventario,
    obtenerElemento
} = require('./helpers/actions')

describe('HU-01 - Inicio de sesion', function () {

    let driver

    // Preparar el entorno antes de cada escenario
    beforeEach(async function () {

        driver = null

        await iniciarServidor([])

        driver = await iniciarNavegador()
    })

    // Generar evidencia y limpiar el entorno
    afterEach(async function () {

        try {

            if (driver) {

                const estado = this.currentTest.state === 'passed'
                    ? 'PASS'
                    : 'FAIL'

                const codigo = this.currentTest.title.split(' ')[0]

                const rutaCaptura = await tomarCaptura(
                    driver,
                    `HU01_${codigo}_${estado}`
                )

                // Agregar la captura al reporte HTML
                addContext(this, {
                    title: 'Evidencia del escenario',
                    value: '../screenshots/' + path.basename(rutaCaptura)
                })
            }

        } finally {

            try {
                await cerrarNavegador(driver)
            } finally {
                await detenerServidor()
            }
        }
    })

    // CP01 - Criterio de aceptacion
    it('CP01 - Inicio de sesion con credenciales validas', async function () {

        await iniciarSesion(
            driver,
            'admin',
            'Admin123'
        )

        await esperarInventario(driver)

        const urlActual = await driver.getCurrentUrl()

        expect(urlActual).to.equal(`${BASE_URL}/`)

        const formulario = await obtenerElemento(
            driver,
            'formProducto'
        )

        expect(await formulario.isDisplayed()).to.equal(true)

        const botonCerrarSesion = await obtenerElemento(
            driver,
            'btnCerrarSesion'
        )

        expect(await botonCerrarSesion.isDisplayed()).to.equal(true)
    })
})
