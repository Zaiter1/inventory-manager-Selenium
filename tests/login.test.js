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
    iniciarSesionValida,
    esperarInventario,
    obtenerElemento,
    abrirLogin,
    completarCampo,
    hacerClic,
    esperarTexto,
    campoEsValido,
    cerrarSesion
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

    // CP02 - Criterio de rechazo
    it('CP02 - Inicio de sesion con credenciales incorrectas', async function () {

        await iniciarSesion(
            driver,
            'admin',
            'Incorrecta123'
        )

        const mensaje = await esperarTexto(
            driver,
            'mensajeLogin',
            'Usuario o contraseña incorrectos'
        )

        expect(mensaje).to.equal(
            'Usuario o contraseña incorrectos'
        )

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )
    })

    // CP03 - Criterio de rechazo
    it('CP03 - Rechazar contrasena de 7 caracteres', async function () {

        await iniciarSesion(
            driver,
            'admin',
            '1234567'
        )

        const contrasenaValida = await campoEsValido(
            driver,
            'contrasena'
        )

        expect(contrasenaValida).to.equal(false)

        const campo = await obtenerElemento(
            driver,
            'contrasena'
        )

        const demasiadoCorta = await driver.executeScript(
            'return arguments[0].validity.tooShort;',
            campo
        )

        expect(demasiadoCorta).to.equal(true)

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )
    })

    // CP01A - Campos obligatorios
    it('CP01A - Rechazar campos obligatorios vacios', async function () {

        await abrirLogin(driver)

        await hacerClic(driver, 'btnLogin')

        expect(
            await campoEsValido(driver, 'usuario')
        ).to.equal(false)

        expect(
            await campoEsValido(driver, 'contrasena')
        ).to.equal(false)

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )
    })

    // CP01B - Longitud maxima de la contrasena
    it('CP01B - Impedir contrasena superior a 30 caracteres', async function () {

        await abrirLogin(driver)

        await completarCampo(driver, 'usuario', 'admin')

        await completarCampo(
            driver,
            'contrasena',
            'A'.repeat(31)
        )

        const campo = await obtenerElemento(
            driver,
            'contrasena'
        )

        const valor = await campo.getAttribute('value')

        // El atributo maxlength impide escribir mas de 30 caracteres
        expect(valor.length).to.equal(30)

        await hacerClic(driver, 'btnLogin')

        await esperarTexto(
            driver,
            'mensajeLogin',
            'Usuario o contraseña incorrectos'
        )

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )

        // Comprobar tambien la validacion del backend
        const respuesta = await driver.executeAsyncScript(function (done) {

            fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    usuario: 'admin',
                    contrasena: 'A'.repeat(31)
                })
            })
            .then(async respuesta => {
                done({
                    estado: respuesta.status,
                    datos: await respuesta.json()
                })
            })
            .catch(error => done({ error: error.message }))
        })

        expect(respuesta.estado).to.equal(400)

        expect(respuesta.datos.mensaje).to.equal(
            'Datos de inicio de sesion invalidos'
        )
    })

    // CP01C - Proteccion del inventario
    it('CP01C - Impedir acceso al inventario sin iniciar sesion', async function () {

        await driver.get(`${BASE_URL}/`)

        const formulario = await obtenerElemento(
            driver,
            'formLogin'
        )

        expect(await formulario.isDisplayed()).to.equal(true)

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )

        // Comprobar que la API tambien esta protegida
        const respuesta = await driver.executeAsyncScript(function (done) {

            fetch('/productos')
                .then(async respuesta => {
                    done({
                        estado: respuesta.status,
                        datos: await respuesta.json()
                    })
                })
                .catch(error => done({ error: error.message }))
        })

        expect(respuesta.estado).to.equal(401)

        expect(respuesta.datos.mensaje).to.equal(
            'Debes iniciar sesion'
        )
    })

    // CP01D - Cierre de sesion
    it('CP01D - Cerrar sesion y proteger nuevamente el inventario', async function () {

        await iniciarSesionValida(driver)

        await cerrarSesion(driver)

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )

        // Intentar acceder nuevamente al inventario
        await driver.get(`${BASE_URL}/`)

        const formulario = await obtenerElemento(
            driver,
            'formLogin'
        )

        expect(await formulario.isDisplayed()).to.equal(true)

        expect(await driver.getCurrentUrl()).to.equal(
            `${BASE_URL}/login.html`
        )
    })
})
